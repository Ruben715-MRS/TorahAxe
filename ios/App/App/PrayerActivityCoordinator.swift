import ActivityKit
import BackgroundTasks
import Foundation
import UIKit

// Lit les mêmes limites que les widgets. L'app planifie les prochaines activités lors de l'ouverture et des changements d'horaires.
@MainActor
final class PrayerActivityCoordinator {
    static let shared = PrayerActivityCoordinator()
    static let refreshIdentifier = "com.torahaxe.app.prayer-activities"

    private struct Schedule: Decodable {
        struct Prayer: Decodable {
            let key: String
            let name: String
            let start: Double
            let end: Double
            let endTime: String
        }
        struct Place: Decodable { let tz: String }
        let place: Place?
        let tefilot: [Prayer]?

        func upcoming(at now: Date, minutes: Int) -> [PrayerActivityAttributes] {
            guard let place, let tz = TimeZone(identifier: place.tz) else { return [] }
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = tz
            return (tefilot ?? []).compactMap { prayer -> PrayerActivityAttributes? in
                let start = Date(timeIntervalSince1970: prayer.start / 1000)
                let end = Date(timeIntervalSince1970: prayer.end / 1000)
                guard end > now, end > start, start < now.addingTimeInterval(36 * 3600) else { return nil }
                let day = calendar.dateComponents([.year, .month, .day], from: start)
                let id = "\(prayer.key)-\(day.year ?? 0)-\(day.month ?? 0)-\(day.day ?? 0)"
                return PrayerActivityAttributes(prayerID: id, name: prayer.name, start: start, deadline: end,
                                                deadlineLabel: prayer.endTime, minutes: minutes)
            }.sorted { $0.countdownStart < $1.countdownStart }
        }
    }

    private let knownKey = "scheduledPrayerActivities"
    private var work: Task<Void, Never>?
    private var rerun = false
    private var timer: Task<Void, Never>?

    private var supported: Bool {
        if #available(iOS 26.0, *) { return true }
        return false
    }

    var status: [String: Any] {
        ["supported": supported, "authorized": ActivityAuthorizationInfo().areActivitiesEnabled,
         "enabled": PrayerActivityPreferences.enabled, "minutes": PrayerActivityPreferences.minutes]
    }

    static func registerBackgroundRefresh() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier: refreshIdentifier, using: nil) { task in
            let work = Task { @MainActor in
                await shared.refresh()
                task.setTaskCompleted(success: !Task.isCancelled)
            }
            task.expirationHandler = { work.cancel() }
        }
    }

    // Un réglage non fourni reste tel quel.
    func configure(enabled: Bool?, minutes: Int?) async {
        if let enabled { PrayerActivityPreferences.enabled = enabled && supported }
        if let minutes { PrayerActivityPreferences.minutes = minutes }
        PrayerActivityPreferences.reset()
        await refresh()
    }

    // Un seul rapprochement à la fois, même si plusieurs changements de réglages arrivent pendant une mise à jour ActivityKit.
    func refresh() async {
        rerun = true
        if let work { await work.value; return }
        let task = Task { @MainActor in
            while self.rerun {
                self.rerun = false
                await self.reconcile()
            }
            self.work = nil
        }
        work = task
        await task.value
    }

    private func readSchedule() -> Schedule? {
        guard let directory = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: WidgetBridgePlugin.appGroup),
              let data = try? Data(contentsOf: directory.appendingPathComponent(WidgetBridgePlugin.dataFile)) else { return nil }
        return try? JSONDecoder().decode(Schedule.self, from: data)
    }

    private func content(for attributes: PrayerActivityAttributes, at now: Date) -> ActivityContent<PrayerActivityAttributes.ContentState> {
        ActivityContent(state: .init(urgent: attributes.deadline.timeIntervalSince(now) <= 600),
                        staleDate: attributes.deadline, relevanceScore: 100)
    }

    private func reconcile() async {
        timer?.cancel()
        timer = nil
        BGTaskScheduler.shared.cancel(taskRequestWithIdentifier: Self.refreshIdentifier)
        let now = Date()
        let activities = Activity<PrayerActivityAttributes>.activities
        let defaults = PrayerActivityPreferences.defaults
        var known = (defaults.dictionary(forKey: knownKey) as? [String: Double] ?? [:])
            .filter { $0.value > now.timeIntervalSince1970 }

        guard #available(iOS 26.0, *), PrayerActivityPreferences.enabled,
              ActivityAuthorizationInfo().areActivitiesEnabled else {
            for activity in activities { await activity.end(nil, dismissalPolicy: .immediate) }
            defaults.removeObject(forKey: knownKey)
            return
        }

        let hidden = PrayerActivityPreferences.hidden(at: now)
        let upcoming = Array((readSchedule()?.upcoming(at: now, minutes: PrayerActivityPreferences.minutes) ?? []).prefix(6))
        let desired = Dictionary(upcoming.map { ($0.prayerID, $0) }, uniquingKeysWith: { first, _ in first })
        var retained = Set<String>()

        for activity in activities {
            let old = activity.attributes
            let id = old.prayerID
            if activity.activityState == .dismissed || activity.activityState == .ended { continue }
            guard let next = desired[id], hidden[id] == nil, !retained.contains(id),
                  next.name == old.name, next.start == old.start, next.deadline == old.deadline, next.deadlineLabel == old.deadlineLabel,
                  next.countdownStart == old.countdownStart else {
                await activity.end(nil, dismissalPolicy: .immediate)
                if hidden[id] == nil && !retained.contains(id) { known.removeValue(forKey: id) }
                continue
            }
            retained.insert(id)
            known[id] = next.deadline.timeIntervalSince1970
            if activity.activityState != .pending {
                let updated = content(for: next, at: now)
                if activity.content.state != updated.state { await activity.update(updated) }
            }
        }

        // Une activité qui a disparu pendant sa fenêtre a été masquée ou terminée. Ne jamais la recréer pour cette prière.
        for candidate in upcoming where known[candidate.prayerID] != nil && !retained.contains(candidate.prayerID) && candidate.countdownStart <= now {
            PrayerActivityPreferences.hide(candidate)
        }

        let canStart = UIApplication.shared.applicationState == .active
        if canStart {
            for attributes in upcoming {
                let id = attributes.prayerID
                guard PrayerActivityPreferences.enabled, PrayerActivityPreferences.hidden()[id] == nil,
                      !retained.contains(id), attributes.deadline > Date() else { continue }
                do {
                    let current = Date()
                    if attributes.countdownStart > current {
                        let alert = AlertConfiguration(title: "\(attributes.name)", body: "\(axe("Fin à \(attributes.deadlineLabel)", "Ends at \(attributes.deadlineLabel)"))", sound: .default)
                        _ = try Activity<PrayerActivityAttributes>.request(attributes: attributes,
                            content: content(for: attributes, at: attributes.countdownStart), pushType: nil,
                            style: .standard, alertConfiguration: alert, start: attributes.countdownStart)
                    } else {
                        _ = try Activity<PrayerActivityAttributes>.request(attributes: attributes,
                            content: content(for: attributes, at: current), pushType: nil)
                    }
                    known[id] = attributes.deadline.timeIntervalSince1970
                } catch {
                    // iOS limite le nombre d'activités en attente. Les suivantes seront préparées à la prochaine actualisation.
                    break
                }
            }
        }
        defaults.set(known, forKey: knownKey)

        // Le timer suffit quand l'app est active. En arrière-plan iOS choisit quand accorder du temps : la date de péremption de
        // l'activité protège néanmoins son affichage à la fin de la prière si ce réveil est retardé.
        let hiddenNow = PrayerActivityPreferences.hidden()
        let scheduled = upcoming.filter { known[$0.prayerID] != nil && hiddenNow[$0.prayerID] == nil }
        let changes = scheduled.flatMap { [$0.countdownStart, $0.deadline.addingTimeInterval(-600), $0.deadline] }
            .filter { $0 > Date() }
        if PrayerActivityPreferences.enabled, let change = changes.min() { scheduleRefresh(at: change) }
    }

    private func scheduleRefresh(at date: Date) {
        let request = BGAppRefreshTaskRequest(identifier: Self.refreshIdentifier)
        request.earliestBeginDate = date
        try? BGTaskScheduler.shared.submit(request)
        let delay = max(0.1, date.timeIntervalSinceNow + 0.2)
        timer = Task { @MainActor in
            do { try await Task.sleep(nanoseconds: UInt64(delay * 1_000_000_000)) } catch { return }
            await self.refresh()
        }
    }
}

import ActivityKit
import AppIntents
import Foundation

// La langue des textes écrits en Swift (widgets et activités en direct) : celle choisie dans TorahAxe, pas celle du téléphone. L'app la dépose avec les données
// des widgets (WidgetBridgePlugin.setData, champ « lang » de js/app/widgets.js) ; sans elle, le français. Ce fichier est dans les deux cibles, l'app et ses widgets.
enum AxeLanguage {
    static let key = "axeLanguage"
    static var defaults: UserDefaults? { UserDefaults(suiteName: "group.com.torahaxe.app") }
    static var isEnglish: Bool { defaults?.string(forKey: key) == "en" }
}

// Le texte dans la langue de l'app : axe("Terminé", "Done").
func axe(_ french: String, _ english: String) -> String { AxeLanguage.isEnglish ? english : french }

struct PrayerActivityAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var urgent: Bool
    }

    let prayerID: String
    let name: String
    let start: Date
    let deadline: Date
    let deadlineLabel: String
    // Durée choisie dans les réglages ; absente des activités créées avant ce choix, qui duraient une heure.
    var minutes: Int? = nil
    var countdownStart: Date { max(start, deadline.addingTimeInterval(-Double(minutes ?? 60) * 60)) }
}

// Le choix général et les prières masquées sont partagés avec le bouton de l'activité.
@MainActor
enum PrayerActivityPreferences {
    static var defaults: UserDefaults { UserDefaults(suiteName: "group.com.torahaxe.app") ?? .standard }
    private static let enabledKey = "prayerActivitiesEnabled"
    private static let hiddenKey = "hiddenPrayerActivities"

    private static let minutesKey = "prayerActivityMinutes"
    static let durations = [15, 30, 45, 60]

    static var minutes: Int {
        get {
            let stored = defaults.integer(forKey: minutesKey)
            return durations.contains(stored) ? stored : 60
        }
        set { if durations.contains(newValue) { defaults.set(newValue, forKey: minutesKey) } }
    }

    static var enabled: Bool {
        get { defaults.bool(forKey: enabledKey) }
        set { defaults.set(newValue, forKey: enabledKey) }
    }

    static func hidden(at now: Date = Date()) -> [String: Double] {
        let all = defaults.dictionary(forKey: hiddenKey) as? [String: Double] ?? [:]
        return all.filter { $0.value > now.timeIntervalSince1970 }
    }

    // Un nouveau départ : oublie les prières masquées (bouton « Terminé »). Appelé quand l'utilisateur change le réglage.
    static func reset() {
        defaults.removeObject(forKey: hiddenKey)
        defaults.removeObject(forKey: "scheduledPrayerActivities")
    }

    static func hide(_ attributes: PrayerActivityAttributes) {
        var values = hidden()
        // Conserve l'identifiant au-delà de la limite initiale si le lieu ou une opinion modifie l'heure de cette même prière.
        values[attributes.prayerID] = attributes.deadline.addingTimeInterval(48 * 3600).timeIntervalSince1970
        defaults.set(values, forKey: hiddenKey)
    }
}

struct FinishPrayerIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Prière terminée"
    static var openAppWhenRun: Bool = false

    @Parameter(title: "Prière") var prayerID: String

    init() {}
    init(prayerID: String) { self.prayerID = prayerID }

    @MainActor
    func perform() async throws -> some IntentResult {
        for activity in Activity<PrayerActivityAttributes>.activities where activity.attributes.prayerID == prayerID {
            PrayerActivityPreferences.hide(activity.attributes)
            await activity.end(nil, dismissalPolicy: .immediate)
        }
        return .result()
    }
}

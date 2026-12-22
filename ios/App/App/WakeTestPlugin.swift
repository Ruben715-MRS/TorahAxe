#if DEBUG
import ActivityKit
import AlarmKit
import AVFoundation
import Capacitor
import Foundation
import SwiftUI
import UserNotifications

// Prototype du réveil de Chabbat (écran : js/app/wake-alarm.js), dans les versions de débogage seulement. Deux méthodes à comparer sur un vrai iPhone :
//  - « notifications » : une à trois notifications espacées d'une minute, avec un son de 29 s qui s'arrête forcément seul ;
//    « urgentes » (time-sensitive) pour passer outre une Concentration, mais muettes en mode Silence ;
//  - « alarmkit » (iOS 26) : une vraie alarme, qui passe outre le silencieux et la Concentration. Apple ne documente pas ce qu'elle fait
//    si personne n'y touche : c'est LA question de l'essai.
// Même contrat que android/app/src/debug/java/com/torahaxe/app/WakeTestPlugin.java :
//  - status : { platform, methods, at, volume, urgent, log: [{ at, event, detail }] } ; schedule({ at, method, rings }) : { ok, reason } ; cancel.
@objc(WakeTestPlugin)
public class WakeTestPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WakeTestPlugin"
    public let jsName = "WakeTest"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "schedule", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancel", returnType: CAPPluginReturnPromise)
    ]

    private static let soundName = "reveil.wav"
    private static let requestIds = (0..<3).map { "torahaxe-wake-test-\($0)" }
    private static let logKey = "wake_test_log"
    private static let atKey = "wake_test_at"
    private static let alarmKey = "wake_test_alarm"

    private var observer: Task<Void, Never>?

    override public func load() {
        guard #available(iOS 26.0, *) else { return }
        // Seulement tant que l'app vit en mémoire : le journal peut donc manquer des étapes, ce que l'écran dit.
        observer = Task {
            var last = ""
            for await alarms in AlarmManager.shared.alarmUpdates {
                let ours = alarms.first { $0.id.uuidString == UserDefaults.standard.string(forKey: Self.alarmKey) }
                let state = ours.map { "\($0.state)" } ?? "none"
                if state != last && !(last.isEmpty && ours == nil) { Self.log("alarm_state", state) }
                last = state
            }
        }
    }

    deinit { observer?.cancel() }

    @objc func status(_ call: CAPPluginCall) {
        Task {
            var methods = ["notifications"]
            if #available(iOS 26.0, *) { methods.append("alarmkit") }
            var log = UserDefaults.standard.array(forKey: Self.logKey) as? [[String: Any]] ?? []
            // Les notifications vraiment remises : la preuve qu'elles sont parties, et à quelle heure.
            for note in await UNUserNotificationCenter.current().deliveredNotifications() where Self.requestIds.contains(note.request.identifier) {
                log.append(["at": note.date.timeIntervalSince1970 * 1000, "event": "delivered", "detail": ""])
            }
            log.sort { ($0["at"] as? Double ?? 0) < ($1["at"] as? Double ?? 0) }
            let at = UserDefaults.standard.double(forKey: Self.atKey)
            let urgent: String
            switch await UNUserNotificationCenter.current().notificationSettings().timeSensitiveSetting {
            case .enabled: urgent = "enabled"
            case .disabled: urgent = "disabled"
            default: urgent = "unsupported"     // la capacité manque dans la signature de l'app
            }
            call.resolve([
                "platform": "ios",
                "methods": methods,
                "at": at > Date().timeIntervalSince1970 * 1000 ? at : 0,
                "volume": Int(AVAudioSession.sharedInstance().outputVolume * 100),
                "urgent": urgent,
                "log": log
            ])
        }
    }

    @objc func schedule(_ call: CAPPluginCall) {
        guard let at = call.getDouble("at"), at > Date().timeIntervalSince1970 * 1000 else {
            call.reject("Heure invalide")
            return
        }
        let date = Date(timeIntervalSince1970: at / 1000)
        let method = call.getString("method") ?? "notifications"
        let rings = min(max(call.getInt("rings") ?? 3, 1), Self.requestIds.count)
        Task {
            await Self.clear()
            do {
                let allowed: Bool
                if method == "alarmkit" {
                    guard #available(iOS 26.0, *) else {
                        call.reject("AlarmKit demande iOS 26")
                        return
                    }
                    allowed = try await Self.scheduleAlarm(date)
                } else {
                    allowed = try await Self.scheduleNotifications(date, rings: rings)
                }
                guard allowed else {
                    call.resolve(["ok": false, "reason": "denied"])
                    return
                }
                UserDefaults.standard.set(at, forKey: Self.atKey)
                Self.log("scheduled", method)
                call.resolve(["ok": true])
            } catch {
                Self.log("error", "\(error)")
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func cancel(_ call: CAPPluginCall) {
        Task {
            await Self.clear()
            Self.log("cancelled", "")
            call.resolve()
        }
    }

    private static func scheduleNotifications(_ date: Date, rings: Int) async throws -> Bool {
        let center = UNUserNotificationCenter.current()
        guard try await center.requestAuthorization(options: [.alert, .sound]) else { return false }
        for i in 0..<rings {
            let content = UNMutableNotificationContent()
            content.title = "Réveil (essai)"
            content.body = "Sonnerie \(i + 1) sur \(rings), elle s'arrête toute seule."
            content.interruptionLevel = .timeSensitive      // « urgente » : passe outre une Concentration, si l'utilisateur l'autorise ; jamais le mode Silence
            content.sound = UNNotificationSound(named: UNNotificationSoundName(soundName))
            let when = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day, .hour, .minute, .second], from: date.addingTimeInterval(Double(i) * 60))
            try await center.add(UNNotificationRequest(identifier: requestIds[i], content: content, trigger: UNCalendarNotificationTrigger(dateMatching: when, repeats: false)))
        }
        return true
    }

    @available(iOS 26.0, *)
    private static func scheduleAlarm(_ date: Date) async throws -> Bool {
        guard try await AlarmManager.shared.requestAuthorization() == .authorized else { return false }
        let alert: AlarmPresentation.Alert
        if #available(iOS 26.1, *) {
            alert = AlarmPresentation.Alert(title: "Réveil (essai)")
        } else {
            alert = AlarmPresentation.Alert(title: "Réveil (essai)", stopButton: AlarmButton(text: "Arrêter", textColor: .white, systemImageName: "stop.fill"), secondaryButton: nil, secondaryButtonBehavior: nil)
        }
        let attributes = AlarmAttributes<WakeTestMetadata>(presentation: AlarmPresentation(alert: alert, countdown: nil, paused: nil), metadata: WakeTestMetadata(), tintColor: .blue)
        let id = UUID()
        _ = try await AlarmManager.shared.schedule(
            id: id,
            configuration: AlarmManager.AlarmConfiguration<WakeTestMetadata>.alarm(schedule: .fixed(date), attributes: attributes, stopIntent: nil, secondaryIntent: nil, sound: .named(soundName))
        )
        UserDefaults.standard.set(id.uuidString, forKey: alarmKey)
        return true
    }

    // Retire l'essai précédent, quelle que soit sa méthode, même s'il est en train de sonner.
    private static func clear() async {
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: requestIds)
        for note in await center.deliveredNotifications() where requestIds.contains(note.request.identifier) {
            log("delivered", "", at: note.date)
        }
        center.removeDeliveredNotifications(withIdentifiers: requestIds)
        if #available(iOS 26.0, *), let id = UserDefaults.standard.string(forKey: alarmKey).flatMap(UUID.init(uuidString:)) {
            try? AlarmManager.shared.stop(id: id)
            try? AlarmManager.shared.cancel(id: id)
        }
        UserDefaults.standard.removeObject(forKey: alarmKey)
        UserDefaults.standard.removeObject(forKey: atKey)
    }

    private static func log(_ event: String, _ detail: String, at date: Date = Date()) {
        var log = UserDefaults.standard.array(forKey: logKey) as? [[String: Any]] ?? []
        log.append(["at": date.timeIntervalSince1970 * 1000, "event": event, "detail": detail])
        UserDefaults.standard.set(Array(log.suffix(40)), forKey: logKey)
    }
}

@available(iOS 26.0, *)
struct WakeTestMetadata: AlarmMetadata {}
#endif

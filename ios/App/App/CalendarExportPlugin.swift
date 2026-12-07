import Foundation
import Capacitor
import EventKit
import UIKit

// « Ajouter à mon calendrier » (js/app/ics-export.js) : les événements du calendrier hébraïque sont écrits directement dans l'app Calendrier de l'iPhone (EventKit),
// sans passer par un fichier .ics ni par la feuille de partage, où « Calendrier » n'apparaît pas et où l'on ne sait pas quoi choisir.
// Les événements vont dans un calendrier à part, « TorahAxe » (créé au premier ajout) : on le masque, on le recolore ou on le supprime d'un geste dans Calendrier,
// et rien d'autre n'est touché. Un second ajout REMPLACE les événements de ce calendrier sur la période exportée : pas de doublons.
//  - addEvents { calendarName, events: [{ title, notes, start: "AAAA-MM-JJ", end: "AAAA-MM-JJ" (dernier jour, inclus) }] } : résout { added, removed, calendar } ;
//    rejette avec le code « denied » si l'accès au calendrier est refusé (réglage iOS : Réglages › TorahAxe › Calendriers) ;
//  - tous les événements sont des journées entières, « disponible » (une fête ne rend pas l'agenda occupé), sans alerte.
// L'accès demandé est l'accès complet : seul le calendrier « TorahAxe » est lu (pour retirer ses anciens événements) ; l'accès en écriture seule ne permet ni de créer ce calendrier ni d'éviter les doublons.
@objc(CalendarExportPlugin)
public class CalendarExportPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CalendarExportPlugin"
    public let jsName = "CalendarExport"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "addEvents", returnType: CAPPluginReturnPromise)
    ]

    private let store = EKEventStore()
    private let queue = DispatchQueue(label: "com.torahaxe.calendar-export", qos: .userInitiated)
    private let calendarIdKey = "torahaxe.calendarExport.calendarId"

    private struct Item {
        let title: String
        let notes: String
        let start: Date
        let end: Date
    }

    @objc func addEvents(_ call: CAPPluginCall) {
        let title = (call.getString("calendarName") ?? "TorahAxe")
        let raw = call.getArray("events", JSObject.self) ?? []
        let items = raw.compactMap { parse($0) }
        if items.isEmpty {
            call.reject("Aucun événement à ajouter.", "empty")
            return
        }
        requestAccess { granted in
            guard granted else {
                call.reject("Accès au calendrier refusé.", "denied")
                return
            }
            self.queue.async {
                do {
                    let result = try self.write(items, calendarName: title)
                    call.resolve(["added": result.added, "removed": result.removed, "calendar": result.calendar])
                } catch {
                    call.reject("Impossible d'écrire dans le calendrier : \(error.localizedDescription)", "failed")
                }
            }
        }
    }

    // --- Autorisation --------------------------------------------------------------------------------------------------------------------------
    private func requestAccess(_ done: @escaping (Bool) -> Void) {
        let status = EKEventStore.authorizationStatus(for: .event)
        if hasFullAccess(status) { done(true); return }
        if status == .denied || status == .restricted { done(false); return }
        if #available(iOS 17.0, *) {
            // .writeOnly : l'utilisateur a déjà répondu ; iOS ne reposera pas la question.
            if status == .writeOnly { done(false); return }
            store.requestFullAccessToEvents { granted, _ in DispatchQueue.main.async { done(granted) } }
        } else {
            store.requestAccess(to: .event) { granted, _ in DispatchQueue.main.async { done(granted) } }
        }
    }

    private func hasFullAccess(_ status: EKAuthorizationStatus) -> Bool {
        if #available(iOS 17.0, *) { return status == .fullAccess }
        return status == .authorized
    }

    // --- Lecture de la demande -----------------------------------------------------------------------------------------------------------------
    private func parse(_ o: JSObject) -> Item? {
        guard let title = o["title"] as? String, let s = o["start"] as? String, let e = o["end"] as? String,
              let start = day(s), let end = day(e) else { return nil }
        return Item(title: title, notes: (o["notes"] as? String) ?? "", start: start, end: max(start, end))
    }

    // « AAAA-MM-JJ » → minuit de ce jour dans le fuseau de l'appareil (journée entière : pas d'heure, pas de décalage).
    private func day(_ s: String) -> Date? {
        let p = s.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3 else { return nil }
        var c = DateComponents()
        c.year = p[0]; c.month = p[1]; c.day = p[2]
        c.hour = 0; c.minute = 0; c.second = 0
        return Calendar.current.date(from: c)
    }

    // --- Écriture ------------------------------------------------------------------------------------------------------------------------------
    private func write(_ items: [Item], calendarName: String) throws -> (added: Int, removed: Int, calendar: String) {
        let (calendar, dedicated) = try ensureCalendar(named: calendarName)
        let first = items.map { $0.start }.min()!
        let last = items.map { $0.end }.max()!

        // Remplacer : retirer les événements du calendrier « TorahAxe » sur la période (EventKit ne répond que sur 4 ans au plus : on avance par fenêtres de 3 ans).
        // Jamais dans le calendrier par défaut de l'utilisateur (dernier recours de ensureCalendar) : ce ne sont pas des événements à nous.
        var removed = 0
        var from = first
        let cal = Calendar.current
        let stop = cal.date(byAdding: .day, value: 1, to: last) ?? last
        while dedicated && from < stop {
            let to = min(cal.date(byAdding: .year, value: 3, to: from) ?? stop, stop)
            let predicate = store.predicateForEvents(withStart: from, end: to, calendars: [calendar])
            for event in store.events(matching: predicate) {
                try store.remove(event, span: .thisEvent, commit: false)
                removed += 1
            }
            from = to
        }

        for item in items {
            let event = EKEvent(eventStore: store)
            event.calendar = calendar
            event.title = item.title
            event.notes = item.notes.isEmpty ? nil : item.notes
            event.isAllDay = true
            event.startDate = item.start
            event.endDate = item.end                  // journée entière : le dernier jour, inclus
            event.availability = .free
            try store.save(event, span: .thisEvent, commit: false)
        }
        try store.commit()
        return (items.count, removed, calendar.title)
    }

    // Le calendrier « TorahAxe » : celui déjà créé (retrouvé par son identifiant, sinon par son nom), sinon un nouveau, dans le compte par défaut de l'utilisateur
    // (iCloud en général, pour le retrouver sur ses autres appareils), à défaut dans un compte local ; en dernier recours, le calendrier par défaut.
    private func ensureCalendar(named name: String) throws -> (EKCalendar, Bool) {
        let defaults = UserDefaults.standard
        if let id = defaults.string(forKey: calendarIdKey), let c = store.calendar(withIdentifier: id), c.allowsContentModifications {
            return (c, true)
        }
        if let c = store.calendars(for: .event).first(where: { $0.title == name && $0.allowsContentModifications }) {
            defaults.set(c.calendarIdentifier, forKey: calendarIdKey)
            return (c, true)
        }

        var sources: [EKSource] = []
        if let s = store.defaultCalendarForNewEvents?.source { sources.append(s) }
        sources.append(contentsOf: store.sources.filter { $0.sourceType == .calDAV })
        sources.append(contentsOf: store.sources.filter { $0.sourceType == .local })
        var seen = Set<String>()
        for source in sources where seen.insert(source.sourceIdentifier).inserted {
            let c = EKCalendar(for: .event, eventStore: store)
            c.title = name
            c.source = source
            c.cgColor = UIColor(red: 0.83, green: 0.63, blue: 0.09, alpha: 1).cgColor       // l'or de l'app
            do {
                try store.saveCalendar(c, commit: true)
                defaults.set(c.calendarIdentifier, forKey: calendarIdKey)
                return (c, true)
            } catch {
                continue                                // ce compte n'accepte pas de nouveau calendrier : suivant
            }
        }
        if let fallback = store.defaultCalendarForNewEvents, fallback.allowsContentModifications { return (fallback, false) }
        throw NSError(domain: "CalendarExport", code: 1, userInfo: [NSLocalizedDescriptionKey: "Aucun calendrier modifiable."])
    }
}

import SwiftUI
import WidgetKit
import UIKit

// T9 « À venir » (petit, moyen, écran verrouillé) : les prochaines fêtes et les jeûnes, avec le compte à rebours, et la fenêtre de Birkat
// haLévana (il faut un lieu). Toucher ouvre le calendrier hébraïque de l'app.
struct UpcomingWidget: Widget {
    let kind = "TorahAxeUpcoming"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TodayProvider()) { entry in
            UpcomingView(entry: entry)
        }
        .configurationDisplayName(axe("À venir", "Coming Up"))
        .description(axe("Les prochaines fêtes et les jeûnes, et Birkat haLévana.", "The next festivals and fasts, and Birkat HaLevanah."))
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

private struct FeastRow: Identifiable {
    var id: String { item.name + item.day }
    let item: TodayFile.UpcomingFeast
    let days: Int

    var when: String {
        if days <= 0 { return axe("en ce moment", "now") }
        return days == 1 ? axe("demain", "tomorrow") : axe("dans \(days) j", "in \(days) d")
    }
}

struct UpcomingView: View {
    @Environment(\.widgetFamily) private var family
    let entry: TodayEntry

    private var feasts: [FeastRow] {
        guard let file = entry.file else { return [] }
        return (file.feasts ?? []).compactMap { f in
            guard let days = file.daysUntil(f.day, from: entry.date) else { return nil }
            // Une fête déjà commencée reste tant que l'app la disait en cours (une semaine au plus) ; un jeûne passé disparaît.
            if days < 0 && !(f.ongoing && days >= -7 && f.kind != "fast") { return nil }
            return FeastRow(item: f, days: days)
        }
    }

    // Birkat haLévana : « Ce soir, jusqu'au soir du … », « À partir du … », ou rien si la fenêtre est passée.
    private var levanaText: String? {
        guard let l = entry.file?.levana else { return nil }
        let now = entry.date.timeIntervalSince1970 * 1000
        if now > l.end { return nil }
        if now >= l.start { return axe("Jusqu'au soir du \(l.lastLabel)", "Until the evening of \(shortDay(l.lastLabel))") }
        return axe("Du soir du \(l.firstLabel) au \(l.lastLabel)", "From the evening of \(shortDay(l.firstLabel)) to \(shortDay(l.lastLabel))")
    }

    var body: some View {
        content
            .widgetURL(WidgetShared.url("calendar"))
            .axeContainerBackground(for: family, appearance: entry.appearance)
    }

    @ViewBuilder
    private var content: some View {
        if entry.state == .noData {
            TodayMessageView(state: entry.state, family: family)
        } else {
            switch family {
            case .accessoryRectangular:
                LockEventsRectangular(entry: entry)
            case .systemMedium:
                HStack(alignment: .top, spacing: 14) {
                    VStack(alignment: .leading, spacing: 5) {
                        heading(axe("À venir", "Coming up"))
                        ForEach(feasts.prefix(3)) { f in
                            HStack(alignment: .firstTextBaseline, spacing: 6) {
                                Image(systemName: f.item.kind == "fast" ? "moon.zzz" : "star.fill")
                                    .font(.caption2)
                                    .axeGold()
                                Text(f.item.name)
                                    .font(.caption.weight(.semibold))
                                    .lineLimit(1)
                                    .minimumScaleFactor(0.8)
                                Spacer(minLength: 4)
                                Text(f.when)
                                    .font(.caption2.monospacedDigit())
                                    .foregroundStyle(Color.axeInk.opacity(0.75))
                            }
                        }
                        Spacer(minLength: 0)
                    }
                    .frame(maxWidth: .infinity, alignment: .topLeading)
                    if let l = levanaText {
                        VStack(alignment: .leading, spacing: 4) {
                            heading(axe("Birkat haLévana", "Birkat HaLevanah"))
                            Image(systemName: "moon.stars.fill")
                                .font(.title3)
                                .axeGold()
                            Text(l)
                                .font(.caption)
                                .lineLimit(4)
                                .minimumScaleFactor(0.85)
                            Spacer(minLength: 0)
                        }
                        .frame(width: 120, alignment: .topLeading)
                    }
                }
                .foregroundStyle(Color.axeInk)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            default:
                VStack(alignment: .leading, spacing: 2) {
                    heading(axe("À venir", "Coming up"))
                    if let f = feasts.first {
                        Text(f.item.name)
                            .font(.headline)
                            .lineLimit(2)
                            .minimumScaleFactor(0.7)
                        Text(f.days > 1 ? "\(f.days)" : f.when)
                            .font(f.days > 1 ? Font.system(size: 30, weight: .bold, design: .rounded).monospacedDigit() : Font.callout.weight(.bold))
                            .axeGold()
                        if f.days > 1 {
                            Text(axe("jours · \(f.item.label)", "days · \(f.item.label)"))
                                .font(.caption2)
                                .foregroundStyle(Color.axeInk.opacity(0.7))
                                .lineLimit(1)
                                .minimumScaleFactor(0.8)
                        }
                    }
                    Spacer(minLength: 0)
                    if let l = levanaText {
                        Label(l, systemImage: "moon.stars.fill")
                            .font(.caption2)
                            .lineLimit(2)
                            .foregroundStyle(Color.axeInk.opacity(0.8))
                    }
                }
                .foregroundStyle(Color.axeInk)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            }
        }
    }

    private func heading(_ text: String) -> some View {
        Text(text)
            .font(.caption2.weight(.semibold))
            .textCase(.uppercase)
            .axeGold()
            .lineLimit(1)
    }
}

private struct LockEventsRectangular: View {
    let entry: TodayEntry

    private var currentFast: TodayFile.LockFast? {
        entry.file?.lockFasts?.first { $0.isVisible(at: entry.date) }
    }

    private var events: [TodayFile.LockEvent] {
        if let events = entry.period?.lockEvents {
            guard let fast = currentFast else { return events }
            let today = TodayFile.LockEvent(id: fast.id, name: fast.name, days: 0, day: 1, total: 1)
            return [today] + Array(events.filter { $0.id != fast.id && $0.days <= 14 }.prefix(1))
        }
        // Les données des anciennes versions restent lisibles jusqu'à la prochaine ouverture de l'app.
        if let event = entry.period?.feast {
            return [.init(id: "", name: event.name, days: event.days, day: event.ongoing ? 1 : 0, total: 1)]
        }
        return []
    }

    private func countdown(for event: TodayFile.LockEvent) -> String {
        if let fast = currentFast, fast.id == event.id { return fast.countdown(at: entry.date) }
        let now = entry.date.timeIntervalSince1970 * 1000
        if event.days == 0, let fast = entry.file?.lockFasts?.first(where: { $0.id == event.id && $0.dayStart > now && $0.dayStart - now < 26 * 3_600_000 }) {
            if !fast.isVisible(at: entry.date) { return axe("Demain", "Tomorrow") }
        }
        return event.countdown
    }

    private var tahanoun: String? {
        guard let period = entry.period else { return nil }
        if period.tachanun == "no" { return axe("Sans Tahanoun", "No Tachanun") }
        if period.tachanun == "morning", period.weekday != 5 { return axe("Sans Tahanoun à Minha", "No Tachanun at Mincha") }
        return nil
    }

    private var omer: Int? {
        guard let count = entry.period?.omer, (1...49).contains(count) else { return nil }
        return count
    }

    private var detailCount: Int {
        min(2, (events.count > 1 ? 1 : 0) + (omer != nil ? 1 : 0) + (tahanoun != nil ? 1 : 0))
    }

    private var showSecond: Bool { events.count > 1 && (omer == nil || tahanoun == nil) }

    @ViewBuilder
    var body: some View {
        if entry.state != .ready || events.isEmpty {
            TodayMessageView(state: .stale, family: .accessoryRectangular)
        } else if let event = events.first {
            GeometryReader { geometry in
                let fast = currentFast?.id == event.id ? currentFast : nil
                let size = max(18, min(geometry.size.width * (fast == nil ? 0.4 : 0.24), geometry.size.height - CGFloat(detailCount) * 14 - 2))
                VStack(alignment: .leading, spacing: 1) {
                    HStack(spacing: 5) {
                        FestivalIcon(id: event.id)
                            .frame(width: size, height: size)
                            .id("\(event.id)-\(event.days == 0)")
                            .transition(event.id == "roch-hodech" ? .scale(scale: 1.5).combined(with: .opacity) : .opacity)
                        VStack(alignment: .leading, spacing: 0) {
                            Text(shortName(event.name)).font(.caption.weight(.semibold)).lineLimit(detailCount < 2 ? 2 : 1).minimumScaleFactor(0.65)
                            Text(countdown(for: event)).font((detailCount == 2 ? Font.headline : .title3).weight(.bold).monospacedDigit())
                                .lineLimit(1).minimumScaleFactor(0.7)
                            if let subtitle = fast?.subtitle(at: entry.date) {
                                Text(subtitle).font(.caption2.weight(.medium)).lineLimit(1).minimumScaleFactor(0.7)
                            }
                        }
                        Spacer(minLength: 0)
                    }
                    .widgetAccentable()
                    if showSecond, let second = events.dropFirst().first {
                        eventLine(second)
                    }
                    if let omer, !showSecond || tahanoun == nil {
                        detail(icon: "omer", label: "Omer", value: "\(omer)/49")
                    }
                    if let tahanoun {
                        HStack(spacing: 3) {
                            Image(systemName: "book.closed").font(.caption2)
                            Text(tahanoun).font(.caption2.weight(.medium)).lineLimit(1).minimumScaleFactor(0.65)
                            Spacer(minLength: 0)
                        }
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                .animation(.easeInOut(duration: 1), value: event.id + String(event.days == 0))
                .animation(.easeInOut(duration: 0.3), value: detailCount)
            }
        }
    }

    // « Jeûne du 10 Tévet » devient « Jeûne 10 Tévet » : une ligne de moins dans un rectangle étroit.
    private func shortName(_ name: String) -> String {
        name.replacingOccurrences(of: "Jeûne du ", with: "Jeûne ").replacingOccurrences(of: "Jeûne de ", with: "Jeûne ")
    }

    private func eventLine(_ event: TodayFile.LockEvent) -> some View {
        detail(icon: event.id, label: event.name, value: countdown(for: event))
    }

    private func detail(icon: String, label: String, value: String) -> some View {
        HStack(spacing: 3) {
            FestivalIcon(id: icon).frame(width: 14, height: 13)
            Text(label).lineLimit(1).minimumScaleFactor(0.65)
            Spacer(minLength: 1)
            Text(value).monospacedDigit().fontWeight(.semibold).lineLimit(1).minimumScaleFactor(0.75)
        }
        .font(.caption2)
    }
}

private struct FestivalIcon: View {
    let id: String

    private var assetName: String {
        switch id {
        case "pessah_ch": return "hol-pessah"
        case "souccot_ch": return "hol-souccot"
        case "tichabav": return "ticha-beav"
        default: return id
        }
    }

    var body: some View {
        if let image = UIImage(named: "calendar-\(assetName)") {
            Image(uiImage: image).renderingMode(.template).resizable().scaledToFit()
        } else {
            Image(systemName: "sparkles").resizable().scaledToFit()
        }
    }
}

#Preview("À venir, moyen", as: .systemMedium) {
    UpcomingWidget()
} timeline: {
    Lot3Sample.entry()
}

#Preview("À venir, petit", as: .systemSmall) {
    UpcomingWidget()
} timeline: {
    Lot3Sample.entry()
}

// « Monday, November 23 » → « November 23 » : en anglais, avec le jour de la semaine, la date serait coupée. Un libellé français (sans virgule) ne change pas.
private func shortDay(_ label: String) -> String {
    label.components(separatedBy: ", ").last ?? label
}

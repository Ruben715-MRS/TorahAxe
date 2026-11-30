import SwiftUI
import WidgetKit

// T10 « Fin de la téfila » (petit, écran verrouillé) : combien d'heures et de minutes il reste pour la prière en cours.
//  - Chaharit : de l'aube à la fin de la Téfila (4 heures zmaniot, Gra) ; ensuite, après-coup, jusqu'à midi solaire.
//  - Minha : de Minha Guédola au coucher du soleil ;
//  - Arvit : de la sortie des étoiles à 'Hatsot laïla ; ensuite, après-coup, jusqu'à l'aube.
// Entre midi solaire et Minha Guédola, le widget annonce le début de Minha. Le temps restant est écrit par iOS (Text(style: .relative)) et
// avance tout seul, sans réveiller le widget. Les horaires viennent de l'app (js/widgetDataCore.js, `tefilot`). Toucher ouvre les Zmanim.
struct TefilaWidget: Widget {
    let kind = "TorahAxeTefila"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TodayProvider()) { entry in
            TefilaView(entry: entry)
        }
        .configurationDisplayName("Fin de la téfila")
        .description("Le temps qui reste pour Chaharit, Minha ou Arvit, d'après les horaires de votre lieu.")
        .supportedFamilies([.systemSmall, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

// Ce que le widget écrit pour une prière : le nom, ce que l'on attend (la fin, ou le début), l'heure, et l'intervalle de la jauge.
struct TefilaDisplay {
    let name: String          // « Chaharit »
    let caption: String       // « Fin de la Téfila », « Après-coup · jusqu'à Midi solaire », « Début de Minha »
    let prefix: String        // « Reste », « Dans »
    let time: String          // l'heure du but, « 10:47 »
    let from: Date
    let until: Date
    let late: Bool

    init(_ phase: TodayFile.TefilaPhase) {
        switch phase {
        case .inTime(let t):
            name = t.name; caption = t.endLabel; prefix = "Reste"; time = t.endTime
            from = t.startDate; until = t.endDate; late = false
        case .late(let t):
            let l = t.late
            name = t.name; caption = "Après-coup · jusqu'à \(l?.label ?? t.endLabel)"; prefix = "Reste"; time = l?.time ?? t.endTime
            from = t.endDate; until = l?.endDate ?? t.endDate; late = true
        case .waiting(let t):
            name = t.name; caption = "Début de \(t.name)"; prefix = "Dans"; time = t.startTime
            from = t.startDate.addingTimeInterval(-1800); until = t.startDate; late = false
        }
    }

    // La jauge se vide jusqu'au but ; l'intervalle ne doit jamais être vide.
    var range: ClosedRange<Date> { from...max(until, from.addingTimeInterval(60)) }
    var tint: Color { late ? .axeAlert : .axeGold }

    // Pour la galerie des widgets et les aperçus : Chaharit, à deux heures de la fin.
    static let sample: TefilaDisplay = {
        let now = Date()
        let t = TodayFile.Tefila(key: "shacharit", name: "Chaharit", start: now.addingTimeInterval(-3 * 3600).timeIntervalSince1970 * 1000,
                                 startTime: "07:08", end: now.addingTimeInterval(2 * 3600 + 14 * 60).timeIntervalSince1970 * 1000,
                                 endLabel: "Fin de la Téfila", endTime: "10:47", late: nil)
        return TefilaDisplay(.inTime(t))
    }()
}

struct TefilaView: View {
    @Environment(\.widgetFamily) private var family
    let entry: TodayEntry

    var body: some View {
        content
            .widgetURL(WidgetShared.zmanimURL)
            .axeContainerBackground(for: family, appearance: entry.appearance)
    }

    // L'entrée d'exemple (galerie, aperçus) n'a pas de fichier ; une vraie entrée prête en a toujours un.
    private var display: TefilaDisplay? {
        if entry.file == nil, entry.state == .ready { return .sample }
        return entry.file?.tefilaPhase(at: entry.date).map { TefilaDisplay($0) }
    }

    @ViewBuilder
    private var content: some View {
        if entry.state == .ready, !entry.hasPlace {
            noPlace
        } else if entry.state != .ready || display == nil {
            TodayMessageView(state: entry.state == .ready ? .stale : entry.state, family: family)
        } else if let d = display {
            switch family {
            case .accessoryCircular: TefilaCircular(d: d)
            case .accessoryRectangular: TefilaRectangular(d: d)
            case .accessoryInline: TefilaInline(d: d)
            default: TefilaSmall(d: d)
            }
        }
    }

    @ViewBuilder
    private var noPlace: some View {
        switch family {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                Image(systemName: "location.slash")
            }
        case .accessoryRectangular, .accessoryInline:
            Text("Choisissez un lieu dans les Zmanim de TorahAxe.").font(.caption).lineLimit(3)
        default:
            PlaceNeededView()
        }
    }
}

// Écran verrouillé, rond : la jauge se vide jusqu'à la fin ; le nom et l'heure de la fin au centre.
struct TefilaCircular: View {
    let d: TefilaDisplay

    var body: some View {
        ZStack {
            AccessoryWidgetBackground()
            ProgressView(timerInterval: d.range, countsDown: true) {
                EmptyView()
            } currentValueLabel: {
                EmptyView()
            }
            .progressViewStyle(.circular)
            .widgetAccentable()
            VStack(spacing: 0) {
                Text(d.name)
                    .font(.system(size: 10, weight: .medium))
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                Text(d.time)
                    .font(.system(size: 14, weight: .bold).monospacedDigit())
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
            }
            .padding(.horizontal, 6)
        }
    }
}

// Écran verrouillé, rectangle : le nom et l'heure de la fin, ce que l'on attend, et le temps qui reste.
struct TefilaRectangular: View {
    let d: TefilaDisplay

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline, spacing: 4) {
                Text(d.name)
                    .font(.headline)
                    .widgetAccentable()
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                Spacer(minLength: 2)
                Text(d.time)
                    .font(.headline.monospacedDigit())
            }
            Text(d.caption)
                .font(.caption)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
            (Text("\(d.prefix) ") + Text(d.until, style: .relative))
                .font(.caption.weight(.semibold))
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// Écran verrouillé, une ligne.
struct TefilaInline: View {
    let d: TefilaDisplay

    var body: some View {
        Text("\(d.name) · \(d.prefix.lowercased()) ") + Text(d.until, style: .relative)
    }
}

// Écran d'accueil, petit : le temps qui reste en grand, la jauge, et l'heure du but.
struct TefilaSmall: View {
    let d: TefilaDisplay

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(d.name)
                .font(.headline)
                .foregroundStyle(d.tint)
                .widgetAccentable()
                .lineLimit(1)
            Text(d.caption)
                .font(.caption2)
                .foregroundStyle(Color.axeInk.opacity(0.75))
                .lineLimit(2)
                .minimumScaleFactor(0.8)
            Spacer(minLength: 0)
            Text(d.prefix)
                .font(.caption2)
                .foregroundStyle(Color.axeInk.opacity(0.75))
            Text(d.until, style: .relative)
                .font(.title3.weight(.bold))
                .foregroundStyle(Color.axeInk)
                .lineLimit(2)
                .minimumScaleFactor(0.6)
            ProgressView(timerInterval: d.range, countsDown: true) {
                EmptyView()
            } currentValueLabel: {
                EmptyView()
            }
            .progressViewStyle(.linear)
            .tint(d.tint)
            Text("à \(d.time)")
                .font(.caption.monospacedDigit())
                .foregroundStyle(Color.axeInk.opacity(0.75))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

#Preview("Petit", as: .systemSmall) {
    TefilaWidget()
} timeline: {
    TodayEntry.sample
}

#Preview("Rond", as: .accessoryCircular) {
    TefilaWidget()
} timeline: {
    TodayEntry.sample
}

#Preview("Rectangle", as: .accessoryRectangular) {
    TefilaWidget()
} timeline: {
    TodayEntry.sample
}

#Preview("Une ligne", as: .accessoryInline) {
    TefilaWidget()
} timeline: {
    TodayEntry.sample
}

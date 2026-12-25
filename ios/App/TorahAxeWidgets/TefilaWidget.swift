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
        StaticConfiguration(kind: kind, provider: TodayProvider(prayerThresholds: true)) { entry in
            TefilaView(entry: entry)
        }
        .configurationDisplayName(axe("Fin de la téfila", "End of Prayer Time"))
        .description(axe("Le temps qui reste pour Chaharit, Minha ou Arvit, d'après les horaires de votre lieu.", "The time left for Shacharit, Mincha or Arvit, based on the times for your location."))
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
            name = t.name; caption = t.endLabel; prefix = axe("Reste", "Time left"); time = t.endTime
            from = t.startDate; until = t.endDate; late = false
        case .late(let t):
            let l = t.late
            name = t.name; caption = axe("Après-coup · jusqu'à \(l?.label ?? t.endLabel)", "After the fact · until \(l?.label ?? t.endLabel)"); prefix = axe("Reste", "Time left"); time = l?.time ?? t.endTime
            from = t.endDate; until = l?.endDate ?? t.endDate; late = true
        case .waiting(let t):
            name = t.name; caption = axe("Début", "Start") + " \(t.ofName)"; prefix = axe("Dans", "In"); time = t.startTime
            from = t.startDate.addingTimeInterval(-1800); until = t.startDate; late = false
        }
    }

    // La jauge se vide jusqu'au but ; l'intervalle ne doit jamais être vide.
    var range: ClosedRange<Date> { from...max(until, from.addingTimeInterval(60)) }
    var tint: Color { late ? .axeAlert : .axeGold }

    // Pour la galerie des widgets et les aperçus : Chaharit, à deux heures de la fin.
    static let sample: TefilaDisplay = {
        let now = Date()
        let t = TodayFile.Tefila(key: "shacharit", name: axe("Chaharit", "Shacharit"), start: now.addingTimeInterval(-3 * 3600).timeIntervalSince1970 * 1000,
                                 startTime: "07:08", end: now.addingTimeInterval(2 * 3600 + 14 * 60).timeIntervalSince1970 * 1000,
                                 endLabel: axe("Fin de la Téfila", "End of Tefillah"), endTime: "10:47", late: nil)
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
        } else if family == .accessoryRectangular, entry.state == .ready {
            if let prayer = entry.file?.priorityPrayer(at: entry.date) {
                TefilaPriorityRectangular(prayer: prayer, date: entry.date,
                    following: entry.file?.tefilot?.first { $0.start > prayer.start && $0.endDate > entry.date })
            } else if entry.file == nil {
                TefilaPriorityRectangular(prayer: Self.samplePrayer, date: entry.date, following: nil)
            } else {
                TodayMessageView(state: .stale, family: family)
            }
        } else if entry.state != .ready || display == nil {
            TodayMessageView(state: entry.state == .ready ? .stale : entry.state, family: family)
        } else if let d = display {
            switch family {
            case .accessoryCircular: TefilaCircular(d: d)
            case .accessoryInline: TefilaInline(d: d)
            default: TefilaSmall(d: d)
            }
        }
    }

    private static let samplePrayer = TodayFile.Tefila(
        key: "shacharit", name: axe("Chaharit", "Shacharit"), start: Date().addingTimeInterval(-3600).timeIntervalSince1970 * 1000,
        startTime: "07:08", end: Date().addingTimeInterval(45 * 60).timeIntervalSince1970 * 1000,
        endLabel: axe("Fin de la Téfila", "End of Tefillah"), endTime: "11:00", late: nil)

    @ViewBuilder
    private var noPlace: some View {
        switch family {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                Image(systemName: "location.slash")
            }
        case .accessoryRectangular, .accessoryInline:
            Text(axe("Choisissez un lieu dans les Zmanim de TorahAxe.", "Choose a location in TorahAxis's Zmanim.")).font(.caption).lineLimit(3)
        default:
            PlaceNeededView()
        }
    }
}

// Le rectangle prioritaire : limite fixe, compte à rebours pendant la dernière heure, puis prochaine prière.
struct TefilaPriorityRectangular: View {
    let prayer: TodayFile.Tefila
    let date: Date
    let following: TodayFile.Tefila?

    private var waiting: Bool { date < prayer.startDate }
    private var remaining: TimeInterval { prayer.endDate.timeIntervalSince(date) }
    private var counting: Bool { !waiting && remaining <= 3600 && remaining > 0 }
    private var urgent: Bool { counting && remaining <= 600 }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 3) {
                // Le délai est ici, et non à côté de l'heure : sur un grand iPhone, l'heure prend à elle seule les deux tiers de la largeur.
                (waiting ? Text(prayer.name + axe(" dans ", " in ")) + Text(prayer.startDate, style: .relative) : Text(axe("Fin", "End") + " \(prayer.ofName)"))
                    .font(.caption.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.7)
                Spacer(minLength: 0)
                if counting { Text(prayer.endTime).font(.caption.weight(.semibold).monospacedDigit()) }
            }
            .fixedSize(horizontal: false, vertical: true)
            HStack(spacing: 4) {
                if counting {
                    if urgent { Image(systemName: "exclamationmark.circle").font(.caption.weight(.bold)) }
                    // Seul dans sa ligne : un texte animé par iOS prend toute la largeur. Garder Text(_:style:) : avec
                    // Text(.currentDate, format: .timer(…)), .fixedSize et une jauge, le rectangle restait gris (contenu jamais affiché)
                    // sur un iPhone pendant la dernière heure d'Arvit, alors que la phase d'attente (.relative) s'affichait.
                    Text(prayer.endDate, style: .timer)
                        .font(.title2.weight(.bold).monospacedDigit()).lineLimit(1).minimumScaleFactor(0.6)
                        .fixedSize(horizontal: false, vertical: true)
                        .multilineTextAlignment(.leading)
                } else {
                    // Seule dans sa ligne, et réduite plutôt que coupée (« 1… ») si la place manque.
                    // .fixedSize vertical : sans lui, iOS réduit les lignes d'un tiers pour gagner de la hauteur (vérifié du 16e au 16 Pro Max).
                    Text(waiting ? prayer.startTime : prayer.endTime)
                        .font(.title2.weight(.bold).monospacedDigit()).lineLimit(1).minimumScaleFactor(0.6)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            .widgetAccentable()
            HStack(spacing: 3) {
                if waiting {
                    Text(axe("Fin", "End"))
                    Spacer(minLength: 0)
                    Text(prayer.endTime)
                } else if let following {
                    Text(axe("Puis fin", "Then end") + " \(following.ofName)")
                    Spacer(minLength: 0)
                    Text(following.endTime)
                }
            }
            .font(.caption2.monospacedDigit()).lineLimit(1).minimumScaleFactor(0.75)
            .fixedSize(horizontal: false, vertical: true)
            .padding(.top, -7)   // reprend le blanc sous les grands chiffres : les trois lignes tiennent sans que iOS les réduise
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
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
            Text(axe("à", "at") + " \(d.time)")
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

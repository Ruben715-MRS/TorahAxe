import SwiftUI
import WidgetKit

// « Citation du jour » (petit, moyen, grand, écran verrouillé en rectangle) : la citation de la carte de l'onglet Aujourd'hui, la même pour tout
// le jour civil (de minuit à minuit). L'app la choisit (js/quoteOfDayCore.js) et la dépose dans le fichier des widgets avec le jour civil
// (js/widgetDataCore.js, champ `quote`). Toucher ouvre la fiche de la citation (lien torahaxe://widget/quote).
struct QuoteWidget: Widget {
    let kind = "TorahAxeQuote"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TodayProvider()) { entry in
            QuoteView(entry: entry)
        }
        .configurationDisplayName(axe("Citation du jour", "Quote of the Day"))
        .description(axe("Une parole de sage chaque jour, avec son auteur et sa source.", "A saying of the Sages every day, with its author and source."))
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}

struct QuoteView: View {
    @Environment(\.widgetFamily) private var family
    let entry: TodayEntry

    private var quote: TodayFile.Quote? { entry.civilDay?.quote }

    var body: some View {
        content
            .widgetURL(WidgetShared.url("quote"))
            .axeContainerBackground(for: family, appearance: entry.appearance)
    }

    private var lineLimit: Int {
        switch family {
        case .systemSmall: return 7
        case .systemMedium: return 5
        case .systemLarge: return 12
        default: return 3
        }
    }

    private var quoteFont: Font {
        switch family {
        case .systemSmall: return .system(size: 14, design: .serif).italic()
        case .systemMedium: return .system(size: 16, design: .serif).italic()
        case .systemLarge: return .system(size: 22, design: .serif).italic()
        default: return .system(size: 13, design: .serif).italic()
        }
    }

    @ViewBuilder
    private var content: some View {
        if entry.state != .ready {
            TodayMessageView(state: entry.state, family: family)
        } else if let q = quote {
            if family == .accessoryRectangular {
                VStack(alignment: .leading, spacing: 1) {
                    Text(axe("« \(q.fr) »", "“\(q.fr)”"))
                        .font(quoteFont)
                        .lineLimit(lineLimit)
                        .minimumScaleFactor(0.7)
                    Text("— \(q.auteur)")
                        .font(.caption2.weight(.semibold))
                        .lineLimit(1)
                        .widgetAccentable()
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                VStack(alignment: .leading, spacing: 6) {
                    Text(axe("Citation du jour", "Quote of the day"))
                        .font(.caption2.weight(.semibold))
                        .textCase(.uppercase)
                        .axeGold()
                    Text(axe("« \(q.fr) »", "“\(q.fr)”"))
                        .font(quoteFont)
                        .foregroundStyle(Color.axeInk)
                        .lineLimit(lineLimit)
                        .minimumScaleFactor(0.6)
                    Spacer(minLength: 0)
                    VStack(alignment: .leading, spacing: 1) {
                        Text("— \(q.auteur)")
                            .font(.caption.weight(.semibold))
                            .axeGold()
                            .lineLimit(1)
                            .minimumScaleFactor(0.8)
                        if family != .systemSmall, !q.ref.isEmpty {
                            Text(q.ref + (q.resume == true ? axe(" · idée résumée", " · idea summarized") : ""))
                                .font(.caption2)
                                .foregroundStyle(Color.axeInk.opacity(0.7))
                                .lineLimit(1)
                        }
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            }
        } else {
            // Les citations ne sont pas encore chargées par l'app (première ouverture) : on le dit au lieu d'un cadre vide.
            switch family {
            case .accessoryRectangular:
                Text(axe("Ouvrez TorahAxe pour afficher la citation du jour.", "Open TorahAxis to show the quote of the day.")).font(.caption).lineLimit(3)
            default:
                VStack(alignment: .leading, spacing: 4) {
                    Text(axe("Citation du jour", "Quote of the day")).font(.caption2.weight(.semibold)).textCase(.uppercase).axeGold()
                    Text(axe("Ouvrez TorahAxe pour afficher la citation du jour.", "Open TorahAxis to show the quote of the day.")).font(.footnote).foregroundStyle(Color.axeInk)
                    Spacer(minLength: 0)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            }
        }
    }
}

#Preview("Citation, petit", as: .systemSmall) {
    QuoteWidget()
} timeline: {
    TodayEntry.sample
}

#Preview("Citation, moyen", as: .systemMedium) {
    QuoteWidget()
} timeline: {
    TodayEntry.sample
}

#Preview("Citation, grand", as: .systemLarge) {
    QuoteWidget()
} timeline: {
    TodayEntry.sample
}

#Preview("Citation, écran verrouillé", as: .accessoryRectangular) {
    QuoteWidget()
} timeline: {
    TodayEntry.sample
}

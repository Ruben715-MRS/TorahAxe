import SwiftUI
import WidgetKit

// T4 « Étude du jour » (moyen et grand) : le Daf Yomi, les Téhilim du mois, la Michna Yomit et la Mitsva du jour, comme les cartes de
// l'accueil (celles masquées dans les réglages de l'app le sont aussi ici), puis le Rambam et le Houmach (les deux cycles communs les plus
// suivis) en six lignes pour le moyen format ; le grand format ajoute le Tanya et le 'Hafets 'Haïm. Chaque ligne ouvre son texte dans l'app.
struct StudyWidget: Widget {
    let kind = "TorahAxeStudy"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TodayProvider()) { entry in
            StudyWidgetView(entry: entry)
        }
        .configurationDisplayName(axe("Étude du jour", "Daily Study"))
        .description(axe("Daf Yomi, Téhilim, Michna Yomit, Mitsva du jour, Rambam et Houmach ; en grand, aussi Tanya et 'Hafets 'Haïm. Chaque ligne ouvre son texte.", "Daf Yomi, Tehillim, Mishnah Yomit, mitzvah of the day, Rambam and Chumash; in large, also Tanya and Chofetz Chaim. Each line opens its text."))
        .supportedFamilies([.systemMedium, .systemLarge])
    }
}

private struct StudyLine: Identifiable {
    let id: String          // l'écran à ouvrir (torahaxe://widget/<id>)
    let title: String
    let item: TodayFile.StudyItem
}

struct StudyWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: TodayEntry

    private var lines: [StudyLine] {
        guard let study = entry.civilDay?.study else { return [] }
        let cards = entry.studyCards
        var out: [StudyLine] = []
        if let daf = study.daf, cards?.daf ?? true { out.append(StudyLine(id: "daf", title: "Daf Yomi", item: daf)) }
        if let t = study.tehilim, cards?.tehilim ?? true { out.append(StudyLine(id: "tehilim", title: axe("Téhilim", "Tehillim"), item: t)) }
        if let m = study.mishna, cards?.mishna ?? true { out.append(StudyLine(id: "mishna", title: axe("Michna Yomit", "Mishnah Yomit"), item: m)) }
        if let m = study.mitsva, cards?.mitsva ?? false { out.append(StudyLine(id: "mitsva", title: axe("Mitsva du jour", "Daily mitzvah"), item: m)) }
        // Les cycles d'étude communs et la loi du jour : le moyen format garde les quatre premières cartes, puis le Rambam et le Houmach.
        if let r = study.rambam { out.append(StudyLine(id: "rambam", title: "Rambam", item: r)) }
        if let y = study.tanya { out.append(StudyLine(id: "tanya", title: "Tanya", item: y)) }
        if let h = study.houmach { out.append(StudyLine(id: "houmach", title: axe("Houmach", "Chumash"), item: h)) }
        if let c = study.chemirat, cards?.chemirat ?? true { out.append(StudyLine(id: "chemirat", title: axe("'Hafets 'Haïm", "Chofetz Chaim"), item: c)) }
        if family == .systemLarge { return out }
        let base = out.filter { !["rambam", "tanya", "houmach", "chemirat"].contains($0.id) }
        let cycles = out.filter { ["rambam", "houmach"].contains($0.id) }
        return Array((Array(base.prefix(4)) + cycles).prefix(6))
    }

    var body: some View {
        content
            .widgetURL(WidgetShared.todayURL)
            .axeContainerBackground(for: family, appearance: entry.appearance)
    }

    @ViewBuilder
    private var content: some View {
        if entry.state == .noData || entry.civilDay == nil {
            TodayMessageView(state: entry.state == .ready ? .stale : entry.state, family: family)
        } else {
            let large = family == .systemLarge
            let dense = large && lines.count > 5   // huit lignes : on resserre pour que la dernière ne soit pas coupée
            VStack(alignment: .leading, spacing: dense ? 5 : (large ? 10 : 3)) {
                HStack(alignment: .firstTextBaseline) {
                    Text(axe("Étude du jour", "Daily study"))
                        .font(.caption2.weight(.semibold))
                        .textCase(.uppercase)
                        .axeGold()
                    Spacer(minLength: 4)
                    Text(entry.civilDay?.label ?? "")
                        .font(.caption2)
                        .foregroundStyle(Color.axeInk.opacity(0.7))
                        .lineLimit(1)
                }
                if lines.isEmpty {
                    Text(axe("Toutes les cartes d'étude sont masquées dans les réglages de TorahAxe.", "All study cards are hidden in TorahAxis's settings."))
                        .font(.footnote)
                }
                ForEach(lines) { line in
                    Link(destination: WidgetShared.url(line.id)) {
                        StudyRow(line: line, large: large, dense: dense)
                    }
                }
                Spacer(minLength: 0)
            }
            .foregroundStyle(Color.axeInk)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
    }
}

private struct StudyRow: View {
    let line: StudyLine
    let large: Bool
    let dense: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(line.title)
                    .font(.caption.weight(.semibold))
                    .axeGold()
                    .frame(width: large ? 104 : 92, alignment: .leading)
                Text(line.item.text)
                    .font(large ? .callout.weight(.semibold) : .caption.weight(.semibold))
                    .lineLimit(large && (!dense || line.id == "rambam") ? 2 : 1)   // le Rambam d'un jour à deux livres est long
                    .minimumScaleFactor(large ? 0.85 : 0.7)   // le moyen format a six lignes : une seule ligne de texte chacune
                Spacer(minLength: 0)
                if let he = line.item.he {
                    Text(he)
                        .font(.caption)
                        .foregroundStyle(Color.axeInk.opacity(0.7))
                        .lineLimit(1)
                }
            }
            if large {
                Text(line.item.sub)
                    .font(.caption2)
                    .foregroundStyle(Color.axeInk.opacity(0.65))
                    .lineLimit(1)
                    .padding(.leading, 110)
            }
        }
    }
}

#Preview("Étude, moyen", as: .systemMedium) {
    StudyWidget()
} timeline: {
    TodayEntry.sample
}

#Preview("Étude, grand", as: .systemLarge) {
    StudyWidget()
} timeline: {
    TodayEntry.sample
}

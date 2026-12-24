import SwiftUI
import UIKit
import WidgetKit

// Les couleurs de l'app, en deux thèmes : ils suivent le mode clair ou sombre du système (« Auto », par défaut) ou le choix de
// Réglages › Apparence des widgets (Clair ou Sombre) :
//  - sombre : le bleu nuit de l'écran de lancement (#001a4b), le texte blanc et l'or (#d4a017) ;
//  - clair  : le beige parchemin de l'icône (#f1e4d0), le texte brun foncé et un bronze (#8a5f0a) à la place de l'or,
//    car l'or n'aurait que ~2:1 de contraste sur du beige.
// En mode teinté ou transparent (iOS 18 et suivants) et sur l'écran verrouillé, iOS retire le fond et recolore le texte : ce qui doit
// ressortir (l'or) est marqué « widgetAccentable ».
//
// Ne jamais écrire .white ni une couleur en dur dans un widget : utiliser axeInk (texte), axeGold (accent) ou axeAlert.

private func axeDynamic(light: UIColor, dark: UIColor) -> Color {
    Color(UIColor { $0.userInterfaceStyle == .dark ? dark : light })
}

private func rgb(_ r: CGFloat, _ g: CGFloat, _ b: CGFloat) -> UIColor {
    UIColor(red: r / 255, green: g / 255, blue: b / 255, alpha: 1)
}

extension Color {
    // Fond (dégradé du haut vers le bas).
    static let axeBackgroundTop = axeDynamic(light: rgb(246, 238, 224), dark: rgb(0, 26, 75))
    static let axeBackgroundBottom = axeDynamic(light: rgb(230, 214, 188), dark: rgb(0, 12, 38))

    // Texte principal : les variantes plus discrètes s'obtiennent avec .opacity(0.75), etc.
    static let axeInk = axeDynamic(light: rgb(42, 33, 16), dark: .white)

    // Accent : or en sombre, bronze en clair.
    static let axeGold = axeDynamic(light: rgb(138, 95, 10), dark: rgb(212, 160, 23))

    // Alerte (ex. : prière en retard) : orange en sombre, orange brûlé en clair.
    static let axeAlert = axeDynamic(light: rgb(179, 90, 0), dark: rgb(255, 149, 0))
}

struct AxeBackground: View {
    var body: some View {
        LinearGradient(colors: [.axeBackgroundTop, .axeBackgroundBottom], startPoint: .top, endPoint: .bottom)
    }
}

extension View {
    // Le texte en or : accentué dans les modes teinté et transparent.
    func axeGold() -> some View {
        foregroundStyle(Color.axeGold).widgetAccentable()
    }

    // Le fond d'un widget : dégradé beige ou bleu nuit sur l'écran d'accueil, rien sur l'écran verrouillé.
    // `appearance` : le choix de Réglages › Apparence des widgets (auto, light ou dark) ; nil ou inconnu = auto.
    // Sur l'écran verrouillé, iOS recolore le contenu à partir de sa luminosité : on force donc la palette
    // sombre (texte clair), quel que soit le mode du système ou le choix de l'utilisateur.
    // Dans une autre langue que le français, les durées écrites par iOS (« 2 h 14 min ») suivent la langue de l'app.
    func axeContainerBackground(for family: WidgetFamily, appearance: String?) -> some View {
        axeBackground(for: family, appearance: appearance)
            .transformEnvironment(\.locale) { if AxeLanguage.isEnglish { $0 = Locale(identifier: "en_US") } }
    }

    @ViewBuilder
    private func axeBackground(for family: WidgetFamily, appearance: String?) -> some View {
        switch family {
        case .accessoryInline, .accessoryCircular, .accessoryRectangular:
            containerBackground(for: .widget) { Color.clear }
                .environment(\.colorScheme, .dark)
        default:
            modifier(AxeHomeAppearance(appearance: appearance))
        }
    }
}

// L'écran d'accueil : impose le thème choisi (clair ou sombre) au contenu et au fond, ou suit le système en « auto ».
private struct AxeHomeAppearance: ViewModifier {
    @Environment(\.colorScheme) private var system
    let appearance: String?

    private var scheme: ColorScheme {
        switch appearance {
        case "light": return .light
        case "dark": return .dark
        default: return system
        }
    }

    func body(content: Content) -> some View {
        content
            .environment(\.colorScheme, scheme)
            .containerBackground(for: .widget) {
                AxeBackground().environment(\.colorScheme, scheme)
            }
    }
}

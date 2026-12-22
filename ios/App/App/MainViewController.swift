import UIKit
import Capacitor

// Le contrôleur de la WebView de Capacitor, avec les plugins propres à l'app (ceux qui n'ont pas de paquet npm).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(WidgetBridgePlugin())
        bridge?.registerPluginInstance(CompassPlugin())
        bridge?.registerPluginInstance(CalendarExportPlugin())
        bridge?.registerPluginInstance(CloudBackupPlugin())
        #if DEBUG
        bridge?.registerPluginInstance(WakeTestPlugin())   // prototype du réveil de Chabbat : absent de la version publiée
        #endif
    }

    // Apparence « Auto » : quand l'app passe en arrière-plan, iOS la photographie en clair puis en sombre pour le sélecteur
    // d'apps. La WebView reçoit ces bascules et peut rester bloquée sur « clair » au retour, même quand le système est en sombre.
    // On lit donc le réglage de l'écran (celui du système, que ces photos ne touchent pas) et on le donne à la page
    // (js/app/settings.js, `window.__axeSystemTheme` et l'événement « axesystemtheme »).
    override func viewDidLoad() {
        super.viewDidLoad()
        NotificationCenter.default.addObserver(self, selector: #selector(appDidBecomeActive), name: UIApplication.didBecomeActiveNotification, object: nil)
        registerForTraitChanges([UITraitUserInterfaceStyle.self]) { (controller: MainViewController, _: UITraitCollection) in
            controller.pushSystemTheme()
        }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        pushSystemTheme()
    }

    @objc private func appDidBecomeActive() {
        pushSystemTheme()
        // Les traits peuvent être rétablis un peu après le retour au premier plan : on revérifie une fois.
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { [weak self] in self?.pushSystemTheme() }
    }

    private func pushSystemTheme() {
        // En arrière-plan, les traits changent pour les photos du sélecteur d'apps : ce ne sont pas ceux du système.
        guard UIApplication.shared.applicationState == .active else { return }
        let screen = view.window?.windowScene?.screen ?? UIScreen.main
        let theme: String
        switch screen.traitCollection.userInterfaceStyle {
        case .dark: theme = "dark"
        case .light: theme = "light"
        default: return
        }
        bridge?.webView?.evaluateJavaScript("window.__axeSystemTheme='\(theme)';window.dispatchEvent(new Event('axesystemtheme'))", completionHandler: nil)
        setNeedsStatusBarAppearanceUpdate()
    }
}

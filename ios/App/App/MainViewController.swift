import UIKit
import Capacitor
import WebKit

// Le contrôleur de la WebView de Capacitor, avec les plugins propres à l'app (ceux qui n'ont pas de paquet npm).
class MainViewController: CAPBridgeViewController {
    private let storageCopy = StorageCopy()

    override open func capacitorDidLoad() {
        // Avant le chargement de la page : js/storageMirror.js y trouve la copie des réglages.
        if let content = webView?.configuration.userContentController { storageCopy.attach(to: content) }
        bridge?.registerPluginInstance(WidgetBridgePlugin())
        bridge?.registerPluginInstance(CompassPlugin())
        bridge?.registerPluginInstance(GeolocationPlugin())
        bridge?.registerPluginInstance(CalendarExportPlugin())
        bridge?.registerPluginInstance(CloudBackupPlugin())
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

// La copie des réglages (localStorage) dans un fichier de l'application : les mises à jour de l'App Store le conservent, et la sauvegarde de l'iPhone l'emporte.
// Elle ne quitte pas l'appareil par ailleurs. Les règles (quand la remettre, quand la vider) sont dans js/storageMirror.js.
private final class StorageCopy: NSObject, WKScriptMessageHandler {
    private let queue = DispatchQueue(label: "com.torahaxe.app.storage-copy")
    private let file = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        .appendingPathComponent("storage-copy.json")

    func attach(to content: WKUserContentController) {
        if let data = try? Data(contentsOf: file),
           (try? JSONSerialization.jsonObject(with: data)) is [String: String],
           let json = String(data: data, encoding: .utf8) {
            content.addUserScript(WKUserScript(source: "window.__axeStorageCopy = \(json);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        content.add(self, name: "axeStorage")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let entries = message.body as? [String: String] else { return }
        let file = self.file
        queue.async {
            guard let data = try? JSONSerialization.data(withJSONObject: entries) else { return }
            try? FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try? data.write(to: file, options: .atomic)
        }
    }
}

import UIKit
import Capacitor
import WebKit

// Le contrôleur de la WebView de Capacitor, avec les plugins propres à l'app (ceux qui n'ont pas de paquet npm).
class MainViewController: CAPBridgeViewController {
    private let storageCopy = StorageCopy()

    override open func capacitorDidLoad() {
        // Avant le chargement de la page : js/storageMirror.js y trouve la copie des réglages.
        if let content = webView?.configuration.userContentController, let origin = bridge?.config.localURL {
            storageCopy.attach(to: content, origin: origin)
        }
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
    private var appOrigin: URL?
    private var readFailed = false

    // La WebView autorise aussi des pages distantes : seule la page embarquée reçoit les réglages.
    private func inject(_ script: String, into content: WKUserContentController) {
        guard let origin = appOrigin else { return }
        let source = """
        if (location.protocol === '\(origin.scheme ?? ""):' && location.host === '\(origin.host ?? "")') {
            \(script)
        }
        """
        content.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    func attach(to content: WKUserContentController, origin: URL) {
        appOrigin = origin
        do {
            let data = try Data(contentsOf: file)
            if (try? JSONSerialization.jsonObject(with: data)) is [String: String],
               let json = String(data: data, encoding: .utf8) {
                inject("window.__axeStorageCopy = \(json);", into: content)
            }
        } catch let error as CocoaError where error.code == .fileReadNoSuchFile {
            // Première installation ou mise à jour depuis une version sans copie.
        } catch {
            // Un fichier temporairement inaccessible ne doit pas être remplacé par les valeurs par défaut.
            readFailed = true
            inject("window.__axeStorageReadFailed = true;", into: content)
        }
        content.add(self, name: "axeStorage")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        let origin = message.frameInfo.securityOrigin
        guard message.frameInfo.isMainFrame, let appOrigin,
              origin.protocol == appOrigin.scheme, origin.host == appOrigin.host, origin.port == (appOrigin.port ?? 0),
              let body = message.body as? [String: Any], let entries = body["entries"] as? [String: String] else { return }
        if body["reset"] as? Bool == true {
            // Au rechargement, annuler l'injection du début de séance même si les deux stockages
            // WebKit sont indisponibles. Le fichier ne contient alors que la date d'effacement.
            guard let data = try? JSONSerialization.data(withJSONObject: entries),
                  let json = String(data: data, encoding: .utf8) else { return }
            inject("window.__axeStorageReadFailed = false; window.__axeStorageCopy = \(json);", into: userContentController)
            readFailed = false
        }
        guard !readFailed else { return }
        let file = self.file
        queue.async {
            guard let data = try? JSONSerialization.data(withJSONObject: entries) else { return }
            try? FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try? data.write(to: file, options: .atomic)
        }
    }
}

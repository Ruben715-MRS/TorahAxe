import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        // Après un redémarrage, attendre le déverrouillage avant de lire les réglages et de
        // reprogrammer les rappels. Seul ce délégué crée la WebView (pas de storyboard Main).
        if !UIApplication.shared.isProtectedDataAvailable {
            window?.rootViewController = UIViewController()
            NotificationCenter.default.addObserver(self, selector: #selector(startWhenUnlocked),
                name: UIApplication.protectedDataDidBecomeAvailableNotification, object: nil)
        }
        startWhenUnlocked()
        window?.makeKeyAndVisible()

        // Lancement à froid par un widget : l'écran demandé attend que la page le reprenne (WidgetBridgePlugin.takeRoute).
        for context in connectionOptions.urlContexts { WidgetBridgePlugin.receive(context.url, webView: nil) }
        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        // Un widget touché alors que l'app tourne déjà : la page est prévenue tout de suite.
        let webView = (window?.rootViewController as? CAPBridgeViewController)?.bridge?.webView
        for context in URLContexts { WidgetBridgePlugin.receive(context.url, webView: webView) }
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    @objc private func startWhenUnlocked() {
        guard UIApplication.shared.isProtectedDataAvailable, let window,
              !(window.rootViewController is MainViewController) else { return }
        NotificationCenter.default.removeObserver(self, name: UIApplication.protectedDataDidBecomeAvailableNotification, object: nil)
        window.rootViewController = MainViewController()
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        startWhenUnlocked()
        Task { @MainActor in await PrayerActivityCoordinator.shared.refresh() }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

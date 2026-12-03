import Foundation
import Capacitor
import CoreLocation

// Le cap de l'iPhone pour la boussole du Kotel (js/app/kotel.js), lu directement sur le magnétomètre par Core Location.
// Pourquoi un plugin : dans la WebView, iOS n'envoie les événements « deviceorientation » qu'après DeviceOrientationEvent.requestPermission(),
// qui exige un toucher de l'utilisateur et qui est oublié à chaque lancement de l'app. D'où le bouton « Activer la boussole » à chaque ouverture.
// Core Location, lui, donne le cap sans aucune autorisation (ni « Mouvement et orientation », ni position) et dès l'ouverture de l'écran.
// Le cap envoyé est le cap MAGNÉTIQUE : la page applique elle-même la déclinaison (js/geomagCore.js), comme pour webkitCompassHeading.
//  - start : démarre le capteur ; résout { available: false } si l'appareil n'a pas de boussole ;
//  - stop : l'arrête (au retour de l'écran) ;
//  - événement « heading » : { magneticHeading, accuracy } (accuracy < 0 : mesure invalide).
@objc(CompassPlugin)
public class CompassPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "CompassPlugin"
    public let jsName = "Compass"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]

    private var manager: CLLocationManager?

    @objc func start(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard CLLocationManager.headingAvailable() else {
                call.resolve(["available": false])
                return
            }
            if self.manager == nil {
                let manager = CLLocationManager()
                manager.delegate = self
                manager.headingFilter = 1
                manager.headingOrientation = .portrait      // la page ajoute elle-même l'angle de l'écran
                self.manager = manager
            }
            self.manager?.startUpdatingHeading()
            // Le dernier cap connu, s'il y en a un : l'aiguille se place sans attendre la première mesure.
            if let last = self.manager?.heading { self.send(last) }
            call.resolve(["available": true])
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.manager?.stopUpdatingHeading()
            call.resolve()
        }
    }

    public func locationManager(_ manager: CLLocationManager, didUpdateHeading newHeading: CLHeading) {
        send(newHeading)
    }

    // Pas de fenêtre de calibration du système par-dessus l'écran : la page invite elle-même à dessiner un 8 si la mesure manque.
    public func locationManagerShouldDisplayHeadingCalibration(_ manager: CLLocationManager) -> Bool {
        return false
    }

    private func send(_ heading: CLHeading) {
        notifyListeners("heading", data: [
            "magneticHeading": heading.magneticHeading,
            "accuracy": heading.headingAccuracy
        ])
    }
}

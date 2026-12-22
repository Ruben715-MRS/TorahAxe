import Foundation
import Capacitor

// La sauvegarde de l'application dans le magasin clé-valeur d'iCloud (js/app/cloud-backup.js) : une seule valeur, au plus 1 Mo, dans le compte iCloud de la personne. Aucun serveur, aucun compte dans l'app.
//  - read : { available (un compte iCloud est connecté), value (absent s'il n'y a pas de sauvegarde) } ;
//  - write { value } ; remove.
@objc(CloudBackupPlugin)
public class CloudBackupPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CloudBackupPlugin"
    public let jsName = "CloudBackup"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remove", returnType: CAPPluginReturnPromise)
    ]

    private let key = "torahaxe.backup"
    private var store: NSUbiquitousKeyValueStore { NSUbiquitousKeyValueStore.default }

    @objc func read(_ call: CAPPluginCall) {
        store.synchronize()
        var result: [String: Any] = ["available": FileManager.default.ubiquityIdentityToken != nil]
        if let value = store.string(forKey: key) { result["value"] = value }
        call.resolve(result)
    }

    @objc func write(_ call: CAPPluginCall) {
        guard let value = call.getString("value") else {
            call.reject("value manquant")
            return
        }
        store.set(value, forKey: key)
        store.synchronize()
        call.resolve()
    }

    @objc func remove(_ call: CAPPluginCall) {
        store.removeObject(forKey: key)
        store.synchronize()
        call.resolve()
    }
}

import Foundation
import Capacitor

@objc(TercihAtlasShareInboxPlugin)
public final class TercihAtlasShareInboxPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TercihAtlasShareInboxPlugin"
    public let jsName = "TercihAtlasShareInbox"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name:"available", returnType:CAPPluginReturnPromise),
        CAPPluginMethod(name:"list", returnType:CAPPluginReturnPromise),
        CAPPluginMethod(name:"read", returnType:CAPPluginReturnPromise),
        CAPPluginMethod(name:"remove", returnType:CAPPluginReturnPromise)
    ]
    @objc public func available(_ call: CAPPluginCall) {
        call.resolve(["available":FileManager.default.containerURL(forSecurityApplicationGroupIdentifier:SharedPhotoInbox.group) != nil])
    }
    @objc public func list(_ call: CAPPluginCall) {
        perform(call) { ["ids":try SharedPhotoInbox.list()] }
    }
    @objc public func read(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { call.reject("Geçersiz görsel."); return }
        perform(call) { ["dataURL":"data:image/jpeg;base64," + (try SharedPhotoInbox.read(id)).base64EncodedString()] }
    }
    @objc public func remove(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { call.reject("Geçersiz görsel."); return }
        perform(call) { try SharedPhotoInbox.remove(id); return ["removed":true] }
    }
    private func perform(_ call:CAPPluginCall,_ operation:@escaping () throws -> [String:Any]) {
        DispatchQueue.global(qos:.userInitiated).async {
            do { let result = try operation(); DispatchQueue.main.async { call.resolve(result) } }
            catch { DispatchQueue.main.async { call.reject(error.localizedDescription) } }
        }
    }
}

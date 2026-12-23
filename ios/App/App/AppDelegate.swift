import UIKit
import Capacitor
import StoreKit

// MARK: - Native StoreKit 2 Plugin (TercihAtlas Pro — Guideline 3.1.1 & 3.1.2 Ready)

@objc(TercihAtlasStorePlugin)
public class TercihAtlasStorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TercihAtlasStorePlugin"
    public let jsName = "TercihAtlasStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getEntitlement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setAppearance", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestReview", returnType: CAPPluginReturnPromise)
    ]

    private static let defaultProductIds: [String] = [
        "com.tercihatlas.pro.season2027",
        "com.tercihatlas.pro.monthly"
    ]

    private var updatesTask: Task<Void, Never>?

    public override func load() {
        super.load()
        updatesTask = Task.detached(priority: .background) { [weak self] in
            for await verification in Transaction.updates {
                if case .verified(let transaction) = verification {
                    await transaction.finish()
                    let status = await self?.computeEntitlementPayload() ?? ["isPro": false]
                    self?.notifyListeners("entitlementUpdated", data: status)
                }
            }
        }
    }

    deinit {
        updatesTask?.cancel()
    }

    @objc func getProducts(_ call: CAPPluginCall) {
        let requested = (call.getArray("productIds", String.self) ?? Self.defaultProductIds)
        Task {
            do {
                let products = try await Product.products(for: requested)
                let sorted = products.sorted { $0.price < $1.price }
                let items: [[String: Any]] = sorted.map { p in
                    [
                        "id": p.id,
                        "displayName": p.displayName,
                        "description": p.description,
                        "displayPrice": p.displayPrice,
                        "price": NSDecimalNumber(decimal: p.price).doubleValue,
                        "type": String(describing: p.type)
                    ]
                }
                #if DEBUG
                let isDebugBuild = true
                #else
                let isDebugBuild = false
                #endif
                call.resolve([
                    "products": items,
                    "storeKitReady": true,
                    "isDebugBuild": isDebugBuild
                ])
            } catch {
                #if DEBUG
                let isDebugBuild = true
                #else
                let isDebugBuild = false
                #endif
                call.resolve([
                    "products": [],
                    "storeKitReady": false,
                    "isDebugBuild": isDebugBuild,
                    "error": error.localizedDescription
                ])
            }
        }
    }

    @objc func getEntitlement(_ call: CAPPluginCall) {
        Task {
            let payload = await computeEntitlementPayload()
            call.resolve(payload)
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId"), !productId.isEmpty else {
            call.reject("productId gerekli.")
            return
        }
        Task {
            do {
                let products = try await Product.products(for: [productId])
                guard let product = products.first else {
                    call.resolve([
                        "status": "unavailable",
                        "message": "Ürün App Store Connect üzerinde henüz aktif değil."
                    ])
                    return
                }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    switch verification {
                    case .verified(let transaction):
                        await transaction.finish()
                        let ent = await computeEntitlementPayload()
                        call.resolve([
                            "status": "purchased",
                            "productId": transaction.productID,
                            "entitlement": ent
                        ])
                    case .unverified(_, let err):
                        call.resolve([
                            "status": "unverified",
                            "message": err.localizedDescription
                        ])
                    }
                case .userCancelled:
                    call.resolve(["status": "cancelled"])
                case .pending:
                    call.resolve(["status": "pending"])
                @unknown default:
                    call.resolve(["status": "unknown"])
                }
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            do {
                try await AppStore.sync()
                let ent = await computeEntitlementPayload()
                call.resolve([
                    "status": "restored",
                    "entitlement": ent
                ])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func setAppearance(_ call: CAPPluginCall) {
        let isDark = call.getBool("dark") ?? false
        UserDefaults.standard.set(isDark, forKey: "ta_native_dark_mode")
        DispatchQueue.main.async { [weak self] in
            let bg = isDark
                ? UIColor.black
                : UIColor(red: 242.0 / 255.0, green: 242.0 / 255.0, blue: 247.0 / 255.0, alpha: 1.0)
            let style: UIUserInterfaceStyle = isDark ? .dark : .light
            if let win = self?.bridge?.viewController?.view.window {
                win.overrideUserInterfaceStyle = style
                win.backgroundColor = bg
            }
            if let wv = self?.bridge?.webView {
                wv.overrideUserInterfaceStyle = style
                wv.backgroundColor = bg
                wv.scrollView.backgroundColor = bg
            }
            call.resolve(["dark": isDark])
        }
    }

    @objc func requestReview(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            if let scene = self?.bridge?.viewController?.view.window?.windowScene {
                if #available(iOS 16.0, *) {
                    AppStore.requestReview(in: scene)
                } else {
                    SKStoreReviewController.requestReview(in: scene)
                }
                call.resolve(["requested": true])
            } else {
                call.resolve(["requested": false])
            }
        }
    }

    private func computeEntitlementPayload() async -> [String: Any] {
        var activeIds: [String] = []
        var latestExpiration: String = ""
        let iso = ISO8601DateFormatter()

        for await result in Transaction.currentEntitlements {
            if case .verified(let tx) = result {
                if tx.revocationDate == nil && Self.defaultProductIds.contains(tx.productID) {
                    activeIds.append(tx.productID)
                    if let exp = tx.expirationDate {
                        latestExpiration = iso.string(from: exp)
                    }
                }
            }
        }

        return [
            "isPro": !activeIds.isEmpty,
            "activeProductIds": activeIds,
            "expiresAt": latestExpiration
        ]
    }
}

class TercihAtlasBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        bridge?.registerPluginInstance(TercihAtlasStorePlugin())
    }
}

// MARK: - AppDelegate & SceneDelegate

@main
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        return true
    }

    // MARK: - UISceneSession Lifecycle (Required on iOS 27+ SDK)

    func application(_ application: UIApplication, configurationForConnecting connectingSceneSession: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        return UISceneConfiguration(name: "Default Configuration", sessionRole: connectingSceneSession.role)
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {

    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        if window == nil {
            let win = UIWindow(windowScene: windowScene)
            win.rootViewController = TercihAtlasBridgeViewController()
            window = win
        } else if !(window?.rootViewController is TercihAtlasBridgeViewController) {
            window?.rootViewController = TercihAtlasBridgeViewController()
        }
        let savedDark = UserDefaults.standard.bool(forKey: "ta_native_dark_mode")
        window?.overrideUserInterfaceStyle = savedDark ? .dark : .light
        window?.backgroundColor = savedDark
            ? UIColor.black
            : UIColor(red: 242.0 / 255.0, green: 242.0 / 255.0, blue: 247.0 / 255.0, alpha: 1.0)
        window?.makeKeyAndVisible()

        if let launchUrl = connectionOptions.urlContexts.first?.url {
            forwardWidgetDeepLink(launchUrl, delaySeconds: 0.75)
        }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        guard let url = URLContexts.first?.url else { return }
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: url, options: [:])
        forwardWidgetDeepLink(url, delaySeconds: 0.05)
    }

    private func forwardWidgetDeepLink(_ url: URL, delaySeconds: TimeInterval) {
        guard url.scheme?.lowercased() == "tercihatlas" else { return }
        let escaped = url.absoluteString
            .replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "'", with: "\\'")
        let js = "window.__taPendingDeepLink='\(escaped)';if(typeof window.__taHandleDeepLink==='function'){window.__taHandleDeepLink('\(escaped)');}"
        DispatchQueue.main.asyncAfter(deadline: .now() + delaySeconds) { [weak self] in
            if let vc = self?.window?.rootViewController as? CAPBridgeViewController {
                vc.webView?.evaluateJavaScript(js, completionHandler: nil)
            }
        }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: userActivity, restorationHandler: { _ in })
    }
}

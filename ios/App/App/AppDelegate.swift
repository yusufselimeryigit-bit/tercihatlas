import UIKit
import WebKit
import Capacitor
import StoreKit
import Security
import WidgetKit
import VisionKit
import Vision
import ImageIO
import AVFoundation
import CoreSpotlight
import UniformTypeIdentifiers
import CryptoKit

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
        CAPPluginMethod(name: "requestReview", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setMistakeReviewWidget", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sharePdf", returnType: CAPPluginReturnPromise)
    ]

    // Dedicated, on-device keychain item shared only with the WidgetKit target.
    // Nothing from the student's photographs, notes or account ID enters this record.
    @objc func setMistakeReviewWidget(_ call: CAPPluginCall) {
        guard let group = Bundle.main.object(forInfoDictionaryKey: "MistakeWidgetKeychainGroup") as? String,
              !group.isEmpty, !group.contains("$(") else {
            call.reject("Widget veri alanı yapılandırılmadı.")
            return
        }
        let input = call.getArray("dueTimes", NSNumber.self) ?? []
        let dueTimes = input.map { $0.doubleValue }.filter { $0.isFinite && $0 >= 0 }.sorted()
        guard let data = try? JSONEncoder().encode(dueTimes) else {
            call.reject("Widget verisi hazırlanamadı.")
            return
        }
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: "com.tercihatlas.mistakes.widget",
            kSecAttrAccount as String: "review-schedule",
            kSecAttrAccessGroup as String: group,
            kSecAttrSynchronizable as String: false
        ]
        var existing: CFTypeRef?
        var read = query
        read[kSecReturnData as String] = true
        read[kSecMatchLimit as String] = kSecMatchLimitOne
        if SecItemCopyMatching(read as CFDictionary, &existing) == errSecSuccess,
           let prior = existing as? Data, prior == data {
            call.resolve(["updated": false])
            return
        }
        var status = SecItemUpdate(query as CFDictionary, [kSecValueData as String: data] as CFDictionary)
        if status == errSecItemNotFound {
            var item = query
            item[kSecValueData as String] = data
            item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
            status = SecItemAdd(item as CFDictionary, nil)
        }
        guard status == errSecSuccess else {
            call.reject("Widget kaydı yapılamadı (\(status)).")
            return
        }
        WidgetCenter.shared.reloadTimelines(ofKind: "TercihAtlasMistakeReviewWidget")
        call.resolve(["updated": true])
    }

    @objc func sharePdf(_ call: CAPPluginCall) {
        guard let raw = call.getString("data"), raw.count < 80_000_000,
              let data = Data(base64Encoded: raw), data.starts(with: Data("%PDF-".utf8)) else {
            call.reject("PDF dosyası okunamadı veya çok büyük."); return
        }
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("tercihatlas-pdf-" + UUID().uuidString, isDirectory: true)
        let url = dir.appendingPathComponent("TercihAtlas-Hata-Defteri.pdf")
        do {
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            try data.write(to: url, options: [.atomic, .completeFileProtection])
        } catch {
            try? FileManager.default.removeItem(at: dir)
            call.reject("PDF geçici dosyası hazırlanamadı."); return
        }
        DispatchQueue.main.async { [weak self] in
            guard let presenter = self?.bridge?.viewController, presenter.presentedViewController == nil else {
                try? FileManager.default.removeItem(at: dir)
                call.reject("Paylaşım ekranı şu anda açılamıyor."); return
            }
            let activity = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            if let popover = activity.popoverPresentationController {
                popover.sourceView = presenter.view
                popover.sourceRect = CGRect(x: presenter.view.bounds.midX, y: presenter.view.bounds.midY, width: 1, height: 1)
                popover.permittedArrowDirections = []
            }
            activity.completionWithItemsHandler = { _, completed, _, error in
                try? FileManager.default.removeItem(at: dir)
                if let error = error { call.reject(error.localizedDescription) }
                else { call.resolve(["cancelled": !completed]) }
            }
            presenter.present(activity, animated: true)
        }
    }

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

// MARK: - Local VisionKit Question Scanner
// VisionKit detects page edges and returns perspective-corrected scans on device.
// This plugin never writes a file or sends a scan to a network service.
@objc(TercihAtlasQuestionScannerPlugin)
public class TercihAtlasQuestionScannerPlugin: CAPPlugin, CAPBridgedPlugin, VNDocumentCameraViewControllerDelegate {
    public let identifier = "TercihAtlasQuestionScannerPlugin"
    public let jsName = "TercihAtlasQuestionScanner"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "scan", returnType: CAPPluginReturnPromise)
    ]

    private var pendingScan: CAPPluginCall?

    @objc func scan(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else {
                call.reject("Tarayıcı açılamadı.", "UNAVAILABLE")
                return
            }
            guard self.pendingScan == nil else {
                call.reject("Tarayıcı zaten açık.", "BUSY")
                return
            }
            guard VNDocumentCameraViewController.isSupported else {
                call.reject("Bu cihaz belge taramayı desteklemiyor. Fotoğraf seçebilirsin.", "UNSUPPORTED")
                return
            }
            switch AVCaptureDevice.authorizationStatus(for: .video) {
            case .authorized:
                self.presentScanner(call)
            case .notDetermined:
                AVCaptureDevice.requestAccess(for: .video) { [weak self] granted in
                    DispatchQueue.main.async {
                        guard let self = self else {
                            call.reject("Tarayıcı açılamadı.", "UNAVAILABLE")
                            return
                        }
                        guard granted else {
                            call.reject("Kamera izni verilmedi. Ayarlar’dan izin verebilir veya galeriden fotoğraf seçebilirsin.", "CAMERA_DENIED")
                            return
                        }
                        self.presentScanner(call)
                    }
                }
            case .denied, .restricted:
                call.reject("Kamera izni kapalı. Ayarlar’dan izin verebilir veya galeriden fotoğraf seçebilirsin.", "CAMERA_DENIED")
            @unknown default:
                call.reject("Kamera izni kontrol edilemedi.", "CAMERA_DENIED")
            }
        }
    }

    private func presentScanner(_ call: CAPPluginCall) {
        guard pendingScan == nil else {
            call.reject("Tarayıcı zaten açık.", "BUSY")
            return
        }
        guard let presenter = bridge?.viewController, presenter.viewIfLoaded?.window != nil, presenter.presentedViewController == nil else {
            call.reject("Tarayıcı açılamadı. Lütfen tekrar dene.", "UNAVAILABLE")
            return
        }
        let scanner = VNDocumentCameraViewController()
        scanner.delegate = self
        scanner.modalPresentationStyle = .fullScreen
        pendingScan = call
        presenter.present(scanner, animated: true)
    }

    public func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
        let call = pendingScan
        pendingScan = nil
        controller.dismiss(animated: true) { call?.resolve(["cancelled": true]) }
    }

    public func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
        let call = pendingScan
        pendingScan = nil
        controller.dismiss(animated: true) {
            call?.reject("Soru taranamadı. Kamerayı tekrar dene.", "SCAN_FAILED", error)
        }
    }

    public func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
        let call = pendingScan
        pendingScan = nil
        guard scan.pageCount > 0 else {
            controller.dismiss(animated: true) { call?.resolve(["cancelled": true]) }
            return
        }
        // The notebook stores one photo per question. Keep the first scanned page
        // and tell the web UI the total number so it can explain multi-page scans.
        let page = scan.imageOfPage(at: 0)
        let count = scan.pageCount
        controller.dismiss(animated: true) {
            guard let data = Self.compressedJPEG(page) else {
                call?.reject("Taranan görsel okunamadı.", "IMAGE_FAILED")
                return
            }
            call?.resolve([
                "cancelled": false,
                "dataUrl": "data:image/jpeg;base64," + data.base64EncodedString(),
                "pageCount": count
            ])
        }
    }

    private static func compressedJPEG(_ image: UIImage) -> Data? {
        let maxEdge = CGFloat(1600)
        let longestEdge = max(image.size.width, image.size.height)
        guard longestEdge.isFinite, longestEdge > 0 else { return nil }
        let ratio = min(1, maxEdge / longestEdge)
        let size = CGSize(width: max(1, (image.size.width * ratio).rounded()), height: max(1, (image.size.height * ratio).rounded()))
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        format.opaque = true
        let rendered = UIGraphicsImageRenderer(size: size, format: format).image { _ in
            UIColor.white.setFill()
            UIRectFill(CGRect(origin: .zero, size: size))
            image.draw(in: CGRect(origin: .zero, size: size))
        }
        return rendered.jpegData(compressionQuality: 0.82)
    }
}

// MARK: - Local Photo Text Recognition (Apple Vision)
@objc(TercihAtlasQuestionOCRPlugin)
public class TercihAtlasQuestionOCRPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TercihAtlasQuestionOCRPlugin"
    public let jsName = "TercihAtlasQuestionOCR"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "recognizeText", returnType: CAPPluginReturnPromise)
    ]
    private let workQueue = DispatchQueue(label: "tercihatlas.questionOCR", qos: .userInitiated)

    @objc func recognizeText(_ call: CAPPluginCall) {
        guard let raw = call.getString("dataUrl"), raw.count <= 10_000_000,
              let comma = raw.firstIndex(of: ","),
              ["data:image/jpeg;base64", "data:image/png;base64", "data:image/webp;base64"].contains(String(raw[..<comma]).lowercased()),
              let bytes = Data(base64Encoded: String(raw[raw.index(after: comma)...])), !bytes.isEmpty else {
            call.reject("Soru görseli okunamadı.")
            return
        }
        workQueue.async {
            do {
                // Decode bounded image on this device; no network or external service.
                guard let source = CGImageSourceCreateWithData(bytes as CFData, nil),
                      let image = CGImageSourceCreateThumbnailAtIndex(source, 0, [
                        kCGImageSourceCreateThumbnailFromImageAlways: true,
                        kCGImageSourceCreateThumbnailWithTransform: true,
                        kCGImageSourceThumbnailMaxPixelSize: 2200
                      ] as CFDictionary) else {
                    DispatchQueue.main.async { call.reject("Soru görseli açılamadı.") }
                    return
                }
                let request = VNRecognizeTextRequest()
                request.recognitionLevel = .accurate
                request.usesLanguageCorrection = true
                if let languages = try? request.supportedRecognitionLanguages() {
                    let preferred = ["tr-TR", "en-US"].filter { languages.contains($0) }
                    if !preferred.isEmpty { request.recognitionLanguages = preferred }
                }
                if #available(iOS 16.0, *) { request.automaticallyDetectsLanguage = true }
                try VNImageRequestHandler(cgImage: image, orientation: .up).perform([request])
                let joined = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: "\n")
                let text = String(joined.prefix(30_000))
                DispatchQueue.main.async { call.resolve(["text": text]) }
            } catch {
                DispatchQueue.main.async { call.reject("Metin okuma tamamlanamadı.") }
            }
        }
    }
}

class TercihAtlasBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        // Mac-on-iPad apps use the desktop window, not phone-sized visual density.
        // Explicit native check keeps real iPad/iPhone layouts untouched.
        if #available(iOS 14.0, *), ProcessInfo.processInfo.isiOSAppOnMac {
            // Keep the WKWebView layout and visual viewports at the same scale.
            // Font/card sizing is handled exclusively by responsive Mac CSS.
            webView?.pageZoom = 1.0
            let markMac = """
            (function () {
                function apply() {
                    if (!document.documentElement) { return false; }
                    document.documentElement.classList.add('ta-mac-device');
                    return true;
                }
                if (!apply()) {
                    const observer = new MutationObserver(function () {
                        if (apply()) observer.disconnect();
                    });
                    observer.observe(document, {childList: true, subtree: true});
                }
            })();
            """
            webView?.configuration.userContentController.addUserScript(
                WKUserScript(source: markMac, injectionTime: .atDocumentStart, forMainFrameOnly: true)
            )
        }
        bridge?.registerPluginInstance(TercihAtlasStorePlugin())
        bridge?.registerPluginInstance(TercihAtlasQuestionScannerPlugin())
        bridge?.registerPluginInstance(TercihAtlasQuestionOCRPlugin())
        bridge?.registerPluginInstance(TercihAtlasShareInboxPlugin())
        bridge?.registerPluginInstance(TercihAtlasCatalogSpotlightPlugin())
        if #available(iOS 16.2, *) { bridge?.registerPluginInstance(StudyTimerActivityPlugin()) }
    }

    #if DEBUG
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if #available(iOS 14.0, *), ProcessInfo.processInfo.isiOSAppOnMac {
            // Debug-only: geometry, never preference text, student data or account info.
            for delay in [1.0, 4.0] {
                DispatchQueue.main.asyncAfter(deadline: .now() + delay) { [weak self] in
                    guard let webView = self?.webView else { return }
                    let js = """
                    JSON.stringify((() => {
                      const d=document.documentElement, m=document.querySelector('#mainRoot');
                      const r=m?.getBoundingClientRect();
                      const cards=[...document.querySelectorAll('.classic-preference-card')];
                      const right=cards.length?Math.max(...cards.map(c=>c.getBoundingClientRect().right)):null;
                      return {mac:d.classList.contains('ta-mac-device'),inner:innerWidth,client:d.clientWidth,
                        visual:window.visualViewport?.width,scroll:d.scrollWidth,
                        mainLeft:r?.left,mainRight:r?.right,cardRight:right,cardCount:cards.length};
                    })())
                    """
                    webView.evaluateJavaScript(js) { result,_ in
                        if let result = result as? String {
                            NSLog("TA_MAC_LAYOUT bounds=%.1f zoom=%.2f %@", webView.bounds.width, webView.pageZoom, result)
                        }
                    }
                }
            }
        }
    }
    #endif
}

// MARK: - Device-only Spotlight catalog
// Pure bundled catalog projection: never reads WebView/user state, scores,
// notes, photos, preferences, account IDs or any remote resource.
struct SpotlightCatalogEntry {
    let code: String
    let university: String
    let department: String
    let city: String
    let scoreType: String
    let language: String

    static func validCode(_ code: String) -> Bool {
        code.utf8.count == 9 && code.utf8.allSatisfy { $0 >= 48 && $0 <= 57 }
    }

    static func decode(index: Data, rich: Data, tyt: Data) throws -> [SpotlightCatalogEntry] {
        func object(_ data: Data) throws -> [String: Any] {
            guard let raw = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
                throw CocoaError(.fileReadCorruptFile)
            }
            return raw
        }
        func string(_ value: Any?) -> String {
            (value as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        }
        func at(_ array: [Any], _ offset: Int) -> Any? {
            array.indices.contains(offset) ? array[offset] : nil
        }
        func lookup(_ raw: [String: Any], _ key: String, _ index: Any?) -> Any? {
            guard let i = index as? Int, let values = raw[key] as? [Any] else { return nil }
            return at(values, i)
        }
        let main = try object(index), enriched = try object(rich), associates = try object(tyt)
        guard let mainRows = main["rows"] as? [[Any]],
              let richRows = enriched["programs"] as? [[String: Any]],
              let associateRows = associates["rows"] as? [[Any]],
              !mainRows.isEmpty, !associateRows.isEmpty else { throw CocoaError(.fileReadCorruptFile) }
        var richByCode = [String: [String: Any]]()
        for row in richRows {
            let code = string(row["code"])
            if validCode(code) { richByCode[code] = row }
        }
        var seen = Set<String>()
        var entries = [SpotlightCatalogEntry]()
        func append(_ code: String, _ uni: String, _ dept: String, _ city: String, _ type: String, _ language: String) {
            guard validCode(code), !uni.isEmpty, !dept.isEmpty, seen.insert(code).inserted else { return }
            entries.append(SpotlightCatalogEntry(code: code, university: uni, department: dept,
                                                  city: city, scoreType: type, language: language))
        }
        func prefer(_ a: Any?, _ b: Any?) -> String {
            let primary = string(a)
            return primary.isEmpty ? string(b) : primary
        }
        for row in mainRows {
            let code = string(at(row, 0))
            let r = richByCode[code]
            let uni = lookup(main, "unis", at(row, 1)) as? [Any] ?? []
            append(code, prefer(r?["university"], at(uni, 1)), prefer(r?["department"], at(row, 2)),
                   prefer(r?["city"], lookup(main, "cities", at(row, 4))),
                   prefer(lookup(main, "scoreTypes", at(row, 5)), r?["scoreType"]),
                   prefer(r?["language"], lookup(main, "langs", at(row, 6))))
        }
        for code in richByCode.keys.sorted() {
            guard let row = richByCode[code] else { continue }
            append(code, string(row["university"]), string(row["department"]),
                   string(row["city"]), string(row["scoreType"]), string(row["language"]))
        }
        for row in associateRows {
            let uni = lookup(associates, "unis", at(row, 1)) as? [Any] ?? []
            append(string(at(row, 0)), string(at(uni, 1)), string(at(row, 2)),
                   string(lookup(associates, "cities", at(row, 4))), "TYT",
                   string(lookup(associates, "langs", at(row, 5))))
        }
        return entries
    }
}

final class DeviceCatalogSpotlight {
    static let shared = DeviceCatalogSpotlight()
    static let domain = "com.tercihatlas.local.catalog"
    static let prefix = "ta-catalog:"
    private let fingerprintKey = "ta_spotlight_catalog_fingerprint_v1"
    private let progressFingerprintKey = "ta_spotlight_catalog_progress_v2"
    private let progressOffsetKey = "ta_spotlight_catalog_offset_v2"
    private let diagnosticKey = "ta_spotlight_catalog_diagnostic_v2"
    private let queue = DispatchQueue(label: "tercihatlas.catalog.spotlight", qos: .utility)
    private var running = false
    private var lastAttempt = Date.distantPast
    private lazy var index = CSSearchableIndex(name: "TercihAtlasCatalog", protectionClass: .completeUntilFirstUserAuthentication)
    private var verificationQuery: CSSearchQuery?

    private func record(_ state: String, count: Int = 0, total: Int = 0, error: Error? = nil) {
        var diagnostic: [String: Any] = ["state": state, "count": count, "total": total,
                                        "updatedAt": Date().timeIntervalSince1970]
        if let e = error as NSError? { diagnostic["errorDomain"] = e.domain; diagnostic["errorCode"] = e.code }
        UserDefaults.standard.set(diagnostic, forKey: diagnosticKey)
    }

    private func fail(_ state: String, count: Int = 0, total: Int = 0, error: Error? = nil) {
        record(state, count: count, total: total, error: error)
        running = false
    }

    // Native activation starts indexing without waiting for the WebView or auth.
    // Resume journaled batches after interruption rather than clearing the index.
    func beginIfNeeded() {
        queue.async { [self] in
            guard !running, Date().timeIntervalSince(lastAttempt) > 8 else { return }
            lastAttempt = Date()
            guard CSSearchableIndex.isIndexingAvailable() else { record("unavailable"); return }
            running = true
            record("reading")
            do {
                guard let root = Bundle.main.resourceURL else { fail("missingBundle"); return }
                let folder = root.appendingPathComponent("public/data", isDirectory: true)
                let files = ["yokatlas-index.json", "yokatlas-ea3.json", "yokatlas-tyt.json"]
                let data = try files.map { try Data(contentsOf: folder.appendingPathComponent($0), options: .mappedIfSafe) }
                var hash = SHA256()
                hash.update(data: Data("TercihAtlasSpotlightSchema3".utf8))
                for bytes in data { hash.update(data: bytes); hash.update(data: Data([0])) }
                let fingerprint = hash.finalize().map { String(format: "%02x", $0) }.joined()
                var entries = try SpotlightCatalogEntry.decode(index: data[0], rich: data[1], tyt: data[2])
                // Index a representative catalog record first; live verification can
                // query the real code even while the remaining items are processed.
                if let sample = entries.firstIndex(where: { $0.code == "109610022" }) {
                    entries.swapAt(0, sample)
                }
                guard let first = entries.first else { fail("emptyCatalog"); return }
                let defaults = UserDefaults.standard
                if defaults.string(forKey: fingerprintKey) == fingerprint {
                    record("journaled", count: entries.count, total: entries.count)
                    running = false
                    verifyFirst(code: first.code, total: entries.count)
                    return
                }
                if defaults.string(forKey: progressFingerprintKey) == fingerprint {
                    indexBatch(entries, offset: min(entries.count, max(0, defaults.integer(forKey: progressOffsetKey))), fingerprint: fingerprint)
                    return
                }
                record("preparing", total: entries.count)
                index.deleteSearchableItems(withDomainIdentifiers: [Self.domain]) { [weak self] error in
                    guard let self else { return }
                    self.queue.async {
                        if let error { self.fail("deleteError", total: entries.count, error: error); return }
                        defaults.removeObject(forKey: self.fingerprintKey)
                        defaults.set(fingerprint, forKey: self.progressFingerprintKey)
                        defaults.set(0, forKey: self.progressOffsetKey)
                        self.indexBatch(entries, offset: 0, fingerprint: fingerprint)
                    }
                }
            } catch { fail("catalogReadError", error: error) }
        }
    }

    private func verifyFirst(code: String, total: Int) {
        guard #available(iOS 16.0, *), verificationQuery == nil else { return }
        let context = CSUserQueryContext()
        context.fetchAttributes = ["title", "displayName"]
        context.maxResultCount = 20
        if #available(iOS 18.0, *) { context.disableSemanticSearch = true }
        let query = CSUserQuery(userQueryString: code, userQueryContext: context)
        verificationQuery = query
        var matched = false
        query.foundItemsHandler = { items in
            if items.contains(where: { $0.uniqueIdentifier == Self.prefix + code }) { matched = true }
        }
        query.completionHandler = { [weak self, weak query] error in
            guard let self else { return }
            let count = Int(query?.foundItemCount ?? 0)
            let matchedCode = matched
            self.queue.async {
                var diagnostic = UserDefaults.standard.dictionary(forKey: self.diagnosticKey) ?? [:]
                diagnostic["verifiedResults"] = count
                diagnostic["matchedSample"] = matchedCode
                if let e = error as NSError? {
                    diagnostic["queryErrorDomain"] = e.domain
                    diagnostic["queryErrorCode"] = e.code
                }
                UserDefaults.standard.set(diagnostic, forKey: self.diagnosticKey)
                self.verificationQuery = nil
            }
        }
        query.start()
    }

    private func indexBatch(_ entries: [SpotlightCatalogEntry], offset: Int, fingerprint: String) {
        guard offset < entries.count else {
            UserDefaults.standard.set(fingerprint, forKey: fingerprintKey)
            UserDefaults.standard.removeObject(forKey: progressFingerprintKey)
            UserDefaults.standard.removeObject(forKey: progressOffsetKey)
            record("journaled", count: entries.count, total: entries.count)
            running = false
            if let first = entries.first { verifyFirst(code: first.code, total: entries.count) }
            return
        }
        let end = min(offset + 500, entries.count)
        record("indexing", count: offset, total: entries.count)
        let items = entries[offset..<end].map { entry -> CSSearchableItem in
            let attrs = CSSearchableItemAttributeSet(contentType: .text)
            attrs.title = "\(entry.department) · \(entry.university) · \(entry.code)"
            attrs.displayName = attrs.title
            attrs.contentDescription = [entry.city, entry.scoreType, entry.language, "ÖSYM: " + entry.code]
                .filter { !$0.isEmpty }.joined(separator: " · ")
            attrs.alternateNames = [entry.code, "\(entry.university) \(entry.department)"]
            attrs.textContent = [entry.department, entry.university, entry.city, entry.scoreType, entry.language, entry.code].joined(separator: " ")
            attrs.keywords = [entry.department, entry.university, entry.city, entry.scoreType, entry.language, entry.code]
                .filter { !$0.isEmpty }
            let item = CSSearchableItem(uniqueIdentifier: Self.prefix + entry.code, domainIdentifier: Self.domain, attributeSet: attrs)
            item.expirationDate = .distantFuture
            return item
        }
        index.indexSearchableItems(items) { [weak self] error in
            guard let self else { return }
            self.queue.async {
                if let error { self.fail("indexError", count: offset, total: entries.count, error: error); return }
                UserDefaults.standard.set(end, forKey: self.progressOffsetKey)
                self.indexBatch(entries, offset: end, fingerprint: fingerprint)
            }
        }
    }
}

// The native activity may arrive before the Capacitor bridge, so retain only
// the selected public program code in memory until JS explicitly consumes it.
private enum SpotlightSelection {
    static var pendingCode: String?
    static weak var plugin: TercihAtlasCatalogSpotlightPlugin?

    static func accept(_ activity: NSUserActivity) -> Bool {
        guard activity.activityType == CSSearchableItemActionType,
              let identifier = activity.userInfo?[CSSearchableItemActivityIdentifier] as? String,
              identifier.hasPrefix(DeviceCatalogSpotlight.prefix) else { return false }
        let code = String(identifier.dropFirst(DeviceCatalogSpotlight.prefix.count))
        guard SpotlightCatalogEntry.validCode(code) else { return false }
        DispatchQueue.main.async {
            pendingCode = code
            plugin?.notifyListeners("selectionChanged", data: [:])
        }
        return true
    }
}

@objc(TercihAtlasCatalogSpotlightPlugin)
public class TercihAtlasCatalogSpotlightPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TercihAtlasCatalogSpotlightPlugin"
    public let jsName = "TercihAtlasCatalogSpotlight"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "startIndexing", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "takePendingProgram", returnType: CAPPluginReturnPromise)
    ]
    @objc func startIndexing(_ call: CAPPluginCall) {
        DeviceCatalogSpotlight.shared.beginIfNeeded()
        call.resolve()
    }
    @objc func takePendingProgram(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            SpotlightSelection.plugin = self
            let code = SpotlightSelection.pendingCode
            SpotlightSelection.pendingCode = nil
            call.resolve(code.map { ["code": $0] } ?? [:])
        }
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
        if SpotlightSelection.accept(userActivity) { return true }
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

        for activity in connectionOptions.userActivities {
            if SpotlightSelection.accept(activity) { break }
        }
        if let launchUrl = connectionOptions.urlContexts.first?.url {
            forwardWidgetDeepLink(launchUrl, delaySeconds: 0.75)
        }
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        DeviceCatalogSpotlight.shared.beginIfNeeded()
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
        if SpotlightSelection.accept(userActivity) { return }
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: userActivity, restorationHandler: { _ in })
    }
}

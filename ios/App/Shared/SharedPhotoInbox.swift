import Foundation
import ImageIO
import UniformTypeIdentifiers

enum SharedPhotoError: LocalizedError {
    case unavailable, invalid, tooLarge, full, missing
    var errorDescription: String? {
        switch self {
        case .unavailable: return "Paylaşım alanı kullanılamıyor."
        case .invalid: return "Geçerli bir soru fotoğrafı bulunamadı."
        case .tooLarge: return "Fotoğraf aktarılamayacak kadar büyük."
        case .full: return "Paylaşılan görseller dolu. Önce TercihAtlas'tan bazılarını kaldır."
        case .missing: return "Görsel artık paylaşım kutusunda değil."
        }
    }
}

/// This group contains only user-shared image drafts, never account identifiers,
/// Firebase tokens, or notebook metadata. JPEG re-encoding strips EXIF metadata.
enum SharedPhotoInbox {
    static let group = "group.com.tercihatlas.app.share"
    static let limit = 12
    static let byteLimit = 3 * 1024 * 1024
    static func directory(create: Bool = true) throws -> URL {
        guard let groupURL = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) else { throw SharedPhotoError.unavailable }
        let dir = groupURL.appendingPathComponent("QuestionImageInbox", isDirectory: true)
        if create {
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true, attributes: [.protectionKey: FileProtectionType.complete])
        }
        return dir
    }
    static func list() throws -> [String] {
        let dir = try directory()
        return try FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil, options: [.skipsHiddenFiles])
            .compactMap { file in
                guard file.pathExtension.lowercased() == "jpg", let id = UUID(uuidString: file.deletingPathExtension().lastPathComponent) else { return nil }
                return id.uuidString
            }.sorted()
    }
    static func file(for id: String) throws -> URL {
        guard let uuid = UUID(uuidString:id) else { throw SharedPhotoError.invalid }
        return try directory().appendingPathComponent(uuid.uuidString + ".jpg", isDirectory: false)
    }
    static func read(_ id: String) throws -> Data {
        let url = try file(for:id)
        guard FileManager.default.fileExists(atPath:url.path) else { throw SharedPhotoError.missing }
        let size = try url.resourceValues(forKeys:[.fileSizeKey]).fileSize ?? 0
        guard size > 0, size <= byteLimit else { throw SharedPhotoError.tooLarge }
        return try Data(contentsOf:url)
    }
    static func remove(_ id: String) throws {
        let url = try file(for:id)
        if FileManager.default.fileExists(atPath:url.path) { try FileManager.default.removeItem(at:url) }
    }
    static func store(_ data: Data) throws {
        guard !data.isEmpty, data.count <= byteLimit else { throw SharedPhotoError.tooLarge }
        guard try list().count < limit else { throw SharedPhotoError.full }
        let url = try file(for:UUID().uuidString)
        try data.write(to:url, options:[.atomic,.completeFileProtection])
    }
    static func encode(source: CGImageSource) throws -> Data {
        guard let image = CGImageSourceCreateThumbnailAtIndex(source,0,[
            kCGImageSourceCreateThumbnailFromImageAlways:true,
            kCGImageSourceCreateThumbnailWithTransform:true,
            kCGImageSourceThumbnailMaxPixelSize:2000,
            kCGImageSourceShouldCacheImmediately:true
        ] as CFDictionary) else { throw SharedPhotoError.invalid }
        for quality in [0.88,0.72,0.52] {
            let out = NSMutableData()
            guard let dest = CGImageDestinationCreateWithData(out,UTType.jpeg.identifier as CFString,1,nil) else { throw SharedPhotoError.invalid }
            CGImageDestinationAddImage(dest,image,[kCGImageDestinationLossyCompressionQuality:quality] as CFDictionary)
            if CGImageDestinationFinalize(dest), out.length > 0, out.length <= byteLimit { return out as Data }
        }
        throw SharedPhotoError.tooLarge
    }
}

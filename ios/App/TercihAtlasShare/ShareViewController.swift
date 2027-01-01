import UIKit
import UniformTypeIdentifiers
import ImageIO

/// A genuine iOS Share Sheet endpoint. URLs and text are never fetched.
/// User explicitly imports a single offered local image into a device-only inbox.
final class ShareViewController: UIViewController {
    private let message = UILabel()
    private let preview = UIImageView()
    private let add = UIButton(type:.system)
    private let cancel = UIButton(type:.system)
    private var jpeg: Data?
    private var finished = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        let title = UILabel()
        title.text = "TercihAtlas · Soru paylaş"
        title.font = .preferredFont(forTextStyle:.title2)
        title.textAlignment = .center
        title.adjustsFontForContentSizeCategory = true
        message.text = "Fotoğraf hazırlanıyor…"
        message.numberOfLines = 0
        message.textAlignment = .center
        message.font = .preferredFont(forTextStyle:.body)
        message.textColor = .secondaryLabel
        preview.contentMode = .scaleAspectFit
        preview.layer.cornerRadius = 14
        preview.clipsToBounds = true
        preview.backgroundColor = .secondarySystemBackground
        preview.heightAnchor.constraint(greaterThanOrEqualToConstant:120).isActive = true
        add.configuration = .filled()
        add.setTitle("Paylaşım kutusuna ekle",for:.normal)
        add.isEnabled = false
        add.addTarget(self,action:#selector(attach),for:.touchUpInside)
        cancel.configuration = .plain()
        cancel.setTitle("Vazgeç",for:.normal)
        cancel.addTarget(self,action:#selector(close),for:.touchUpInside)
        let stack = UIStackView(arrangedSubviews:[title,message,preview,add,cancel])
        stack.axis = .vertical
        stack.spacing = 16
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)
        let guide = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo:guide.topAnchor,constant:20),
            stack.leadingAnchor.constraint(equalTo:guide.leadingAnchor,constant:20),
            stack.trailingAnchor.constraint(equalTo:guide.trailingAnchor,constant:-20),
            stack.bottomAnchor.constraint(equalTo:guide.bottomAnchor,constant:-20),
            add.heightAnchor.constraint(greaterThanOrEqualToConstant:48),
            cancel.heightAnchor.constraint(greaterThanOrEqualToConstant:44)
        ])
        loadSharedImage()
    }
    private func loadSharedImage() {
        let providers = (extensionContext?.inputItems as? [NSExtensionItem] ?? []).flatMap { $0.attachments ?? [] }
        guard let provider = providers.first(where: { $0.hasItemConformingToTypeIdentifier(UTType.image.identifier) }),
              let type = provider.registeredTypeIdentifiers.first(where: { UTType($0)?.conforms(to:.image) == true }) else {
            display(error:SharedPhotoError.invalid); return
        }
        provider.loadFileRepresentation(forTypeIdentifier:type) { [weak self] url, _ in
            // The provider's local file is valid only inside this callback.
            if let url, url.isFileURL, let source = CGImageSourceCreateWithURL(url as CFURL,nil) {
                do { self?.ready(try SharedPhotoInbox.encode(source:source)); return }
                catch { self?.display(error:error); return }
            }
            // Some hosts expose only an image data representation. Never load
            // arbitrary NSURLs or a webpage URL; only image UTI representations.
            provider.loadDataRepresentation(forTypeIdentifier:type) { [weak self] data, error in
                do {
                    guard let data, data.count <= 30 * 1024 * 1024,
                          let source = CGImageSourceCreateWithData(data as CFData,nil) else { throw error ?? SharedPhotoError.invalid }
                    self?.ready(try SharedPhotoInbox.encode(source:source))
                } catch { self?.display(error:error) }
            }
        }
    }
    private func ready(_ data: Data) {
        DispatchQueue.main.async { [weak self] in
            guard let self, !self.finished, let image = UIImage(data:data) else { return }
            self.jpeg = data
            self.preview.image = image
            self.message.text = "Görsel cihazındaki paylaşım kutusuna eklenecek. TercihAtlas’ı açıp Hata Defteri’nden hesabına ekleyebilirsin."
            self.add.isEnabled = true
        }
    }
    private func display(error:Error) {
        DispatchQueue.main.async { [weak self] in
            self?.message.text = error.localizedDescription
            self?.add.isEnabled = false
        }
    }
    @objc private func attach() {
        guard !finished, let jpeg else { return }
        add.isEnabled = false
        do {
            try SharedPhotoInbox.store(jpeg)
            finished = true
            extensionContext?.completeRequest(returningItems:nil)
        } catch {
            message.text = error.localizedDescription
            add.isEnabled = true
        }
    }
    @objc private func close() {
        guard !finished else { return }
        finished = true
        extensionContext?.completeRequest(returningItems:nil)
    }
}

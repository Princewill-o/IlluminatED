import AuthenticationServices
import SwiftUI
import WebKit
import Network

struct PlatformDialog: Identifiable {
    enum Kind { case alert, confirm, prompt }
    let id = UUID()
    let title = "IllumWorld"
    let message: String
    let kind: Kind
    var defaultText: String = ""
    let completion: (String?) -> Void
}

@MainActor
final class PlatformSession: NSObject, ObservableObject {
    @Published var presented = false {
        // Nobody touches the screen during a long scene: keep it awake while the city is open.
        didSet { UIApplication.shared.isIdleTimerDisabled = presented }
    }
    /// The 3D city fills the screen. Other pages keep a slim bar with a way back.
    @Published private(set) var immersive = false
    @Published var loading = false
    /// Nothing has been drawn yet: a branded cover hides the blank page.
    @Published private(set) var arriving = true
    @Published var canGoBack = false
    @Published var error: String?
    @Published var offline = false
    @Published var subscriptionNotice = false
    @Published var externalURL: URL?
    @Published var shareItems: [Any] = []
    @Published var sharing = false
    @Published var dialog: PlatformDialog?
    private(set) var currentURL: URL?
    private var lastGetURL: URL?
    private var progressObservation: NSKeyValueObservation?
    private var historyObservation: NSKeyValueObservation?
    private var addressObservation: NSKeyValueObservation?
    private let monitor = NWPathMonitor()
    private var downloadFiles: [ObjectIdentifier: URL] = [:]
    private var temporaryDownloads: [URL] = []
    private var portalStart: URL?
    private var portalSession: ASWebAuthenticationSession?
    let policy = AppConfiguration.policy

    lazy var webView: WKWebView = {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.allowsInlineMediaPlayback = true
        // The city plays its own music. Nothing else on the site starts by itself.
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.userContentController.add(FeelBridge { [weak self] in self?.webView.url.map { self?.policy.isTrusted($0) == true } ?? false }, name: "feel")
        configuration.userContentController.addScriptMessageHandler(AppleSignIn { [weak self] in self?.webView.url.map { self?.policy.isTrusted($0) == true && $0.path == "/sign-in" } ?? false }, contentWorld: .page, name: "apple")
        configuration.applicationNameForUserAgent = "IlluminatED-iOS/3"
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.navigationDelegate = self
        view.uiDelegate = self
        view.allowsBackForwardNavigationGestures = true
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.isOpaque = false
        view.backgroundColor = UIColor.systemBackground
        view.underPageBackgroundColor = UIColor.systemBackground
        if #available(iOS 16.4, *) {
            #if DEBUG
            view.isInspectable = true
            #endif
        }
        progressObservation = view.observe(\.estimatedProgress, options: [.new]) { [weak self] view, _ in
            Task { @MainActor in self?.loading = view.isLoading }
        }
        historyObservation = view.observe(\.canGoBack, options: [.new]) { [weak self] view, _ in
            Task { @MainActor in self?.canGoBack = view.canGoBack }
        }
        // Pages change without a full load, so the address is watched rather than the navigation.
        addressObservation = view.observe(\.url, options: [.new]) { [weak self] view, _ in
            Task { @MainActor in self?.settle(view.url) }
        }
        return view
    }()

    override init() {
        super.init()
        monitor.pathUpdateHandler = { [weak self] path in
            Task { @MainActor in self?.offline = path.status != .satisfied }
        }
        monitor.start(queue: DispatchQueue(label: "uk.co.illumed.connection"))
    }

    deinit { monitor.cancel() }

    /// Starts the web engine while the menu is showing, so Play responds sooner.
    func warmUp() { _ = webView }

    func open(path: String) {
        guard let url = policy.platformURL(path: path) else { return }
        open(url)
    }

    func open(_ url: URL) {
        guard policy.decision(for: url) == .platform else { return }
        error = nil
        resumeMedia()
        settle(url)
        presented = true
        if webView.url != url { load(url) }
    }

    private func load(_ url: URL) {
        lastGetURL = url
        if webView.url?.path != url.path { arriving = true }
        webView.load(URLRequest(url: url, timeoutInterval: 45))
    }

    func retry() {
        error = nil
        if let url = lastGetURL { load(url) }
    }

    func back() { if webView.canGoBack { webView.goBack() } }

    /// The city is a game screen, not a page: a thumb on the stick must not scroll it, bounce it or swipe back out of it.
    private func settle(_ url: URL?) {
        immersive = url.map { PlatformPolicy.isWorld($0.path) } ?? false
        webView.allowsBackForwardNavigationGestures = !immersive
        webView.scrollView.isScrollEnabled = !immersive
        webView.scrollView.bounces = !immersive
    }

    func resumeMedia() {
        webView.setAllMediaPlaybackSuspended(false) { [weak self] in
            // The page isn't told that the app paused its music, so ask it to carry on.
            self?.webView.evaluateJavaScript("window.dispatchEvent(new Event('illumed:audio-resume'))", completionHandler: nil)
        }
    }

    func pauseMedia() {
        // Stop microphone/camera tracks when the app or platform is left.
        webView.setMicrophoneCaptureState(.none)
        webView.setCameraCaptureState(.none)
        webView.pauseAllMediaPlayback(completionHandler: nil)
        webView.setAllMediaPlaybackSuspended(true, completionHandler: nil)
    }

    func close() { portalSession?.cancel(); portalStart = nil; pauseMedia(); resolveDialog(nil); presented = false }

    func resolveDialog(_ value: String?) {
        let pending = dialog
        dialog = nil
        pending?.completion(value)
    }

    func sharePage() {
        guard let currentURL = webView.url, policy.isTrusted(currentURL),
              !currentURL.path.hasPrefix("/auth"), !currentURL.path.hasPrefix("/account") else { return }
        // Share the page path only; never callback codes, tokens, fragments or query data.
        var components = URLComponents(url: currentURL, resolvingAgainstBaseURL: false)
        components?.query = nil; components?.fragment = nil
        if let url = components?.url { shareItems = [url]; sharing = true }
    }

    func pasteSignInLink(_ value: String) {
        guard let url = URL(string: value.trimmingCharacters(in: .whitespacesAndNewlines)), policy.isTrusted(url),
              ["/auth/callback", "/account/password"].contains(url.path) else {
            error = "That is not an IlluminatED sign-in link. Request a fresh email link from the sign-in page."
            return
        }
        error = nil
        load(url)
    }

    func cleanupDownloads() {
        let activeFolders = Set(downloadFiles.values.map { $0.deletingLastPathComponent() })
        for url in temporaryDownloads where !activeFolders.contains(url) { try? FileManager.default.removeItem(at: url) }
        temporaryDownloads.removeAll { !activeFolders.contains($0) }
    }
}

/// Lets the game give a small tap through the phone: a button, a finished step, a job paid.
@MainActor
final class FeelBridge: NSObject, WKScriptMessageHandler {
    private let trusted: @MainActor () -> Bool
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let medium = UIImpactFeedbackGenerator(style: .medium)
    private let notice = UINotificationFeedbackGenerator()

    init(trusted: @escaping @MainActor () -> Bool) { self.trusted = trusted }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, trusted() else { return }
        switch message.body as? String {
        case "tap": light.impactOccurred()
        case "step": medium.impactOccurred()
        case "success": notice.notificationOccurred(.success)
        default: break
        }
    }
}

extension PlatformSession: ASWebAuthenticationPresentationContextProviding {
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        webView.window ?? ASPresentationAnchor()
    }

    // University credentials stay in Apple's system browser. The one-time
    // response goes back to the web view that started this exact request.
    private func authorisePortal(_ url: URL, from start: URL, state: String) {
        let session = ASWebAuthenticationSession(url: url, callbackURLScheme: "illumed-tutor") { [weak self] response, _ in
            Task { @MainActor in
                guard let self else { return }
                self.portalSession = nil
                self.loading = false
                guard let response, response.scheme == "illumed-tutor", response.host == "portal",
                      response.path == "/return",
                      let values = URLComponents(url: response, resolvingAgainstBaseURL: false)?.queryItems,
                      values.first(where: { $0.name == "state" })?.value == state,
                      let code = values.first(where: { $0.name == "code" })?.value,
                      !code.isEmpty, var target = URLComponents(url: start, resolvingAgainstBaseURL: false)
                else { return }
                target.queryItems = [.init(name: "resume", value: "1"), .init(name: "state", value: state),
                                     .init(name: "code", value: code)]
                if let callback = target.url, self.policy.isTrusted(callback) {
                    self.webView.load(URLRequest(url: callback))
                }
            }
        }
        session.presentationContextProvider = self
        portalSession = session
        if !session.start() {
            portalSession = nil
            error = "Could not open university sign-in. Please try again."
        }
    }
}

extension PlatformSession: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        // Documents can embed resources (e.g. lesson videos) without navigating the main page.
        guard action.targetFrame?.isMainFrame != false else { decisionHandler(.allow); return }
        switch policy.decision(for: url) {
        case .platform:
            portalStart = url.path == "/api/tiggy-study/portal" &&
                URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.contains(where: { $0.name == "start" }) == true ? url : nil
            if action.shouldPerformDownload { decisionHandler(.download); return }
            if action.request.httpMethod == "GET" { lastGetURL = url }
            if action.targetFrame == nil { webView.load(action.request); decisionHandler(.cancel) }
            else { decisionHandler(.allow) }
        case .external:
            decisionHandler(.cancel)
            if let start = portalStart, url.scheme == "https",
               let state = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first(where: { $0.name == "state" })?.value,
               state.hasPrefix("ios-") {
                portalStart = nil
                authorisePortal(url, from: start, state: state)
                return
            }
            if action.navigationType == .linkActivated {
                if url.scheme == "https" { externalURL = url }
                else { UIApplication.shared.open(url) }
            }
        case .subscription:
            decisionHandler(.cancel); subscriptionNotice = true
        case .deny:
            // Same-origin blob downloads are created by existing CV/export features.
            if url.scheme == "blob", action.shouldPerformDownload, let page = webView.url, policy.isTrusted(page) {
                decisionHandler(.download)
            } else { decisionHandler(.cancel) }
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if response.isForMainFrame, let http = response.response as? HTTPURLResponse, http.statusCode >= 500 {
            error = "The platform is taking a breather. Please try again in a moment."
        }
        let attachment = (response.response as? HTTPURLResponse)?.value(forHTTPHeaderField: "Content-Disposition")?.lowercased().contains("attachment") == true
        decisionHandler(!response.canShowMIMEType || attachment ? .download : .allow)
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) { loading = true }
    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        // The page has started to draw; give its first picture a moment.
        Task { @MainActor in try? await Task.sleep(for: .milliseconds(500)); arriving = false }
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        arriving = false
        loading = false; currentURL = webView.url; canGoBack = webView.canGoBack
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError failure: Error) { failed(failure) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError failure: Error) { failed(failure) }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loading = false
        error = "The city needed more memory. You can reopen this page, or go back to the menu."
    }
    private func failed(_ failure: Error) {
        loading = false; arriving = false
        let code = (failure as NSError).code
        if code == NSURLErrorCancelled || code == 102 { return }
        error = "We couldn’t reach the city. Check your connection and try again. Offline practice and Focus still work."
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }
}

extension PlatformSession: WKUIDelegate {
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
        for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if action.targetFrame == nil, let url = action.request.url {
            if policy.decision(for: url) == .platform { webView.load(action.request) }
            else if policy.decision(for: url) == .external, url.scheme == "https", action.navigationType == .linkActivated { externalURL = url }
            else if policy.decision(for: url) == .subscription { subscriptionNotice = true }
        }
        return nil
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        guard let url = frame.request.url, frame.isMainFrame, policy.isTrusted(url) else { completionHandler(); return }
        resolveDialog(nil)
        dialog = PlatformDialog(message: message, kind: .alert) { _ in completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard let url = frame.request.url, frame.isMainFrame, policy.isTrusted(url) else { completionHandler(false); return }
        resolveDialog(nil)
        dialog = PlatformDialog(message: message, kind: .confirm) { completionHandler($0 == "confirm") }
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String,
        defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        guard let url = frame.request.url, frame.isMainFrame, policy.isTrusted(url) else { completionHandler(nil); return }
        resolveDialog(nil)
        dialog = PlatformDialog(message: prompt, kind: .prompt, defaultText: defaultText ?? "", completion: completionHandler)
    }

    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
        initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        let url = URL(string: "\(origin.protocol)://\(origin.host)\(origin.port == 0 || origin.port == 443 ? "" : ":\(origin.port)")")
        decisionHandler(url.map(policy.isTrusted) == true && frame.isMainFrame ? .prompt : .deny)
    }
}

extension PlatformSession: WKDownloadDelegate {
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String,
                  completionHandler: @escaping (URL?) -> Void) {
        let name = URL(fileURLWithPath: suggestedFilename).lastPathComponent
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        do {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            let url = folder.appendingPathComponent(name.isEmpty || name == "." || name == ".." ? "IlluminatED-export" : name)
            downloadFiles[ObjectIdentifier(download)] = url
            temporaryDownloads.append(folder)
            completionHandler(url)
        } catch { completionHandler(nil); self.error = "There wasn’t enough room to save that file." }
    }

    func downloadDidFinish(_ download: WKDownload) {
        if let url = downloadFiles.removeValue(forKey: ObjectIdentifier(download)) { shareItems = [url]; sharing = true }
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        downloadFiles.removeValue(forKey: ObjectIdentifier(download))
        self.error = "The download could not finish. Please try exporting again."
    }
}

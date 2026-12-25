import AuthenticationServices
import UIKit
import WebKit

/// Apple's own sign-in sheet, for the sign-in page. The page sends a hashed one-time code and gets back a
/// token signed by Apple. The app keeps neither.
@MainActor
final class AppleSignIn: NSObject, WKScriptMessageHandlerWithReply {
    private let trusted: @MainActor () -> Bool
    private var reply: (@MainActor @Sendable (Any?, String?) -> Void)?

    init(trusted: @escaping @MainActor () -> Bool) { self.trusted = trusted }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping @MainActor @Sendable (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, trusted(), let body = message.body as? [String: Any], let nonce = body["nonce"] as? String,
              nonce.count == 64, nonce.allSatisfy(\.isHexDigit) else { replyHandler(nil, "Not allowed"); return }
        finish(["cancelled": true])
        reply = replyHandler
        let request = ASAuthorizationAppleIDProvider().createRequest()
        request.requestedScopes = [.email]
        request.nonce = nonce
        let controller = ASAuthorizationController(authorizationRequests: [request])
        controller.delegate = self
        controller.presentationContextProvider = self
        controller.performRequests()
    }

    private func finish(_ value: [String: Any]?, error: String? = nil) {
        let pending = reply
        reply = nil
        pending?(value, error)
    }
}

extension AppleSignIn: ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
              let data = credential.identityToken, let token = String(data: data, encoding: .utf8) else { finish(nil, error: "No token"); return }
        finish(["token": token])
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        if (error as? ASAuthorizationError)?.code == .canceled { finish(["cancelled": true]) } else { finish(nil, error: "Apple sign-in failed") }
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        return scenes.flatMap(\.windows).first(where: \.isKeyWindow) ?? scenes.first.map { ASPresentationAnchor(windowScene: $0) } ?? ASPresentationAnchor()
    }
}

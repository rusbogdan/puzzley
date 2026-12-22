import SwiftUI
import WebKit

@main
struct PuzzleyApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color(red: 0.84, green: 0.94, blue: 0.94).ignoresSafeArea()
                GameView()
            }
            .statusBarHidden()
            .persistentSystemOverlays(.hidden)
        }
    }
}

struct GameView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        // WebKit can reduce navigator.languages to a single preference.
        if let data = try? JSONEncoder().encode(Locale.preferredLanguages),
           let tags = String(data: data, encoding: .utf8) {
            let script = WKUserScript(source: "window.puzzleyAndroidLocales = " + tags + ";",
                                      injectionTime: .atDocumentStart, forMainFrameOnly: true)
            config.userContentController.addUserScript(script)
        }
        let view = WKWebView(frame: .zero, configuration: config)
        view.isOpaque = false
        view.navigationDelegate = context.coordinator
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        view.allowsLinkPreview = false
        context.coordinator.openGame(in: view)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    @MainActor
    final class Coordinator: NSObject, WKNavigationDelegate {
        private let directory = Bundle.main.bundleURL.appendingPathComponent("mobile", isDirectory: true)

        func openGame(in view: WKWebView) {
            view.loadFileURL(directory.appendingPathComponent("index.html"),
                             allowingReadAccessTo: directory)
        }

        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = action.request.url, url.isFileURL,
                  action.targetFrame?.isMainFrame == true,
                  ["index.html", "privacy.html"].contains(url.lastPathComponent),
                  url.deletingLastPathComponent().resolvingSymlinksInPath().path ==
                    directory.resolvingSymlinksInPath().path else {
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            openGame(in: webView)
        }
    }
}

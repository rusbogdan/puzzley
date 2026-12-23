package com.rusbogdan.puzzley;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.res.Configuration;
import android.content.res.Resources;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Insets;
import android.provider.MediaStore;
import android.view.ViewGroup;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.view.DisplayCutout;
import android.widget.FrameLayout;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;

import java.io.InputStream;
import java.io.SequenceInputStream;
import java.nio.charset.StandardCharsets;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class PuzzleActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final int PICK = 31, CAPTURE = 32;
    private static final int TEMP_ACCESS = Intent.FLAG_GRANT_READ_URI_PERMISSION
        | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private WebView web;
    private ValueCallback<Uri[]> pending;
    private Uri capture;

    // Read the system list, before Android promotes an app resource match.
    // WebView's navigator.languages can be reduced or stale after a change.
    @SuppressWarnings("deprecation")
    private String[] systemLocales() {
        Configuration config = Resources.getSystem().getConfiguration();
        String tags;
        if (Build.VERSION.SDK_INT >= 33) {
            tags = getSystemService(android.app.LocaleManager.class).getSystemLocales().toLanguageTags();
        } else if (Build.VERSION.SDK_INT >= 24) {
            tags = config.getLocales().toLanguageTags();
        } else {
            tags = config.locale.toLanguageTag();
        }
        return tags.split(",");
    }

    private String localeScript() {
        JSONArray locales = new JSONArray();
        for (String tag : systemLocales()) locales.put(tag);
        return "window.puzzleyAndroidLocales=" + locales + ";";
    }

    private void refreshLanguage() {
        if (web != null) web.evaluateJavascript(localeScript() +
                "if(window.Language) Language.refresh();", null);
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        refreshLanguage();
    }

    private InputStream asset(String path) throws IOException {
        InputStream file = getAssets().open("web" + path);
        if (!"/locale.js".equals(path)) return file;
        // Supply preferences synchronously before first paint, without exposing a Java bridge.
        byte[] prefix = localeScript().getBytes(StandardCharsets.UTF_8);
        return new SequenceInputStream(new ByteArrayInputStream(prefix), file);
    }

    private static boolean appUrl(Uri uri) {
        return "https".equals(uri.getScheme()) && ASSET_HOST.equals(uri.getHost())
                && (uri.getPort() == -1 || uri.getPort() == 443) && uri.getUserInfo() == null;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        File[] old = CameraCaptureProvider.folder(this).listFiles();
        if (old != null) for (File file : old) {
            if (file.lastModified() < System.currentTimeMillis() - 86400000L) file.delete();
        }
        web = new WebView(this);
        web.setBackgroundColor(0xfff6efff);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // permits the native chooser's one temporary content URI
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptCookie(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !appUrl(request.getUrl());
            }

            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !appUrl(Uri.parse(url));
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!appUrl(uri)) return request.isForMainFrame() ? missing() : null;
                String path = uri.getPath();
                if (!"GET".equals(request.getMethod()) || path == null || path.contains("..")
                        || !path.matches("/[A-Za-z0-9_./-]+")) return missing();
                try {
                    String mime = mime(path);
                    String encoding = mime.startsWith("text/") || "application/javascript".equals(mime) ? "UTF-8" : null;
                    return new WebResourceResponse(mime, encoding, 200, "OK",
                            Collections.singletonMap("X-Content-Type-Options", "nosniff"),
                            asset(path));
                } catch (IOException ignored) { return missing(); }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result, FileChooserParams params) {
                if (pending != null) pending.onReceiveValue(null);
                pending = result;
                if (params.isCaptureEnabled()) {
                    try {
                        capture = CameraCaptureProvider.create(PuzzleActivity.this);
                        Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        i.putExtra(MediaStore.EXTRA_OUTPUT, capture);
                        i.setClipData(ClipData.newRawUri("Puzzley", capture));
                        i.addFlags(TEMP_ACCESS);
                        startActivityForResult(i, CAPTURE);
                        return true;
                    } catch (IOException | RuntimeException unavailable) {
                        clearCapture(true);
                        showCameraWarning();
                    }
                }
                try {
                    Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    picker.addCategory(Intent.CATEGORY_OPENABLE);
                    picker.setType("image/*");
                    startActivityForResult(picker, PICK);
                } catch (RuntimeException unavailable) {
                    complete(null);
                    web.evaluateJavascript("showMessage('message','pickerUnavailable')", null);
                }
                return true;
            }
        });
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xffe2f6ff);
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams layout = getWindow().getAttributes();
            layout.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(layout);
            frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    if (Build.VERSION.SDK_INT >= 30) {
                        Insets safe = insets.getInsetsIgnoringVisibility(WindowInsets.Type.displayCutout());
                        view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                    } else {
                        DisplayCutout cutout = insets.getDisplayCutout();
                        if (cutout != null) {
                            view.setPadding(cutout.getSafeInsetLeft(), cutout.getSafeInsetTop(),
                                    cutout.getSafeInsetRight(), cutout.getSafeInsetBottom());
                        } else view.setPadding(0, 0, 0, 0);
                    }
                    return insets;
                }
            });
        }
        setContentView(frame);
        enterImmersive();
        Matcher engine = Pattern.compile("Chrome/(\\d+)").matcher(settings.getUserAgentString());
        if (engine.find() && Integer.parseInt(engine.group(1)) < 88) {
            web.loadDataWithBaseURL("https://" + ASSET_HOST + "/",
                    NativeLanguage.updatePage(NativeLanguage.choose(systemLocales())),
                    "text/html", "UTF-8", null);
        } else web.loadUrl("https://" + ASSET_HOST + "/index.html");
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == CAPTURE) {
            Uri chosen = null;
            if (resultCode == RESULT_OK && capture != null) {
                try {
                    if (CameraCaptureProvider.resolve(this, capture).length() > 0) chosen = capture;
                } catch (IOException ignored) { }
            }
            clearCapture(chosen == null);
            complete(chosen);
            if (resultCode == RESULT_OK && chosen == null)
                web.evaluateJavascript("showMessage('message','captureFailed')", null);
        } else if (requestCode == PICK) {
            Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
            boolean valid = uri != null && "content".equals(uri.getScheme())
                && !CameraCaptureProvider.AUTHORITY.equals(uri.getAuthority());
            complete(valid ? uri : null);
            if (resultCode == RESULT_OK && !valid)
                web.evaluateJavascript("showMessage('message','badPhoto')", null);
        }
    }

    private void showCameraWarning() {
        // Read the effective language, including any session-only override.
        web.evaluateJavascript("document.documentElement.lang", new ValueCallback<String>() {
            @Override public void onReceiveValue(String value) {
                if (web == null) return;
                int language = value != null && value.matches("\"[a-z]{2}\"")
                    ? NativeLanguage.choose(value.substring(1, 3)) : NativeLanguage.choose(systemLocales());
                Toast.makeText(PuzzleActivity.this, NativeLanguage.cameraUnavailable(language),
                        Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void clearCapture(boolean delete) {
        if (capture == null) return;
        revokeUriPermission(capture, TEMP_ACCESS);
        if (delete) {
            try { CameraCaptureProvider.resolve(this, capture).delete(); }
            catch (IOException ignored) { }
        }
        capture = null;
    }

    private void complete(Uri uri) {
        ValueCallback<Uri[]> callback = pending;
        pending = null;
        if (callback != null) callback.onReceiveValue(uri == null ? null : new Uri[]{uri});
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) enterImmersive();
    }

    @SuppressWarnings("deprecation")
    private void enterImmersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            refreshLanguage();
        }
    }

    @Override protected void onDestroy() {
        complete(null);
        clearCapture(true);
        if (web != null) {
            web.stopLoading();
            if (web.getParent() instanceof ViewGroup) ((ViewGroup) web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String path) {
        String val = path.toLowerCase(Locale.ROOT);
        if (val.endsWith(".html")) return "text/html";
        if (val.endsWith(".css")) return "text/css";
        if (val.endsWith(".js") || val.endsWith(".mjs")) return "application/javascript";
        if (val.endsWith(".svg")) return "image/svg+xml";
        if (val.endsWith(".png")) return "image/png";
        if (val.endsWith(".jpeg") || val.endsWith(".jpg")) return "image/jpeg";
        if (val.endsWith(".webp")) return "image/webp";
        if (val.endsWith(".json")) return "application/json";
        if (val.endsWith(".woff")) return "font/woff";
        if (val.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }
}

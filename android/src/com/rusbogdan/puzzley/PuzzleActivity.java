package com.rusbogdan.puzzley;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

public final class PuzzleActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final int PICK = 31, CAPTURE = 32;
    private static final int TEMP_ACCESS = Intent.FLAG_GRANT_READ_URI_PERMISSION
        | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private WebView web;
    private ValueCallback<Uri[]> pending;
    private Uri capture;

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
                            getAssets().open("web" + path));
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
                        i.setClipData(ClipData.newRawUri("Puzzley camera image", capture));
                        i.addFlags(TEMP_ACCESS);
                        startActivityForResult(i, CAPTURE);
                        return true;
                    } catch (IOException | RuntimeException unavailable) {
                        clearCapture(true);
                        Toast.makeText(PuzzleActivity.this, "Camera unavailable. Pick a photo instead.", Toast.LENGTH_SHORT).show();
                    }
                }
                try {
                    Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    picker.addCategory(Intent.CATEGORY_OPENABLE);
                    picker.setType("image/*");
                    startActivityForResult(picker, PICK);
                } catch (RuntimeException unavailable) {
                    complete(null);
                }
                return true;
            }
        });
        setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl("https://" + ASSET_HOST + "/index.html");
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
        } else if (requestCode == PICK) {
            Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
            complete(uri != null && "content".equals(uri.getScheme())
                && !CameraCaptureProvider.AUTHORITY.equals(uri.getAuthority()) ? uri : null);
        }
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

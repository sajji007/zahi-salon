package pk.zahi.salon;

import android.app.Activity;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView web;
    private WebView printer;
    private ValueCallback<Uri[]> picker;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((v, in) -> {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
        root.setSystemUiVisibility(light);
        getWindow().setStatusBarColor(Color.WHITE);
        if (Build.VERSION.SDK_INT >= 26) getWindow().setNavigationBarColor(Color.WHITE);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowFileAccess(true);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "ZahiApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picker != null) picker.onReceiveValue(null);
                picker = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                if (Build.VERSION.SDK_INT >= 26) i.putExtra(DocumentsContract.EXTRA_INITIAL_URI, DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Download/Zahi Salon"));
                try { startActivityForResult(i, 1); } catch (Exception e) { picker = null; return false; }
                return true;
            }
        });
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        if (q == 1 && picker != null) { picker.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null); picker = null; }
    }
    @Override public void onBackPressed() { back(); }
    private void back() { web.evaluateJavascript("window.zBack?zBack():false", v -> { if (!"true".equals(v)) moveTaskToBack(true); }); }

    private static String read(File f) throws IOException {
        try (InputStream in = new FileInputStream(f); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
            byte[] b = new byte[65536]; int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            return new String(o.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    class Bridge {
        private File f(String x) { return new File(getFilesDir(), "zahi-salon.json" + x); }
        private String good(File p) { try { String s = read(p); new JSONObject(s); return s; } catch (Exception e) { return null; } }

        @JavascriptInterface public String load() {
            if (!f("").exists() && !f(".bak").exists()) return null;
            String s = good(f(""));
            if (s == null) s = good(f(".bak"));
            return s == null ? "data file kharab hai" : s;
        }
        // pehle nayi file, phir badlo: beech mein phone band ho to purana data bacha rahe
        @JavascriptInterface public boolean save(String s) {
            try {
                File n = f(".new");
                try (FileOutputStream o = new FileOutputStream(n)) { o.write(s.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); }
                if (f("").exists()) { f(".bak").delete(); f("").renameTo(f(".bak")); }
                return n.renameTo(f(""));
            } catch (IOException e) { return false; }
        }
        @JavascriptInterface public String saveFile(String name, String s) {
            try { return download(name, s); } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void daily(String d, String s) {
            if (d.equals(getPreferences(MODE_PRIVATE).getString("daily", ""))) return;
            try { download("Zahi Salon " + d + ".json", s); getPreferences(MODE_PRIVATE).edit().putString("daily", d).apply(); } catch (Exception ignored) { }
        }
        private String download(String name, String s) throws IOException {
            byte[] b = s.getBytes(StandardCharsets.UTF_8);
            if (Build.VERSION.SDK_INT >= 29) {
                Uri dl = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(MediaStore.MediaColumns.MIME_TYPE, name.endsWith(".csv") ? "text/csv" : "application/json");
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Zahi Salon");
                Uri u = getContentResolver().insert(dl, v);
                if (u == null) throw new IOException();
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(b); }
                prune(dl);
                return "Download/Zahi Salon/" + name;
            }
            File p = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), name);
            try (FileOutputStream o = new FileOutputStream(p)) { o.write(b); }
            return p.getPath();
        }
        // rozana wale backup mein se sirf aakhri 30 rakho
        private void prune(Uri dl) {
            try (Cursor c = getContentResolver().query(dl, new String[]{MediaStore.MediaColumns._ID}, MediaStore.MediaColumns.DISPLAY_NAME + " LIKE 'Zahi Salon 2%.json'", null, MediaStore.MediaColumns.DATE_ADDED + " DESC")) {
                int n = 0;
                while (c != null && c.moveToNext()) if (++n > 30) getContentResolver().delete(ContentUris.withAppendedId(dl, c.getLong(0)), null, null);
            } catch (Exception ignored) { }
        }
        @JavascriptInterface public void open(String u) {
            if (!u.startsWith("https://wa.me/")) return;
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); }
                catch (Exception e) { Toast.makeText(MainActivity.this, "WhatsApp nahi mila", Toast.LENGTH_LONG).show(); }
            });
        }
        // raseed apne alag safhe mein, taake preview aur PDF mein sirf bill aaye
        @JavascriptInterface public void print(String html) {
            runOnUiThread(() -> {
                printer = new WebView(MainActivity.this);
                printer.getSettings().setAllowFileAccess(true);
                printer.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView v, String u) {
                        ((PrintManager) getSystemService(Context.PRINT_SERVICE)).print("Zahi Salon", v.createPrintDocumentAdapter("Zahi Salon"), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A6).build());
                    }
                });
                printer.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "utf-8", null);
            });
        }
    }
}

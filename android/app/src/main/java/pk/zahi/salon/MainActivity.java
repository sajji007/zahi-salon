package pk.zahi.salon;

import android.app.Activity;
import android.content.ClipData;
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
import android.provider.ContactsContract;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.util.Base64;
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
import java.util.ArrayList;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int GREEN = 0xFF0B6B4F;
    private static final String[] WA = {"com.whatsapp", "com.whatsapp.w4b"};
    private WebView web;
    private WebView printer;
    private ValueCallback<Uri[]> picker;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        web = new WebView(this);
        View bar = new View(this); // upar ki patti app ke header jaisi hari
        bar.setBackgroundColor(GREEN);
        root.addView(bar, new FrameLayout.LayoutParams(-1, 0));
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((v, in) -> {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                bar.getLayoutParams().height = i.top;
                bar.requestLayout();
                ((FrameLayout.LayoutParams) web.getLayoutParams()).setMargins(i.left, i.top, i.right, i.bottom);
                web.requestLayout();
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= 26) root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        getWindow().setStatusBarColor(GREEN);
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
        if (q == 2 && r == RESULT_OK && d != null && d.getData() != null) {
            try (Cursor c = getContentResolver().query(d.getData(), new String[]{ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME, ContactsContract.CommonDataKinds.Phone.NUMBER}, null, null, null)) {
                if (c != null && c.moveToFirst()) web.evaluateJavascript("zContact(" + JSONObject.quote(String.valueOf(c.getString(0))) + "," + JSONObject.quote(String.valueOf(c.getString(1))) + ")", null);
            } catch (Exception e) { Toast.makeText(this, "Contact nahi mila", Toast.LENGTH_LONG).show(); }
        }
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
        // receipt ki tasveer seedha us customer ki chat mein; dono WhatsApp hon to phone poochta hai
        @JavascriptInterface public boolean sharePic(String b64, String phone) { return sharePicText(b64, phone, ""); }
        @JavascriptInterface public boolean sharePicText(String b64, String phone, String text) {
            try {
                File dir = new File(getCacheDir(), "pic");
                dir.mkdirs();
                File[] old = dir.listFiles();
                if (old != null) for (File x : old) if (System.currentTimeMillis() - x.lastModified() > 3600000L) x.delete();
                String name = "receipt-" + System.currentTimeMillis() + ".png";
                try (FileOutputStream o = new FileOutputStream(new File(dir, name))) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
                Uri uri = Uri.parse("content://pk.zahi.salon.pic/" + name);
                ArrayList<Intent> go = new ArrayList<>();
                for (String app : WA) {
                    if (getPackageManager().getLaunchIntentForPackage(app) == null) continue;
                    Intent i = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, uri).setPackage(app).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    i.setClipData(ClipData.newRawUri("", uri));
                    if (!text.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, text);
                    if (!phone.isEmpty()) i.putExtra("jid", phone + "@s.whatsapp.net");
                    go.add(i);
                }
                Intent one;
                if (go.size() == 1) one = go.get(0);
                else if (go.size() == 2) one = Intent.createChooser(go.get(0), "Kis se bhejein?").putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{go.get(1)});
                else {
                    Intent any = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    any.setClipData(ClipData.newRawUri("", uri));
                    one = Intent.createChooser(any, "Receipt bhejein");
                }
                startActivity(one);
                return true;
            } catch (Exception e) { return false; }
        }
        // SMS app mein message likha hua khulta hai; bhejna user khud karta hai
        @JavascriptInterface public void sms(String phone, String text) {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:+" + phone)).putExtra("sms_body", text)); }
                catch (Exception e) { Toast.makeText(MainActivity.this, "SMS app nahi mili", Toast.LENGTH_LONG).show(); }
            });
        }
        // sirf wohi contact milta hai jo user khud chunta hai, poori list ki ijazat nahi chahiye
        @JavascriptInterface public void pickContact() {
            runOnUiThread(() -> {
                try { startActivityForResult(new Intent(Intent.ACTION_PICK, ContactsContract.CommonDataKinds.Phone.CONTENT_URI), 2); }
                catch (Exception e) { Toast.makeText(MainActivity.this, "Contacts app nahi mili", Toast.LENGTH_LONG).show(); }
            });
        }
        @JavascriptInterface public boolean openVcf(String vcf) {
            try {
                File dir = new File(getCacheDir(), "pic");
                dir.mkdirs();
                String name = "contacts-" + System.currentTimeMillis() + ".vcf";
                try (FileOutputStream o = new FileOutputStream(new File(dir, name))) { o.write(vcf.getBytes(StandardCharsets.UTF_8)); }
                startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(Uri.parse("content://pk.zahi.salon.pic/" + name), "text/x-vcard").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                return true;
            } catch (Exception e) { return false; }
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

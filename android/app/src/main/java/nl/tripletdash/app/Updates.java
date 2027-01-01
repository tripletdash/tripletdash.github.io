package nl.tripletdash.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.Arrays;

/**
 * The only part of the app that goes online, and only after the user pressed the button and confirmed.
 * It reads the public list of releases on GitHub and can fetch the newest one. Nothing is sent along.
 */
@CapacitorPlugin(name = "Updates")
public class Updates extends Plugin {
    private Release found;
    private File file;
    private volatile int percent;
    private volatile boolean busy;

    private File folder() {
        return new File(getContext().getCacheDir(), "updates");
    }

    private PackageInfo installed() throws PackageManager.NameNotFoundException {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), PackageManager.GET_SIGNATURES);
    }

    /** Is there something newer than this version? */
    @PluginMethod
    public synchronized void check(final PluginCall call) {
        if (busy) {
            call.reject("BUSY");
            return;
        }
        busy = true;
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    found = null;
                    file = null;
                    File[] old = folder().listFiles();
                    if (old != null) for (File f : old) f.delete();
                    Release newest = Release.newest(Release.text(Release.LIST), installed().versionName);
                    JSObject result = new JSObject();
                    if (newest != null) {
                        found = newest;
                        result.put("version", newest.version);
                        result.put("size", newest.size);
                    }
                    call.resolve(result);
                } catch (Exception error) {
                    call.reject("OFFLINE", String.valueOf(error));
                } finally {
                    busy = false;
                }
            }
        }, "tripletdash-updates").start();
    }

    @PluginMethod
    public void progress(PluginCall call) {
        JSObject result = new JSObject();
        result.put("percent", percent);
        call.resolve(result);
    }

    /** Fetches the version that check() found and compares it with what GitHub says about it. */
    @PluginMethod
    public synchronized void download(final PluginCall call) {
        final Release wanted = found;
        if (busy || wanted == null) {
            call.reject("BUSY");
            return;
        }
        busy = true;
        percent = 0;
        new Thread(new Runnable() {
            @Override
            public void run() {
                File target = new File(folder(), "TripletDash.apk");
                try {
                    folder().mkdirs();
                    wanted.fetch(target, new Release.Progress() {
                        @Override
                        public void at(int now) {
                            percent = now;
                        }
                    });
                    judge(target);
                    file = target;
                    call.resolve();
                } catch (SecurityException error) {
                    target.delete();
                    call.reject("BAD", String.valueOf(error));
                } catch (Exception error) {
                    target.delete();
                    call.reject("OFFLINE", String.valueOf(error));
                } finally {
                    busy = false;
                }
            }
        }, "tripletdash-updates").start();
    }

    /** Same app, newer, and signed with the same key. Android checks this again while installing. */
    @SuppressWarnings("deprecation")
    private void judge(File apk) throws PackageManager.NameNotFoundException {
        PackageInfo now = installed();
        PackageInfo next = getContext().getPackageManager().getPackageArchiveInfo(apk.getPath(), PackageManager.GET_SIGNATURES);
        if (next == null || !getContext().getPackageName().equals(next.packageName)) throw new SecurityException("package");
        if (next.versionCode <= now.versionCode) throw new SecurityException("version");
        // Some Android versions do not report the signature of a file. Then Android's own check decides.
        Signature[] a = now.signatures;
        Signature[] b = next.signatures;
        if (a != null && b != null && a.length > 0 && b.length > 0 && !Arrays.equals(a, b)) throw new SecurityException("signature");
    }

    /** Opens Android's own installer, or first the page where the user allows it. */
    @PluginMethod
    public void install(PluginCall call) {
        if (file == null || !file.exists()) {
            call.reject("BUSY");
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
                Intent settings = new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + getContext().getPackageName()));
                getActivity().startActivity(settings);
                call.reject("ALLOW");
                return;
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(intent);
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("INSTALL", String.valueOf(error));
        }
    }
}

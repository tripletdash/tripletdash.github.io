package nl.tripletdash.app;

import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.provider.Settings;
import android.view.KeyEvent;
import android.view.WindowManager;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.util.Arrays;

/** Media keys, the track name Spotify broadcasts, and keeping the screen on. Needs no permission. */
@CapacitorPlugin(name = "CarScreen")
public class CarScreen extends Plugin {
    private String track = "";
    private String artist = "";
    private final BroadcastReceiver receiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            String title = intent.getStringExtra("track");
            String by = intent.getStringExtra("artist");
            if (title == null) return;
            track = limit(title);
            artist = limit(by);
        }
    };

    static String limit(String text) {
        if (text == null) return "";
        return text.length() > 200 ? text.substring(0, 200) : text;
    }

    @Override
    public void load() {
        IntentFilter filter = new IntentFilter("com.spotify.music.metadatachanged");
        filter.addAction("com.spotify.music.playbackstatechanged");
        // 2 = RECEIVER_EXPORTED: the broadcast comes from another app.
        ContextCompat.registerReceiver(getContext(), receiver, filter, 2);
        // 4 = RECEIVER_NOT_EXPORTED. Many radios sleep instead of starting again.
        ContextCompat.registerReceiver(getContext(), waking, new IntentFilter(Intent.ACTION_SCREEN_ON), 4);
    }

    private final BroadcastReceiver waking = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (BootReceiver.choices(context).getBoolean("wake", false)) BootReceiver.open(context);
        }
    };

    /** Without values: read the choices. With values: store them. */
    @PluginMethod
    public void autostart(PluginCall call) {
        Boolean boot = call.getBoolean("boot", null);
        Boolean wake = call.getBoolean("wake", null);
        if (boot != null) BootReceiver.choices(getContext()).edit().putBoolean("boot", boot).apply();
        if (wake != null) BootReceiver.choices(getContext()).edit().putBoolean("wake", wake).apply();
        JSObject result = new JSObject();
        result.put("boot", BootReceiver.choices(getContext()).getBoolean("boot", false));
        result.put("wake", BootReceiver.choices(getContext()).getBoolean("wake", false));
        result.put("allowed", Settings.canDrawOverlays(getContext()));
        call.resolve(result);
    }

    static final String[] ICONS = {"std", "dark", "light", "sport", "eighties", "future", "classic"};

    /** Shows one of the seven icons. Called only while the app is left and no car is connected. */
    @PluginMethod
    public void icon(PluginCall call) {
        String wanted = call.getString("name", "");
        if (!Arrays.asList(ICONS).contains(wanted)) {
            call.reject("INVALID");
            return;
        }
        PackageManager manager = getContext().getPackageManager();
        // First the new one, so the app always keeps an icon.
        show(manager, wanted, true);
        for (String name : ICONS) if (!name.equals(wanted)) show(manager, name, false);
        call.resolve();
    }

    private void show(PackageManager manager, String name, boolean on) {
        ComponentName icon = new ComponentName(getContext(), "nl.tripletdash.app.Icon_" + name);
        int now = manager.getComponentEnabledSetting(icon);
        // Untouched means as in the manifest: only the standard icon is on.
        boolean isOn = now == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT ? name.equals("std") : now == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
        if (isOn != on) manager.setComponentEnabledSetting(icon, on ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
    }

    /** Android's own page about this app: restricted settings, permissions. */
    @PluginMethod
    public void appInfo(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:" + getContext().getPackageName())));
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("NOT_SUPPORTED");
        }
    }

    private AudioManager audio() {
        return (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
    }

    @PluginMethod
    public void key(PluginCall call) {
        String name = call.getString("key", "");
        int code;
        if (name.equals("play")) code = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        else if (name.equals("next")) code = KeyEvent.KEYCODE_MEDIA_NEXT;
        else if (name.equals("previous")) code = KeyEvent.KEYCODE_MEDIA_PREVIOUS;
        else {
            call.reject("INVALID");
            return;
        }
        audio().dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, code));
        audio().dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, code));
        call.resolve();
    }

    @PluginMethod
    public void music(PluginCall call) {
        JSObject result = new JSObject();
        result.put("track", track);
        result.put("artist", artist);
        result.put("playing", audio().isMusicActive());
        call.resolve(result);
    }

    @PluginMethod
    public void openMusic(PluginCall call) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("spotify:"));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("UNAVAILABLE");
        }
    }

    @PluginMethod
    public void awake(PluginCall call) {
        final boolean on = call.getBoolean("on", false);
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                int flag = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
                if (on) getActivity().getWindow().addFlags(flag);
                else getActivity().getWindow().clearFlags(flag);
            }
        });
        call.resolve();
    }

    /** Dark or light icons in Android's own bars, to match the chosen look. */
    @PluginMethod
    public void bars(PluginCall call) {
        final boolean light = call.getBoolean("light", false);
        final int top;
        final int bottom;
        try {
            top = android.graphics.Color.parseColor(call.getString("top", "#070B11"));
            bottom = android.graphics.Color.parseColor(call.getString("bottom", "#0C131D"));
        } catch (RuntimeException error) {
            call.reject("INVALID");
            return;
        }
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                android.view.Window window = getActivity().getWindow();
                // 16 = light navigation bar, known from Android 8 on and ignored before.
                int dark = android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 16;
                int now = window.getDecorView().getSystemUiVisibility();
                window.getDecorView().setSystemUiVisibility(light ? now | dark : now & ~dark);
                window.getDecorView().setBackgroundColor(top);
                window.setStatusBarColor(top);
                window.setNavigationBarColor(bottom);
            }
        });
        call.resolve();
    }

    /** Saves a text file in Downloads and opens Android's share sheet for it. */
    @PluginMethod
    public void share(final PluginCall call) {
        final String name = call.getString("name", "");
        final String text = call.getString("text", "");
        final String mail = call.getString("mail", "");
        final String subject = call.getString("subject", "");
        if (!name.matches("TripletDash-[A-Za-z0-9-]{1,40}\\.txt") || text.length() > 8000000) {
            call.reject("INVALID");
            return;
        }
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    ContentValues values = new ContentValues();
                    values.put("_display_name", name);
                    values.put("mime_type", "text/plain");
                    final Uri file = getContext().getContentResolver().insert(Uri.parse("content://media/external/downloads"), values);
                    OutputStream out = getContext().getContentResolver().openOutputStream(file);
                    try {
                        out.write(text.getBytes("UTF-8"));
                    } finally {
                        out.close();
                    }
                    final Intent intent = new Intent(Intent.ACTION_SEND);
                    intent.setType("text/plain");
                    intent.putExtra(Intent.EXTRA_STREAM, file);
                    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    if (!mail.isEmpty()) intent.putExtra(Intent.EXTRA_EMAIL, new String[] {mail});
                    if (!subject.isEmpty()) intent.putExtra(Intent.EXTRA_SUBJECT, subject);
                    getActivity().runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            JSObject result = new JSObject();
                            result.put("name", name);
                            try {
                                getActivity().startActivity(Intent.createChooser(intent, null));
                            } catch (RuntimeException ignored) {
                                // The file is still in Downloads.
                            }
                            call.resolve(result);
                        }
                    });
                } catch (Exception error) {
                    call.reject("SHARE_FAILED");
                }
            }
        }, "tripletdash-share").start();
    }

    @Override
    protected void handleOnDestroy() {
        try {
            getContext().unregisterReceiver(receiver);
            getContext().unregisterReceiver(waking);
        } catch (RuntimeException ignored) {
            // Already gone.
        }
    }
}

package nl.tripletdash.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;

/** Opens the app when a car radio has started. Does nothing until the user switches it on. */
public class BootReceiver extends BroadcastReceiver {
    static SharedPreferences choices(Context context) {
        return context.getSharedPreferences("autostart", Context.MODE_PRIVATE);
    }

    static void open(Context context) {
        // Android only lets an app come forward by itself with this permission.
        if (!Settings.canDrawOverlays(context)) return;
        // The screen itself, whichever icon is in use.
        Intent intent = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        intent.setClassName(context, "nl.tripletdash.app.MainActivity");
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        try {
            context.startActivity(intent);
        } catch (RuntimeException ignored) {
            // The radio refuses: the user can still open the app by hand.
        }
    }

    @Override
    public void onReceive(final Context context, Intent intent) {
        String action = String.valueOf(intent.getAction());
        if (!action.equals(Intent.ACTION_BOOT_COMPLETED) && !action.equals("android.intent.action.QUICKBOOT_POWERON")) return;
        if (!choices(context).getBoolean("boot", false)) return;
        final PendingResult result = goAsync();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    // Let the radio finish its own start screen first.
                    Thread.sleep(6000);
                } catch (InterruptedException ignored) {
                    Thread.currentThread().interrupt();
                }
                open(context.getApplicationContext());
                result.finish();
            }
        }, "tripletdash-boot").start();
    }
}

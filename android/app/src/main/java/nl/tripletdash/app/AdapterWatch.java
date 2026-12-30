package nl.tripletdash.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Wakes up now and then while the app is in the background with an adapter connected. */
public class AdapterWatch extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        Radio radio = Radio.current;
        if (radio != null) radio.look();
    }
}

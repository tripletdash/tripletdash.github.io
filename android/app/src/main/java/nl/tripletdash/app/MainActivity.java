package nl.tripletdash.app;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
 public void onCreate(android.os.Bundle state){registerPlugin(Radio.class);registerPlugin(CarScreen.class);registerPlugin(CarNav.class);super.onCreate(state);}
}


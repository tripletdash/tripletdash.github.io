package nl.tripletdash.app;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
 public void onCreate(android.os.Bundle state){
  registerPlugin(Radio.class);registerPlugin(WifiRadio.class);registerPlugin(CarScreen.class);registerPlugin(CarNav.class);registerPlugin(Updates.class);super.onCreate(state);
  // The screens never go online. Only Updates.java does, after the user asked for it.
  if(getBridge()!=null)getBridge().getWebView().getSettings().setBlockNetworkLoads(true);
 }
}

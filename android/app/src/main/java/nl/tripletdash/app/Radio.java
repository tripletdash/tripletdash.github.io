package nl.tripletdash.app;

import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.*;
import android.os.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.util.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name="Radio", permissions={
 @Permission(alias="modern",strings={"android.permission.BLUETOOTH_SCAN","android.permission.BLUETOOTH_CONNECT"}),
 @Permission(alias="old",strings={"android.permission.ACCESS_FINE_LOCATION"})})
public class Radio extends Plugin {
 private final Handler timer=new Handler(Looper.getMainLooper());
 private BluetoothAdapter adapter;
 private ScanCallback scan;
 private BroadcastReceiver receiver;
 private BluetoothGatt gatt;
 private BluetoothGattCharacteristic tx,rx;
 private BluetoothSocket socket;
 private final StringBuilder data=new StringBuilder();
 private String state="idle", detail="";
 private int epoch;
 private boolean busy;
 private final Map<String,BluetoothDevice> devices=new LinkedHashMap<>();
 private String permission(){return Guard.permission(Build.VERSION.SDK_INT);}
 @PluginMethod public void search(PluginCall c){
  if(getPermissionState(permission())!=PermissionState.GRANTED) requestPermissionForAlias(permission(),c,"authorized");
  else authorized(c);
 }
 @PermissionCallback private synchronized void authorized(PluginCall c){
  if(getPermissionState(permission())!=PermissionState.GRANTED){c.reject("Bluetooth-scan geweigerd");return;}
  close();
  try{
   adapter=getContext().getSystemService(BluetoothManager.class).getAdapter();
   if(adapter==null||!adapter.isEnabled())throw new IOException("Zet Bluetooth aan");
   devices.clear();
   int n=epoch;
   boolean ble=c.getBoolean("ble",true);
   for(BluetoothDevice d:adapter.getBondedDevices())
    if(ble?d.getType()!=1:d.getType()!=2)found(n,d);
   state="scan";
   if(ble){
    scan=new ScanCallback(){
     public void onScanResult(int type,ScanResult r){found(n,r.getDevice());}
     public void onScanFailed(int code){fail(n,"BLE scan "+code);}
    };
    adapter.getBluetoothLeScanner().startScan(scan);
   }else{
    receiver=new BroadcastReceiver(){public void onReceive(Context x,Intent i){
     if(BluetoothDevice.ACTION_FOUND.equals(i.getAction()))found(n,i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE));
    }};
    IntentFilter f=new IntentFilter(BluetoothDevice.ACTION_FOUND);
    if(Build.VERSION.SDK_INT>=33)getContext().registerReceiver(receiver,f,Context.RECEIVER_EXPORTED);
    else getContext().registerReceiver(receiver,f);
    if(!adapter.startDiscovery())detail="Alleen gekoppelde apparaten";
   }
   timer.postDelayed(()->{synchronized(this){if(epoch==n){stopScan();state="select";}}},11000);
   c.resolve();
  }catch(Exception e){close();c.reject(e.toString());}
 }
 private synchronized void found(int n,BluetoothDevice d){
  if(n==epoch&&d!=null&&devices.size()<100)devices.put(d.getAddress(),d);
 }
 private void stopScan(){
  try{if(scan!=null)adapter.getBluetoothLeScanner().stopScan(scan);}catch(Exception ignored){}
  scan=null;
  if(receiver!=null){
   try{getContext().unregisterReceiver(receiver);}catch(Exception ignored){}
   try{adapter.cancelDiscovery();}catch(Exception ignored){}
   receiver=null;
  }
 }
 private synchronized void close(){
  epoch++;stopScan();Guard.reset();
  try{if(socket!=null)socket.close();}catch(Exception ignored){}
  try{if(gatt!=null)gatt.close();}catch(Exception ignored){}
  socket=null;gatt=null;tx=rx=null;busy=false;data.setLength(0);state="idle";detail="";
 }
 private synchronized void fail(int n,String why){if(n==epoch){close();state="error";detail=why;}}
 private synchronized void append(int n,byte[] b,int len){
  if(n!=epoch)return;
  if(data.length()+len>65536){fail(n,"RX overflow");return;}
  data.append(new String(b,0,len,StandardCharsets.US_ASCII));
 }
 @PluginMethod public synchronized void open(PluginCall c){
  close();int n=epoch;
  try{
   BluetoothDevice d=devices.get(c.getString("id"));
   if(d==null)throw new IOException("Zoek opnieuw");
   state="connecting";
   if(c.getBoolean("ble",true))gatt=d.connectGatt(getContext(),false,new Listener(n),BluetoothDevice.TRANSPORT_LE);
   else{
    BluetoothSocket s=d.createRfcommSocketToServiceRecord(UUID.fromString("00001101-0000-1000-8000-00805f9b34fb"));
    socket=s;
    new Thread(()->{
     try{
      s.connect();InputStream in=s.getInputStream();
      synchronized(this){if(epoch!=n)return;state="ready";detail="RFCOMM SPP";}
      byte[] b=new byte[2048];int count;
      while((count=in.read(b))>=0)append(n,b,count);
      fail(n,"EOF");
     }catch(Exception e){fail(n,e.toString());}
    }).start();
   }
   c.resolve();
  }catch(Exception e){fail(n,e.toString());c.reject(e.toString());}
 }
 private class Listener extends BluetoothGattCallback {
  final int n;
  Listener(int n){this.n=n;}
  public void onConnectionStateChange(BluetoothGatt g,int s,int st){
   synchronized(Radio.this){
    if(n!=epoch)return;
    try{if(s!=0||st!=2||!g.discoverServices())fail(n,"GATT "+s+"/"+st);}
    catch(Exception e){fail(n,e.toString());}
   }
  }
  public void onServicesDiscovered(BluetoothGatt g,int s){
   synchronized(Radio.this){
    if(n!=epoch)return;
    try{
     if(s!=0)throw new IOException("Discovery "+s);
     int best=-1;
     for(BluetoothGattService svc:g.getServices()){
      String id=svc.getUuid().toString();
      if(!(id.startsWith("000018f0")||id.startsWith("0000fff0")||id.startsWith("0000ffe0")||id.startsWith("6e400001")||id.startsWith("e7810a71")))continue;
      for(BluetoothGattCharacteristic r:svc.getCharacteristics())
       for(BluetoothGattCharacteristic w:svc.getCharacteristics()){
        if((r.getProperties()&48)==0||(w.getProperties()&12)==0)continue;
        int score=(r.getUuid().toString().startsWith("0000fff1")?2:0)+(w.getUuid().toString().startsWith("0000fff2")?2:0)+(r!=w?1:0);
        if(score>best){best=score;tx=w;rx=r;}
       }
     }
     if(rx==null||!g.setCharacteristicNotification(rx,true))throw new IOException("Geen BLE UART");
     BluetoothGattDescriptor desc=rx.getDescriptor(UUID.fromString("00002902-0000-1000-8000-00805f9b34fb"));
     desc.setValue((rx.getProperties()&16)!=0?new byte[]{1,0}:new byte[]{2,0});
     detail="RX "+rx.getUuid()+" TX "+tx.getUuid();
     if(!g.writeDescriptor(desc))throw new IOException("CCCD");
    }catch(Exception e){fail(n,e.toString());}
   }
  }
  public void onDescriptorWrite(BluetoothGatt g,BluetoothGattDescriptor d,int s){
   synchronized(Radio.this){if(n==epoch){if(s==0){g.requestConnectionPriority(BluetoothGatt.CONNECTION_PRIORITY_HIGH);state="ready";}else fail(n,"Notify "+s);}}
  }
  public void onCharacteristicWrite(BluetoothGatt g,BluetoothGattCharacteristic ch,int s){
   synchronized(Radio.this){if(n==epoch){busy=false;if(s!=0)fail(n,"Write "+s);}}
  }
  public void onCharacteristicChanged(BluetoothGatt g,BluetoothGattCharacteristic ch){
   synchronized(Radio.this){if(n==epoch&&ch==rx){byte[] b=ch.getValue();append(n,b,b.length);}}
  }
 }
 @PluginMethod public synchronized void send(PluginCall c){
  String x=c.getString("cmd");
  if(!state.equals("ready")||busy||!Guard.permit(x,c.getString("clear"))){c.reject("Geblokkeerd of bezig");return;}
  byte[] bytes=(x.equals(" ")?x:x+"\r").getBytes(StandardCharsets.US_ASCII);
  try{
   if(socket!=null){
    BluetoothSocket s=socket;int n=epoch;busy=true;
    new Thread(()->{try{s.getOutputStream().write(bytes);synchronized(this){if(epoch==n)busy=false;}}catch(Exception e){fail(n,e.toString());}}).start();
   }
   else{
    tx.setWriteType((tx.getProperties()&BluetoothGattCharacteristic.PROPERTY_WRITE)!=0?BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT:BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE);tx.setValue(bytes);
    busy=true;if(!gatt.writeCharacteristic(tx))throw new IOException("GATT busy");
   }
   c.resolve();
  }catch(Exception e){fail(epoch,e.toString());c.reject(e.toString());}
 }
 @PluginMethod public synchronized void poll(PluginCall c){
  JSObject o=new JSObject(),list=new JSObject();
  try{
   if(state.equals("scan")||state.equals("select"))for(BluetoothDevice d:devices.values())
    list.put(d.getAddress(),String.valueOf(d.getName()));
   o.put("devices",list);o.put("state",state);o.put("detail",detail);o.put("busy",busy);
   o.put("data",data.toString());data.setLength(0);c.resolve(o);
  }catch(Exception e){c.reject(e.toString());}
 }
 @PluginMethod public void stop(PluginCall c){close();c.resolve();}
 @PluginMethod public void exportLog(PluginCall c){
  try{
   boolean json=c.getBoolean("json",false);
   ContentValues v=new ContentValues();String name="TripletDash-"+System.currentTimeMillis()+(json?".json":".txt");
   v.put("_display_name",name);v.put("mime_type",json?"application/json":"text/plain");
   ContentResolver r=getContext().getContentResolver();
   android.net.Uri u=r.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,v);
   try(OutputStream out=r.openOutputStream(u)){out.write(c.getString("text","").getBytes(StandardCharsets.UTF_8));}
   JSObject o=new JSObject();o.put("name",name);c.resolve(o);
  }catch(Exception e){c.reject(e.toString());}
 }
 protected void handleOnDestroy(){close();}
}

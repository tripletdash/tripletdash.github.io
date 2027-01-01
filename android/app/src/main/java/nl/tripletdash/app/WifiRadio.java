package nl.tripletdash.app;

import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

/** WiFi adapter over a plain TCP socket. Same five methods as Radio, so the app above it does not change.
 *  The socket is native here; the webview stays offline (MainActivity blocks its network loads). Every command still passes Guard. */
@CapacitorPlugin(name="WifiRadio")
public class WifiRadio extends Plugin {
 private Socket socket;
 private OutputStream out;
 private final StringBuilder data=new StringBuilder();
 private String state="idle", detail="", host="";
 private int epoch;
 private boolean busy;

 // No scan: a WiFi adapter is a fixed host:port the user types. search() only moves to the select state.
 @PluginMethod public synchronized void search(PluginCall c){
  close();state="select";
  c.resolve();
 }

 private synchronized void close(){
  epoch++;
  try{if(socket!=null)socket.close();}catch(Exception ignored){}
  socket=null;out=null;busy=false;data.setLength(0);state="idle";detail="";
 }

 private synchronized void fail(int n,String why){if(n==epoch){close();state="error";detail=why;}}

 private synchronized void append(int n,byte[] b,int len){
  if(n!=epoch)return;
  if(data.length()+len>65536){fail(n,"RX overflow");return;}
  data.append(new String(b,0,len,StandardCharsets.US_ASCII));
 }

 // id is "host:port". Most WiFi adapters answer on 35000; a plain host uses that default.
 @PluginMethod public synchronized void open(PluginCall c){
  close();int n=epoch;
  try{
   String id=c.getString("id");
   if(id==null||id.isEmpty())throw new IOException("Vul host:poort in");
   int colon=id.lastIndexOf(':');
   host=colon>0?id.substring(0,colon):id;
   int port=colon>0?Integer.parseInt(id.substring(colon+1)):35000;
   state="connecting";
   new Thread(()->{
    Socket s=new Socket();
    try{
     s.connect(new InetSocketAddress(host,port),10000);
     s.setTcpNoDelay(true);
     InputStream in=s.getInputStream();OutputStream o=s.getOutputStream();
     synchronized(this){if(n!=epoch){s.close();return;}socket=s;out=o;state="ready";detail="TCP "+host+":"+port;}
     byte[] b=new byte[2048];int count;
     while((count=in.read(b))>=0)append(n,b,count);
     fail(n,"EOF");
    }catch(Exception e){try{s.close();}catch(Exception ignored){}fail(n,e.toString());}
   }).start();
   c.resolve();
  }catch(Exception e){fail(n,e.toString());c.reject(e.toString());}
 }

 @PluginMethod public synchronized void send(PluginCall c){
  String x=c.getString("cmd");
  if(!state.equals("ready")||busy||!Guard.permit(x,c.getString("clear"))){c.reject("Geblokkeerd of bezig");return;}
  byte[] bytes=(x.equals(" ")?x:x+"\r").getBytes(StandardCharsets.US_ASCII);
  try{
   OutputStream o=out;int n=epoch;busy=true;
   new Thread(()->{try{o.write(bytes);o.flush();synchronized(this){if(epoch==n)busy=false;}}catch(Exception e){fail(n,e.toString());}}).start();
   c.resolve();
  }catch(Exception e){fail(epoch,e.toString());c.reject(e.toString());}
 }

 @PluginMethod public synchronized void poll(PluginCall c){
  JSObject o=new JSObject(),list=new JSObject();
  o.put("devices",list);o.put("state",state);o.put("detail",detail);o.put("busy",busy);
  o.put("data",data.toString());data.setLength(0);c.resolve(o);
 }

 @PluginMethod public void stop(PluginCall c){close();c.resolve();}
 protected void handleOnDestroy(){close();}
}

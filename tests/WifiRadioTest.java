package nl.tripletdash.app;
import com.getcapacitor.*;
import java.io.*;
import java.net.*;
/** Runs the real WifiRadio.java against a tiny local TCP server that answers like an adapter. */
public class WifiRadioTest {
 static WifiRadio r;
 static void ok(boolean b,String what){if(!b)throw new AssertionError(what);}
 static JSObject poll(){PluginCall c=new PluginCall();r.poll(c);return c.out;}
 static String state(){return (String)poll().get("state");}
 static JSObject settle(long ms)throws Exception{for(long t=System.nanoTime()+ms*1000000;System.nanoTime()<t;){JSObject o=poll();if(!o.get("state").equals("connecting"))return o;Thread.sleep(5);}return poll();}

 /** One connection: reads whatever the adapter sends and echoes "OK\r>" to every line it receives. */
 static ServerSocket serve(final boolean echo)throws Exception{
  final ServerSocket server=new ServerSocket(0,1,InetAddress.getByName("127.0.0.1"));
  new Thread(()->{
   try(Socket s=server.accept()){
    InputStream in=s.getInputStream();OutputStream out=s.getOutputStream();
    byte[] b=new byte[256];int n;
    while((n=in.read(b))>=0)if(echo){out.write("OK\r>".getBytes());out.flush();}
   }catch(Exception ignored){}
  }).start();
  return server;
 }
 static void open(ServerSocket server){PluginCall c=new PluginCall().with("id","127.0.0.1:"+server.getLocalPort());r.open(c);ok(c.error==null,"open: "+c.error);}

 public static void main(String[] x)throws Exception{
  JSObject o;
  // No scan: search just says "select", no devices.
  r=new WifiRadio();r.search(new PluginCall());ok(state().equals("select")&&((JSObject)poll().get("devices")).isEmpty(),"search has nothing to scan");

  // Connect to a local server, send a command, read the answer, then the guard still applies.
  ServerSocket server=serve(true);open(server);o=settle(3000);
  ok(o.get("state").equals("ready")&&((String)o.get("detail")).startsWith("TCP 127.0.0.1:"),"connected "+o);
  r.send(new PluginCall().with("cmd","ATZ"));Thread.sleep(200);ok(((String)poll().get("data")).contains("OK"),"answer");
  PluginCall bad=new PluginCall().with("cmd","ATSH123");r.send(bad);ok(bad.error!=null,"guard still in place");
  r.stop(new PluginCall());ok(state().equals("idle"),"closed");
  server.close();

  // A plain host with no port uses 35000 by default: nothing there, so it ends in error, not a crash.
  r=new WifiRadio();r.open(new PluginCall().with("id","127.0.0.1"));o=settle(12000);ok(o.get("state").equals("error"),"default port, no server "+o);

  // Empty address is rejected at once.
  r=new WifiRadio();PluginCall e=new PluginCall();r.open(e);ok(e.error!=null,"empty address rejected");

  // Stopped while still connecting: the late connection does not come back as ready.
  r=new WifiRadio();ServerSocket slow=new ServerSocket(0,1,InetAddress.getByName("127.0.0.1"));
  open(slow);r.stop(new PluginCall());Thread.sleep(300);ok(state().equals("idle"),"stopped while connecting");
  slow.close();

  System.out.println("PASS WifiRadio: TCP connect, send and read, guard in place, default port, stop while connecting");System.exit(0);
 }
}

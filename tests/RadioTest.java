package nl.tripletdash.app;
import android.bluetooth.*;
import android.os.*;
import com.getcapacitor.*;
/** Runs the real Radio.java against the stand-in in radio-fakes.txt. */
public class RadioTest {
 static Radio r;static BluetoothDevice d;
 static void ok(boolean b,String what){if(!b)throw new AssertionError(what);}
 static JSObject poll(){PluginCall c=new PluginCall();r.poll(c);return c.out;}
 static String state(){return (String)poll().get("state");}
 static void fresh(String works,boolean ble){
  if(r!=null)r.handleOnDestroy();
  BluetoothAdapter.bonded.clear();d=new BluetoothDevice();d.works=works;BluetoothAdapter.bonded.add(d);BluetoothGatt.calls.setLength(0);SystemClock.ahead=0;
  r=new Radio();r.load();r.search(new PluginCall().with("ble",ble));
 }
 static void open(boolean ble,boolean tidy){PluginCall c=new PluginCall().with("id","AA").with("ble",ble);if(tidy)c.with("tidy",true);r.open(c);ok(c.error==null,"open: "+c.error);}
 static JSObject settle(long ms)throws Exception{for(long t=System.nanoTime()+ms*1000000;System.nanoTime()<t;){JSObject o=poll();if(!o.get("state").equals("connecting"))return o;Thread.sleep(5);}return poll();}
 public static void main(String[] x)throws Exception{
  Handler.speed=.02;Radio.FIRST=160;Radio.NEXT=100;Radio.PAIRING=560;JSObject o;
  // The normal way works: exactly one attempt, same text in the log as before, commands and answers.
  fresh("1",false);open(false,true);o=settle(3000);ok(o.get("state").equals("ready")&&o.get("detail").equals("RFCOMM SPP"),"normal "+o);ok(d.tried.toString().equals("[1]"),"one attempt");
  r.send(new PluginCall().with("cmd","ATZ"));Thread.sleep(80);ok(poll().get("data").equals("OK\r>"),"answer");
  PluginCall bad=new PluginCall().with("cmd","ATSH123");r.send(bad);ok(bad.error!=null,"guard still in place");
  r.stop(new PluginCall());ok(state().equals("idle")&&BluetoothSocket.open==0,"closed");
  // The first way is refused, a later one works.
  for(String way:new String[]{"2","3"}){fresh(way,false);open(false,true);o=settle(5000);ok(o.get("state").equals("ready")&&o.get("detail").equals("RFCOMM SPP "+way),"way "+way+" "+o);ok(d.tried.size()==Integer.parseInt(way),"in order");}
  // Nothing works: the first error, once.
  fresh("no",false);open(false,true);o=settle(5000);ok(o.get("state").equals("error")&&((String)o.get("detail")).contains("read failed"),"refused "+o);ok(d.tried.toString().equals("[1, 2, 3]"),"three ways");
  // An adapter that never answers: it does not wait forever.
  fresh("hang",false);open(false,true);o=settle(6000);ok(o.get("state").equals("error"),"hanging "+o);
  // One that does not even let go when closed: the next way still gets its turn.
  fresh("stuck",false);open(false,true);o=settle(6000);ok(o.get("state").equals("error")&&d.tried.size()==3&&((String)o.get("detail")).contains("timeout"),"stuck "+o);
  // Not paired: only the normal way, so Android asks for the code once.
  fresh("no",false);d.bond=10;open(false,true);o=settle(3000);ok(o.get("state").equals("error")&&d.tried.size()==1,"not paired");
  // Stopped or replaced while connecting: the old attempt never comes back.
  fresh("hang",false);open(false,true);Thread.sleep(60);r.stop(new PluginCall());Thread.sleep(1300);ok(state().equals("idle")&&d.tried.size()==1,"stopped");
  // The copy of the previous version does not ask for any of this: one attempt, close only.
  fresh("no",false);open(false,false);o=settle(3000);ok(o.get("state").equals("error")&&d.tried.toString().equals("[1]"),"previous version");
  fresh("1",true);open(true,false);r.stop(new PluginCall());ok(BluetoothGatt.calls.toString().equals("close "),"previous version BLE");
  // BLE says goodbye, and Classic waits a moment after it.
  fresh("1",true);open(true,true);r.stop(new PluginCall());ok(BluetoothGatt.calls.toString().equals("disconnect close "),"goodbye");
  r.search(new PluginCall().with("ble",false));open(false,true);Thread.sleep(700);ok(state().equals("connecting")&&d.tried.isEmpty(),"waits");ok(settle(3000).get("state").equals("ready"),"then connects");
  // Frozen for eleven minutes while connected: let go, by the alarm or at the first look.
  r.handleOnStop();ok(android.app.AlarmManager.set>0,"alarm");SystemClock.ahead=5*60000;r.look();ok(BluetoothSocket.open==1,"five minutes is fine");
  poll();SystemClock.ahead=17*60000;new AdapterWatch().onReceive(null,null);ok(BluetoothSocket.open==0,"let go");o=poll();ok(o.get("state").equals("error")&&o.get("detail").equals("SLEPT"),"reason");
  r.handleOnStart();ok(android.app.AlarmManager.set==0,"alarm off");
  fresh("1",false);open(false,true);settle(3000);SystemClock.ahead=11*60000;ok(poll().get("detail").equals("SLEPT"),"at the first look");
  fresh("1",false);open(false,false);settle(3000);SystemClock.ahead=60*60000;ok(state().equals("ready"),"previous version keeps the connection");
  System.out.println("PASS Radio: Classic in three ways, time limit, BLE goodbye, sleeping phone, previous version unchanged");System.exit(0);
 }
}

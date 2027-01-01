package nl.tripletdash.app;
import java.net.URL;
/** Runs the real Release.java. Needs org.json; with an extra argument it also fetches one real release. */
public class ReleaseTest {
 static void ok(boolean b,String what){if(!b)throw new AssertionError(what);}
 static String row(String v,String extra,String url,String digest,int size){
  return "{\"tag_name\":\"v"+v+"\","+extra+"\"assets\":[{\"browser_download_url\":\""+url+"\",\"digest\":\""+digest+"\",\"size\":"+size+"}]}";
 }
 static String good(String v){return "https://github.com/"+Release.REPO+"/releases/download/v"+v+"/TripletDash-"+v+".apk";}
 public static void main(String[] x)throws Exception{
  String sum="sha256:"+"ab".repeat(32);
  for(String[] p:new String[][]{{"1.0.0-beta.4","1.0.0-beta.3"},{"1.0.0-beta.10","1.0.0-beta.9"},{"1.0.0-rc.1","1.0.0-beta.99"},{"1.0.0","1.0.0-rc.6"},{"1.0.1","1.0.0"},{"1.1.0-beta.1","1.0.9"}}){ok(Release.newer(p[0],p[1]),p[0]);ok(!Release.newer(p[1],p[0]),p[1]);ok(!Release.newer(p[0],p[0]),p[0]);}
  for(String bad:new String[]{"","1.0","1.0.0-beta","1.0.0 ","../1.0.0","99999.0.0",null,"1.0.0-beta.4/x"})ok(!Release.newer(bad,"0.0.1"),""+bad);
  String list="["+row("1.0.0-beta.4","",good("1.0.0-beta.4"),sum,9)+","+row("1.0.0-beta.6","\"draft\":true,",good("1.0.0-beta.6"),sum,9)+","+row("1.0.0-beta.5","",good("1.0.0-beta.5"),sum,9)+"]";
  Release r=Release.newest(list,"1.0.0-beta.3");ok(r.version.equals("1.0.0-beta.5")&&r.size==9&&r.sha256.length()==64,"newest");ok(Release.newest(list,"1.0.0-beta.5")==null,"up to date");
  // Another address, no checksum, or far too large: not offered.
  ok(Release.newest("["+row("2.0.0","","https://example.com/TripletDash-2.0.0.apk",sum,9)+","+row("2.0.1","",good("2.0.1"),"null",9)+","+row("2.0.2","",good("2.0.2"),sum,Release.LARGEST+1)+"]","1.0.0")==null,"refused");
  for(String u:new String[]{"http://github.com/a","https://github.com.example.com/","https://github.com@example.com/","https://example.com/","https://githubusercontent.com.nl/","https://github.com:8443/"})ok(!Release.trusted(new URL(u)),u);
  for(String u:new String[]{"https://api.github.com/x","https://github.com/x","https://release-assets.githubusercontent.com/x"})ok(Release.trusted(new URL(u)),u);
  if(x.length>0){
   int size=Integer.parseInt(x[1]);java.io.File f=java.io.File.createTempFile("release",".apk");int[] last={0};
   Release.newest("["+row(x[0],"",good(x[0]),"sha256:"+x[2],size)+"]","0.0.1").fetch(f,p->last[0]=p);ok(f.length()==size&&last[0]==100,"download");
   try{Release.newest("["+row(x[0],"",good(x[0]),sum,size)+"]","0.0.1").fetch(f,p->{});ok(false,"checksum");}catch(SecurityException e){ok(e.getMessage().equals("checksum"),""+e);}
   System.out.println("PASS real download");
  }
  System.out.println("PASS updates: versions, addresses, checksum");
 }
}

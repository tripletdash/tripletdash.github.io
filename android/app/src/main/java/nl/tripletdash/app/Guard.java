package nl.tripletdash.app;
/** Every adapter command passes here, whatever the web interface asks for. */
final class Guard {
 // Diagnostic request and response addresses, as answered by an i-MiEV HA3W of 2011.
 private static final String PAIRS="751752 761762 755756 765766 771772 7A07A1 782783 784785 796797 622484 "
  +"61E61F 62E62F 63E63F 64E64F 65E65F 66E66F 67E67F 68E68F 69E69F 6AE6AF 6BE6BF 6CE6CF ";
 // No brakes, steering, airbag or cell monitoring units.
 private static final String CLEARABLE="751 761 755 765 771 7A0 782 ";
 private static String header="",filter="";
 private static boolean read,session;
 static String permission(int api){return api>=31?"modern":"old";}
 static boolean allowed(String x){
  return x!=null&&x.matches("ST(I|M|FCP|FAP[0-7][0-9A-F]{2},7FF)| |AT(Z|I|E0|L0|S0|H1|SP6|CSM1|CAF0|RV|MA|CRA[0-7][0-9A-F]{2}|CM(7(F[0F]|C0|DF)|09E|080)|CF[0-7][0-9A-F]{2})");
 }
 static synchronized void reset(){header=filter="";read=session=false;}
 /** Clearing needs, on one ECU and in this order: read, diagnostic session, explicit target. */
 static synchronized boolean permit(String x,String clear){
  if(allowed(x)){
   if(x.startsWith("ATCRA"))filter=x.substring(5);
   if(x.startsWith("ATCF")||x.startsWith("ATCM"))filter="";
   if(x.equals("ATZ")||x.equals("ATMA")||x.equals("STM")){header="";read=session=false;}
   return true;
  }
  if(x==null)return false;
  if(x.matches("AT(CAF1|AT0|STFF|FCSD300000|FCSM[01])"))return true;
  if(x.matches("ATSH[0-9A-F]{3}")){
   String id=x.substring(4);
   if(!(" "+PAIRS).contains(" "+id))return false;
   header=id;read=session=false;return true;
  }
  if(header.isEmpty())return false;
  if(x.equals("ATFCSH"+header))return true;
  if(!(" "+PAIRS).contains(" "+header+filter+" "))return false;
  if(x.equals("1800FF00")){read=true;return true;}
  if(x.equals("1092")){session=true;return true;}
  if(x.equals("1081")){session=false;return true;}
  if(x.equals("1A87"))return true;
  // The battery computer's own figures, such as the measured capacity. Reading only, and only there.
  if(x.equals("2101"))return header.equals("761");
  if(!x.equals("14FF00")||!read||!session||!header.equals(clear)||!CLEARABLE.contains(header+" "))return false;
  read=session=false;return true;
 }
}

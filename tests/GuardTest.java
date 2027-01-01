package nl.tripletdash.app;
public class GuardTest {
 public static void main(String[] args){
  for(String c:new String[]{"2124","ATSH751","14FFFFFF","1800FF","1902FF","2F","3101","2701","ATSH761","ATSH285","285#01","01","04","0105","220100","ATCF800","ATCF7500","ATCM000","ATCM09F","ATCM081","ATCM08","ATCM700","STMA","ATCRAFFF","ATZ\r04","ATZ\n","ATCSM0","STPX","ATFCSM1","ATMA\r",""})
   if(Guard.allowed(c))throw new AssertionError(c);
  for(String c:new String[]{"ATCRA373","ATCM7F0","ATCF6E0","ATCF230","ATCF400","ATCF373","ATCM7C0","ATCM7DF","ATCM09E","ATCM080","ATCF000","ATCF012","ATCF200","ATCF384","ATMA","STFAP6E1,7FF","ATCSM1","STM"," ","STFCP","ATI","STI"})
   if(!Guard.allowed(c))throw new AssertionError(c);
  for(int api=29;api<=37;api++)if(!Guard.permission(api).equals(api<31?"old":"modern"))throw new AssertionError(api);
  System.out.println("PASS Java: 28 refused, 20 allowed, permission choice API 29-37");
  // No request without an address, no unknown address, no other service.
  Guard.reset();
  for(String x:"1800FF00,14FF00,1092,ATSH7E0,ATSH01C,ATSH7DF,ATSH75".split(","))if(Guard.permit(x,"751"))throw new AssertionError(x);
  step("ATSH751",null,true);step("1800FF00",null,false);
  step("ATCRA762",null,true);step("1800FF00",null,false);
  step("ATCRA752",null,true);step("ATFCSH761",null,false);step("ATFCSH751",null,true);
  for(String x:"04,14FFFF,14FF0000,3E00,1101,2EF190,2701,3000,31FF,3B90,1902FF,18000000,1085,ATSP5,ATPP0CSV00,ATCSM0,14FF00\r04".split(","))step(x,"751",false);
  // Clear order: read, session, matching target, once.
  step("14FF00","751",false);step("1800FF00",null,true);step("14FF00","751",false);
  step("1092",null,true);step("14FF00",null,false);step("14FF00","761",false);
  step("14FF00","751",true);step("14FF00","751",false);
  // A return to monitoring or another ECU cancels the permission.
  step("1800FF00",null,true);step("1092",null,true);step("ATMA",null,true);step("14FF00","751",false);
  for(String[] e:new String[][]{{"784","785"},{"796","797"},{"622","484"},{"61E","61F"}}){
   step("ATSH"+e[0],null,true);step("ATCRA"+e[1],null,true);step("1800FF00",null,true);step("1092",null,true);
   step("14FF00",e[0],false);
  }
  // The measured capacity: only at the battery computer, with its own answer address.
  step("ATSH761",null,true);step("2101",null,false);step("ATCRA762",null,true);step("2101",null,true);step("2102",null,false);step("210100",null,false);
  step("ATSH751",null,true);step("ATCRA752",null,true);step("2101",null,false);
  System.out.println("PASS diagnostic guard");
 }
 static void step(String x,String clear,boolean expected){
  if(Guard.permit(x,clear)!=expected)throw new AssertionError(x+" "+clear);
 }
}

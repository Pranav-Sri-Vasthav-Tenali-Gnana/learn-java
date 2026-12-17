// title: String is immutable, StringBuilder is not
// Every String operation makes a new String. A StringBuilder changes its own buffer in place.
String s = "a";
String t = s;
s = s + "b";               // a new String; t still points to "a"
StringBuilder sb = new StringBuilder("a");
StringBuilder alias = sb;
sb.append("b");            // the one buffer changes; alias sees it
System.out.println(s + " " + t + " " + sb + " " + alias);

// title: String pool, == and equals
// Literals with the same text share one pooled String; new String always makes another object.
String s1 = "java";
String s2 = "java";
String s3 = new String("java");
String s4 = s3.intern();
System.out.println(s1 == s2);
System.out.println(s1 == s3);
System.out.println(s1.equals(s3));
System.out.println(s1 == s4);

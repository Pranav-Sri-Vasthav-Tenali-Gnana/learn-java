// Downloads the pinned library jars that Spring / servlet lesson code is verified against into tools/.libs (git-ignored).
// Code blocks and questions with `lib: true` are compiled and run with these on the class path (tools/verify-java.mjs).
//   node tools/libs.mjs        downloads what is missing, checks each file against Maven Central's SHA-1
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const DIR = join(dirname(fileURLToPath(import.meta.url)), '.libs');
const SPRING = '7.1.1', TOMCAT = '11.0.30';
export const JARS = [
  ...['context', 'beans', 'core', 'expression', 'aop', 'web'].map(a => `org.springframework:spring-${a}:${SPRING}`),
  'org.springframework.boot:spring-boot:4.2.1',
  'commons-logging:commons-logging:1.4.0', 'io.micrometer:micrometer-observation:1.18.1', 'io.micrometer:micrometer-commons:1.18.1',
  'org.jspecify:jspecify:1.0.1', 'jakarta.annotation:jakarta.annotation-api:3.0.0', 'jakarta.inject:jakarta.inject-api:2.0.1.MR',
  'jakarta.validation:jakarta.validation-api:3.1.1', 'org.hibernate.validator:hibernate-validator:9.2.0.Final',
  'org.hibernate.accessor:hibernate-accessor:0.1.0', 'org.jboss.logging:jboss-logging:3.6.3.Final', 'com.fasterxml:classmate:1.8.0',
  ...['core', 'el', 'jasper'].map(a => `org.apache.tomcat.embed:tomcat-embed-${a}:${TOMCAT}`), 'org.eclipse.jdt:ecj:3.47.0',
  'org.thymeleaf:thymeleaf:3.1.7.RELEASE', 'org.attoparser:attoparser:2.0.10.RELEASE', 'org.unbescape:unbescape:1.1.8.RELEASE',
  'org.slf4j:slf4j-api:2.0.20', 'org.slf4j:slf4j-nop:2.0.20',
];
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(DIR, { recursive: true });
  let got = 0, bad = 0;
  for (const c of JARS) {
    const [g, a, v] = c.split(':'), file = join(DIR, `${a}-${v}.jar`);
    if (existsSync(file)) continue;
    const url = `https://repo1.maven.org/maven2/${g.replace(/\./g, '/')}/${a}/${v}/${a}-${v}.jar`;
    const [r, s] = await Promise.all([fetch(url), fetch(url + '.sha1')]);
    if (!r.ok || !s.ok) { bad++; console.log(c, r.status, s.status); continue; }
    const buf = Buffer.from(await r.arrayBuffer()), want = (await s.text()).trim().split(/\s/)[0];
    if (createHash('sha1').update(buf).digest('hex') !== want) { bad++; console.log(c, 'SHA-1 mismatch'); continue; }
    writeFileSync(file, buf); got++;
  }
  console.log(`libs: ${JARS.length} jars pinned, ${got} downloaded, ${bad} problems`);
  process.exitCode = bad ? 1 : 0;
}

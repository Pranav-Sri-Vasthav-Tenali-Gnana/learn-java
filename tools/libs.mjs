// Downloads the pinned library jars that Spring / servlet lesson code is verified against into tools/.libs (git-ignored).
// Code blocks and questions with `lib: true` are compiled and run with these on the class path (tools/verify-java.mjs).
//   node tools/libs.mjs        downloads what is missing, checks each file against Maven Central's SHA-1
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const DIR = join(dirname(fileURLToPath(import.meta.url)), '.libs');
const SPRING = '7.1.1', SEC = '7.2.1', TOMCAT = '11.0.30', BOOT = '4.2.1', AI = '2.1.1';
// Extra folders, added to the class path only when the `lib` text matches (see pick): .libs/boot for 'Spring Boot' and
// 'Spring MVC', .libs/data for 'Spring Data', .libs/jdbc for 'JDBC' or 'JPA', .libs/jpa for 'JPA', .libs/openapi for 'springdoc', .libs/actuator, .libs/mapstruct, .libs/xml, .libs/logback.
export const EXTRA = {
  boot: [
    ...['autoconfigure', 'webmvc', 'tomcat', 'jackson', 'servlet', 'web-server', 'http-converter', 'http-client', 'restclient', 'validation',
      'test', 'test-autoconfigure', 'webmvc-test']
      .map(a => `org.springframework.boot:spring-boot-${a}:${BOOT}`),
    `org.springframework:spring-webmvc:${SPRING}`, `org.springframework:spring-test:${SPRING}`,
    'tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21',
    'org.yaml:snakeyaml:2.7', 'org.hamcrest:hamcrest:3.0', 'org.assertj:assertj-core:3.27.7', `org.springframework.boot:spring-boot-loader-tools:${BOOT}`, 'org.apache.commons:commons-compress:1.27.1', 'commons-io:commons-io:2.16.1', 'org.apache.commons:commons-lang3:3.18.0',
  ],
  actuator: [
    ...['actuator', 'actuator-autoconfigure', 'health', 'micrometer-metrics', 'micrometer-observation'].map(a => `org.springframework.boot:spring-boot-${a}:${BOOT}`),
    'io.micrometer:micrometer-core:1.18.1', 'io.micrometer:micrometer-jakarta9:1.18.1', 'org.hdrhistogram:HdrHistogram:2.2.2',
  ],
  mapstruct: ['org.mapstruct:mapstruct:1.6.3', 'org.mapstruct:mapstruct-processor:1.6.3'],
  xml: ['tools.jackson.dataformat:jackson-dataformat-xml:3.1.9', 'org.codehaus.woodstox:stax2-api:4.2.2', 'com.fasterxml.woodstox:woodstox-core:7.1.1'],
  data: ['org.springframework.data:spring-data-commons:4.2.1', `org.springframework:spring-tx:${SPRING}`],
  jdbc: [`org.springframework:spring-jdbc:${SPRING}`, `org.springframework:spring-tx:${SPRING}`, 'com.h2database:h2:2.5.252'],
  jpa: ['org.springframework.data:spring-data-jpa:4.2.1', `org.springframework:spring-orm:${SPRING}`, 'org.hibernate.orm:hibernate-core:7.4.18.Final',
    'jakarta.persistence:jakarta.persistence-api:3.2.0', 'jakarta.transaction:jakarta.transaction-api:2.0.1', 'org.hibernate.models:hibernate-models:1.1.2',
    'net.bytebuddy:byte-buddy:1.18.17', 'jakarta.xml.bind:jakarta.xml.bind-api:4.0.4', 'org.glassfish.jaxb:jaxb-runtime:4.0.7', 'org.glassfish.jaxb:jaxb-core:4.0.7',
    'org.glassfish.jaxb:txw2:4.0.7', 'com.sun.istack:istack-commons-runtime:4.1.2', 'jakarta.activation:jakarta.activation-api:2.1.4',
    'org.antlr:antlr4-runtime:4.13.2', 'org.aspectj:aspectjweaver:1.9.27', `org.springframework:spring-aspects:${SPRING}`],
  openapi: ['webmvc-api', 'common'].map(a => `org.springdoc:springdoc-openapi-starter-${a}:3.3.0`).concat(
    ['core', 'annotations', 'models'].map(a => `io.swagger.core.v3:swagger-${a}:3.0.0`),
    ['tools.jackson.dataformat:jackson-dataformat-yaml:3.1.9', 'org.snakeyaml:snakeyaml-engine:3.0.1',
      'jakarta.xml.bind:jakarta.xml.bind-api:4.0.4', 'jakarta.activation:jakarta.activation-api:2.1.4']),
  flyway: ['org.flywaydb:flyway-core:12.11.0', 'tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21'],
  liquibase: ['org.liquibase:liquibase-core:5.0.5', 'com.opencsv:opencsv:5.12.0', 'org.apache.commons:commons-lang3:3.18.0', 'commons-io:commons-io:2.16.1', 'org.yaml:snakeyaml:2.7', 'javax.xml.bind:jaxb-api:2.3.1'],
  caffeine: ['com.github.ben-manes.caffeine:caffeine:3.3.1', `org.springframework:spring-context-support:${SPRING}`],
  jcache: ['org.hibernate.orm:hibernate-jcache:7.4.18.Final', 'javax.cache:cache-api:1.1.1', 'com.github.ben-manes.caffeine:jcache:3.3.1', 'com.github.ben-manes.caffeine:caffeine:3.3.1', 'com.typesafe:config:1.4.3'],
  jedis: ['redis.clients:jedis:8.1.0', 'org.apache.commons:commons-pool2:2.13.1', 'org.json:json:20260814', 'com.google.code.gson:gson:2.15.0', 'redis.clients.authentication:redis-authx-core:0.2.0',
    'com.github.fppt:jedis-mock:1.1.22', 'org.luaj:luaj-jse:3.0.1'],
  mongoserver: ['core', 'memory-backend'].map(a => `de.bwaldvogel:mongo-java-server-${a}:1.47.0`)
    .concat(['common', 'buffer', 'resolver', 'transport', 'transport-native-unix-common', 'codec-base', 'handler'].map(a => `io.netty:netty-${a}:4.2.2.Final`)),
  lucene: ['core', 'analysis-common'].map(a => `org.apache.lucene:lucene-${a}:10.6.1`),
  elastic: ['co.elastic.clients:elasticsearch-java:9.6.0', 'co.elastic.clients:elasticsearch-rest5-client:9.6.0', 'jakarta.json:jakarta.json-api:2.1.3', 'org.eclipse.parsson:parsson:1.1.9',
    'tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21'],
  hikari: ['com.zaxxer:HikariCP:7.1.0'],
  redis: ['org.springframework.data:spring-data-redis:4.2.1', 'org.springframework.data:spring-data-keyvalue:4.2.1', 'io.lettuce:lettuce-core:7.8.0.RELEASE', `org.springframework:spring-context-support:${SPRING}`,
    `org.springframework:spring-tx:${SPRING}`, 'org.springframework.data:spring-data-commons:4.2.1', 'tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21'],
  mongo: ['org.springframework.data:spring-data-mongodb:5.2.1', 'org.mongodb:mongodb-driver-sync:5.13.0', 'org.mongodb:mongodb-driver-core:5.13.0', 'org.mongodb:bson:5.13.0', 'org.mongodb:bson-record-codec:5.13.0'],
  security: [...['core', 'config', 'web', 'crypto', 'test'].map(a => `org.springframework.security:spring-security-${a}:${SEC}`),
    ...['security', 'security-test'].map(a => `org.springframework.boot:spring-boot-${a}:${BOOT}`), 'org.bouncycastle:bcprov-jdk18on:1.87'],
  oauth: [...['core', 'jose', 'client', 'resource-server', 'authorization-server'].map(a => `org.springframework.security:spring-security-oauth2-${a}:${SEC}`),
    ...['client', 'resource-server', 'authorization-server'].map(a => `org.springframework.boot:spring-boot-security-oauth2-${a}:${BOOT}`),
    'com.nimbusds:nimbus-jose-jwt:10.9.1', 'com.nimbusds:oauth2-oidc-sdk:11.38.2', 'com.nimbusds:content-type:2.3', 'com.nimbusds:lang-tag:1.7', 'net.minidev:json-smart:2.6.1', 'net.minidev:accessors-smart:2.6.1', 'org.ow2.asm:asm:9.9.1', 'com.github.stephenc.jcip:jcip-annotations:1.0-1'],
  ldap: [`org.springframework.security:spring-security-ldap:${SEC}`, 'org.springframework.ldap:spring-ldap-core:4.2.1', 'com.unboundid:unboundid-ldapsdk:7.0.7', `org.springframework:spring-tx:${SPRING}`],
  webauthn: [`org.springframework.security:spring-security-webauthn:${SEC}`, 'com.webauthn4j:webauthn4j-core:0.31.11.RELEASE', 'tools.jackson.dataformat:jackson-dataformat-cbor:3.1.9'],
  bucket4j: ['com.bucket4j:bucket4j_jdk17-core:8.23.0'],
  pkix: ['org.bouncycastle:bcprov-jdk18on:1.87', 'org.bouncycastle:bcpkix-jdk18on:1.87', 'org.bouncycastle:bcutil-jdk18on:1.87'],
  junit: [...['api', 'params', 'engine'].map(a => `org.junit.jupiter:junit-jupiter-${a}:6.1.3`), ...['commons', 'engine', 'launcher'].map(a => `org.junit.platform:junit-platform-${a}:6.1.3`), 'org.opentest4j:opentest4j:1.3.0', 'org.apiguardian:apiguardian-api:1.1.2'],
  aspectj: ['org.aspectj:aspectjweaver:1.9.27'],
  quartz: ['org.quartz-scheduler:quartz:2.5.2', `org.springframework:spring-context-support:${SPRING}`, `org.springframework:spring-tx:${SPRING}`],
  shedlock: ['spring', 'core', 'provider-inmemory', 'sql-support', 'provider-jdbc-template'].map(a => `net.javacrumbs.shedlock:shedlock-${a}:7.13.0`),
  modulith: ['api', 'core', 'events-api', 'events-core'].map(a => `org.springframework.modulith:spring-modulith-${a}:2.2.0`),
  springretry: ['org.springframework.retry:spring-retry:2.0.13'],
  mockito: ['org.mockito:mockito-core:5.25.0', 'net.bytebuddy:byte-buddy:1.18.17', 'net.bytebuddy:byte-buddy-agent:1.18.17', 'org.objenesis:objenesis:3.6'],
  jsonpath: ['com.jayway.jsonpath:json-path:3.0.0', 'org.skyscreamer:jsonassert:1.5.3', 'com.vaadin.external.google:android-json:0.0.20131108.vaadin1', 'net.minidev:json-smart:2.6.1', 'net.minidev:accessors-smart:2.6.1', 'org.ow2.asm:asm:9.9.1'],
  slices: ['restclient-test', 'data-jpa', 'data-jpa-test', 'jpa', 'jpa-test', 'jdbc', 'jdbc-test', 'hibernate', 'persistence', 'transaction', 'data-commons', 'sql', 'resttestclient'].map(a => `org.springframework.boot:spring-boot-${a}:${BOOT}`),
  wiremock: ['org.wiremock:wiremock-standalone:3.13.3'],
  springai: [...['client-chat', 'model', 'commons', 'template-st', 'vector-store', 'vector-store-advisor', 'rag', 'retry', 'markdown-document-reader', 'autoconfigure-model-chat-client', 'autoconfigure-model-tool', 'autoconfigure-model-chat-memory', 'tool-search-advisor', 'session', 'session-advisor', 'autoconfigure-model-session', 'test']
      .map(a => `org.springframework.ai:spring-ai-${a}:${AI}`),
    ...['jsonschema-generator', 'jsonschema-module-swagger-2', 'jsonschema-module-jackson'].map(a => `com.github.victools:${a}:5.0.0`),
    'com.networknt:json-schema-validator:3.0.8', 'com.ethlo.time:itu:1.14.0', 'io.swagger.core.v3:swagger-annotations-jakarta:2.2.38', 'io.projectreactor:reactor-core:3.9.1', 'org.reactivestreams:reactive-streams:1.0.4',
    'com.knuddels:jtokkit:1.1.0', `org.springframework:spring-messaging:${SPRING}`, 'org.antlr:ST4:4.3.4', 'org.antlr:antlr-runtime:3.5.3', 'org.antlr:antlr4-runtime:4.13.1', 'org.commonmark:commonmark:0.27.1',
    'tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21', 'tools.jackson.dataformat:jackson-dataformat-yaml:3.1.9', 'org.snakeyaml:snakeyaml-engine:3.0.1',
    'io.micrometer:micrometer-core:1.18.1', 'io.micrometer:context-propagation:1.2.1', 'org.hdrhistogram:HdrHistogram:2.2.2'],
  mcp: [...['mcp', 'mcp-core', 'mcp-json-jackson3'].map(a => `io.modelcontextprotocol.sdk:${a}:2.2.1`), ...['mcp', 'mcp-annotations'].map(a => `org.springframework.ai:spring-ai-${a}:${AI}`)],
  langchain4j: ['dev.langchain4j:langchain4j:1.25.0', 'dev.langchain4j:langchain4j-core:1.25.0', 'dev.langchain4j:langchain4j-agentic:1.25.0-beta35', 'com.fasterxml.jackson.core:jackson-annotations:2.23',
    'com.fasterxml.jackson.core:jackson-core:2.23.0', 'com.fasterxml.jackson.core:jackson-databind:2.23.0', 'org.apache.opennlp:opennlp-tools:2.5.13', 'io.smallrye.reactive:mutiny-zero:1.3.1'],
  assertj: ['org.assertj:assertj-core:3.27.7', 'net.bytebuddy:byte-buddy:1.18.17'],
  jqwik: ['net.jqwik:jqwik-api:1.10.2', 'net.jqwik:jqwik-engine:1.10.2', ...['commons', 'engine', 'launcher'].map(a => `org.junit.platform:junit-platform-${a}:1.14.4`), 'org.opentest4j:opentest4j:1.3.0', 'org.apiguardian:apiguardian-api:1.1.2'], // needs JUnit Platform 1.x: never combine with 'JUnit' (6.x)
  archunit: ['com.tngtech.archunit:archunit:1.5.1'],
  jacoco: ['org.jacoco:org.jacoco.core:0.8.16', ...['asm', 'asm-commons', 'asm-tree'].map(a => `org.ow2.asm:${a}:9.9.1`)],
  reactor: ['io.projectreactor:reactor-core:3.9.1', 'io.projectreactor:reactor-test:3.9.1', 'org.reactivestreams:reactive-streams:1.0.4', 'io.micrometer:context-propagation:1.2.1'],
  webflux: [`org.springframework:spring-webflux:${SPRING}`, `org.springframework:spring-test:${SPRING}`, 'io.projectreactor.netty:reactor-netty-core:1.4.1', 'io.projectreactor.netty:reactor-netty-http:1.4.1',
    ...['common', 'buffer', 'resolver', 'resolver-dns', 'transport', 'transport-native-unix-common', 'codec-base', 'codec-compression', 'codec-dns', 'codec-http', 'codec-http2', 'codec-socks', 'handler', 'handler-proxy'].map(a => `io.netty:netty-${a}:4.2.22.Final`),
    'tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21', 'org.hamcrest:hamcrest:3.0'],
  r2dbc: [`org.springframework:spring-r2dbc:${SPRING}`, `org.springframework:spring-tx:${SPRING}`, 'org.springframework.data:spring-data-r2dbc:4.2.1', 'org.springframework.data:spring-data-relational:4.2.1', 'org.springframework.data:spring-data-commons:4.2.1',
    'io.r2dbc:r2dbc-spi:1.0.0.RELEASE', 'io.r2dbc:r2dbc-h2:1.1.0.RELEASE', 'io.r2dbc:r2dbc-pool:1.0.2.RELEASE', 'io.projectreactor.addons:reactor-pool:1.3.1', 'com.h2database:h2:2.5.252'],
  jooq: ['org.jooq:jooq:3.21.10', 'io.r2dbc:r2dbc-spi:1.0.0.RELEASE', 'org.reactivestreams:reactive-streams:1.0.4', 'com.h2database:h2:2.5.252'],
  mybatis: ['org.mybatis:mybatis:3.6.0', 'com.h2database:h2:2.5.252'],
  datajdbc: ['org.springframework.data:spring-data-jdbc:4.2.1', 'org.springframework.data:spring-data-relational:4.2.1'],
  pgjdbc: ['org.postgresql:postgresql:42.7.15'],
  cloud: ['org.springframework.cloud:spring-cloud-loadbalancer:5.1.1', 'org.springframework.cloud:spring-cloud-commons:5.1.1', 'org.springframework.cloud:spring-cloud-context:5.1.1', 'io.projectreactor:reactor-core:3.9.1', 'org.springframework.security:spring-security-crypto:7.2.1', 'org.reactivestreams:reactive-streams:1.0.4'],
  gateway: ['org.springframework.cloud:spring-cloud-gateway-server-webmvc:5.1.1'],
  feign: ['io.github.openfeign:feign-core:13.17', 'org.springframework.cloud:spring-cloud-openfeign-core:5.1.1', 'io.github.openfeign:feign-form-spring:13.17', 'org.apache.commons:commons-text:1.15.0', 'io.github.openfeign:feign-form:13.17', 'commons-fileupload:commons-fileupload:1.6.0'],
  cloudconfig: ['org.springframework.cloud:spring-cloud-config-server:5.1.1', 'org.springframework.cloud:spring-cloud-config-client:5.1.1', 'org.springframework.security:spring-security-crypto:7.2.1', 'org.apache.httpcomponents.client5:httpclient5:5.6.5', 'org.eclipse.jgit:org.eclipse.jgit:7.8.1.202611041320-r', 'tools.jackson.dataformat:jackson-dataformat-yaml:3.1.9', 'org.springframework.cloud:spring-cloud-starter:5.1.1', 'org.apache.httpcomponents.core5:httpcore5:5.4.4', 'org.apache.httpcomponents.core5:httpcore5-h2:5.4.4', 'com.googlecode.javaewah:JavaEWAH:1.2.3', 'commons-codec:commons-codec:1.22.1', 'org.snakeyaml:snakeyaml-engine:3.0.1', 'org.springframework.cloud:spring-cloud-context:5.1.1', 'org.springframework.cloud:spring-cloud-commons:5.1.1'],
  cloudstream: ['org.springframework.cloud:spring-cloud-stream-test-binder:5.1.1', 'org.springframework.cloud:spring-cloud-stream:5.1.1', 'org.springframework.boot:spring-boot-integration:4.2.1', 'org.springframework:spring-messaging:7.1.1', 'org.springframework.integration:spring-integration-core:7.2.1', 'org.springframework.integration:spring-integration-jmx:7.2.1', 'org.springframework.cloud:spring-cloud-function-context:5.1.1', 'com.jayway.jsonpath:json-path:3.0.0', 'jakarta.xml.bind:jakarta.xml.bind-api:4.0.5', 'net.minidev:json-smart:2.6.1', 'org.springframework.boot:spring-boot-transaction:4.2.1', 'org.springframework:spring-tx:7.1.1', 'io.projectreactor:reactor-core:3.9.1', 'org.springframework.cloud:spring-cloud-function-core:5.1.1', 'tools.jackson.datatype:jackson-datatype-joda:3.1.9', 'jakarta.activation:jakarta.activation-api:2.1.4', 'net.minidev:accessors-smart:2.6.1', 'org.springframework.boot:spring-boot-persistence:4.2.1', 'org.reactivestreams:reactive-streams:1.0.4', 'joda-time:joda-time:2.12.7', 'org.ow2.asm:asm:9.11.1'],
  r4j: ['io.github.resilience4j:resilience4j-spring-boot4:2.4.0', 'io.github.resilience4j:resilience4j-spring6:2.4.0', 'io.github.resilience4j:resilience4j-micrometer:2.4.0', 'io.github.resilience4j:resilience4j-annotations:2.4.0', 'io.github.resilience4j:resilience4j-consumer:2.4.0', 'io.github.resilience4j:resilience4j-framework-common:2.4.0', 'io.micrometer:micrometer-core:1.16.0', 'io.github.resilience4j:resilience4j-bulkhead:2.4.0', 'io.github.resilience4j:resilience4j-circuitbreaker:2.4.0', 'io.github.resilience4j:resilience4j-retry:2.4.0', 'io.github.resilience4j:resilience4j-ratelimiter:2.4.0', 'io.github.resilience4j:resilience4j-timelimiter:2.4.0', 'io.github.resilience4j:resilience4j-core:2.4.0', 'io.github.resilience4j:resilience4j-circularbuffer:2.4.0', 'org.hdrhistogram:HdrHistogram:2.2.2'],
  jms: ['org.apache.commons:commons-lang3:3.18.0', 'org.springframework:spring-jms:7.1.1', 'org.apache.artemis:artemis-jakarta-server:2.58.0', 'org.springframework:spring-messaging:7.1.1', 'org.springframework:spring-tx:7.1.1', 'org.apache.artemis:artemis-core-client:2.58.0', 'org.apache.artemis:artemis-jakarta-client:2.58.0', 'org.apache.artemis:artemis-server:2.58.0', 'org.apache.artemis:artemis-journal:2.58.0', 'org.apache.artemis:artemis-commons:2.58.0', 'org.apache.artemis:artemis-jakarta-service-extensions:2.58.0', 'jakarta.jms:jakarta.jms-api:3.1.0', 'jakarta.transaction:jakarta.transaction-api:2.0.1', 'org.jgroups:jgroups:5.3.13.Final', 'io.netty:netty-transport-native-epoll:4.1.142.Final', 'io.netty:netty-transport-classes-epoll:4.1.142.Final', 'io.netty:netty-transport-native-kqueue:4.1.142.Final', 'io.netty:netty-transport-classes-kqueue:4.1.142.Final', 'io.netty:netty-codec-http:4.1.142.Final', 'io.netty:netty-buffer:4.1.142.Final', 'io.netty:netty-transport:4.1.142.Final', 'io.netty:netty-handler:4.1.142.Final', 'io.netty:netty-handler-proxy:4.1.142.Final', 'io.netty:netty-codec:4.1.142.Final', 'io.netty:netty-codec-socks:4.1.142.Final', 'io.netty:netty-common:4.1.142.Final', 'io.netty:netty-resolver:4.1.142.Final', 'de.dentrassi.crypto:pem-keystore:3.0.0', 'org.apache.artemis:artemis-selector:2.58.0', 'com.github.ben-manes.caffeine:caffeine:3.3.1', 'org.apache.artemis:artemis-jdbc-store:2.58.0', 'org.apache.artemis:artemis-lockmanager-api:2.58.0', 'org.jctools:jctools-core-jdk11:4.0.7', 'io.netty:netty-codec-haproxy:4.1.142.Final', 'commons-beanutils:commons-beanutils:1.11.0', 'org.snakeyaml:snakeyaml-engine:3.2', 'org.apache.commons:commons-configuration2:2.15.1', 'commons-collections:commons-collections:3.2.2', 'io.micrometer:micrometer-core:1.18.0', 'com.nimbusds:nimbus-jose-jwt:10.11.1', 'org.apache.artemis:artemis-native:3.0.0', 'io.netty:netty-transport-native-unix-common:4.1.142.Final', 'com.hierynomus:asn-one:0.6.0', 'org.apache.commons:commons-dbcp2:2.14.0', 'org.jctools:jctools-core:4.0.7', 'org.apache.commons:commons-text:1.15.0', 'org.apache.commons:commons-pool2:2.13.1'],
  amqp: ['tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21', 'org.springframework.amqp:spring-rabbit:4.2.1', 'org.springframework.amqp:spring-amqp:4.2.1', 'com.rabbitmq:amqp-client:5.37.1', 'org.springframework:spring-messaging:7.1.1', 'org.springframework:spring-tx:7.1.1', 'io.netty:netty-transport:4.2.20.Final', 'io.netty:netty-codec:4.2.20.Final', 'io.netty:netty-handler:4.2.20.Final', 'io.netty:netty-common:4.2.20.Final', 'io.netty:netty-buffer:4.2.20.Final', 'io.netty:netty-resolver:4.2.20.Final', 'io.netty:netty-codec-base:4.2.20.Final', 'io.netty:netty-codec-compression:4.2.20.Final', 'io.netty:netty-codec-protobuf:4.2.20.Final', 'io.netty:netty-codec-marshalling:4.2.20.Final', 'io.netty:netty-transport-native-unix-common:4.2.20.Final', 'org.apache.qpid:qpid-broker-core:10.1.1', 'org.apache.qpid:qpid-broker-plugins-amqp-0-8-protocol:10.1.1', 'org.apache.qpid:qpid-broker-plugins-memory-store:10.1.1', 'com.github.ben-manes.caffeine:caffeine:3.2.4', 'org.bouncycastle:bcprov-jdk18on:1.86', 'org.bouncycastle:bcpkix-jdk18on:1.86', 'org.bouncycastle:bcutil-jdk18on:1.86'],
  kafka: ['org.springframework.kafka:spring-kafka:4.2.1', 'org.apache.kafka:kafka-clients:4.4.0', 'org.springframework:spring-messaging:7.1.1', 'org.springframework:spring-tx:7.1.1', 'at.yawk.lz4:lz4-java:1.11.2', 'org.xerial.snappy:snappy-java:1.1.10.7', 'com.github.luben:zstd-jni:1.5.7-17', 'tools.jackson.core:jackson-databind:3.1.9', 'tools.jackson.core:jackson-core:3.1.9', 'com.fasterxml.jackson.core:jackson-annotations:2.21'],
  kafkaserver: ['org.yaml:snakeyaml:2.7', 'com.fasterxml.jackson.core:jackson-databind:2.21.7', 'com.fasterxml.jackson.core:jackson-core:2.21.7', 'org.apache.kafka:kafka-clients:4.4.0:test-fixtures', 'org.springframework.kafka:spring-kafka-test:4.2.1', 'org.apache.kafka:kafka-server:4.4.0', 'org.apache.kafka:kafka-test-common-runtime:4.4.0', 'org.apache.kafka:kafka-metadata:4.4.0', 'org.apache.kafka:kafka-server-common:4.4.0', 'org.apache.kafka:kafka-streams-test-utils:4.4.0', 'org.junit.jupiter:junit-jupiter-api:6.1.3', 'org.junit.platform:junit-platform-launcher:6.1.3', 'org.bouncycastle:bcpkix-jdk18on:1.86', 'commons-validator:commons-validator:1.10.1', 'org.apache.kafka:kafka-storage:4.4.0', 'org.apache.kafka:kafka-group-coordinator:4.4.0', 'org.apache.kafka:kafka-group-coordinator-api:4.4.0', 'org.apache.kafka:kafka-transaction-coordinator:4.4.0', 'org.apache.kafka:kafka-raft:4.4.0', 'org.apache.kafka:kafka-share-coordinator:4.4.0', 'org.apache.kafka:kafka-storage-api:4.4.0', 'com.yammer.metrics:metrics-core:2.2.0', 'org.apache.logging.log4j:log4j-api:2.25.5', 'org.apache.logging.log4j:log4j-core:2.25.5', 'org.apache.kafka:kafka_2.13:4.4.0', 'org.apache.kafka:kafka-test-common-internal-api:4.4.0', 'com.fasterxml.jackson.dataformat:jackson-dataformat-yaml:2.21.7', 'net.sf.jopt-simple:jopt-simple:5.0.4', 'org.pcollections:pcollections:4.0.2', 'org.apache.kafka:kafka-streams:4.4.0', 'org.opentest4j:opentest4j:1.3.0', 'org.junit.platform:junit-platform-commons:6.1.3', 'org.apiguardian:apiguardian-api:1.1.2', 'org.junit.platform:junit-platform-engine:6.1.3', 'org.bouncycastle:bcutil-jdk18on:1.86', 'commons-beanutils:commons-beanutils:1.11.0', 'commons-digester:commons-digester:2.1', 'commons-collections:commons-collections:3.2.2', 'com.github.ben-manes.caffeine:caffeine:3.2.0', 'org.apache.kafka:kafka-coordinator-common:4.4.0', 'com.google.re2j:re2j:1.8', 'com.dynatrace.hash4j:hash4j:0.22.0', 'org.scala-lang:scala-library:2.13.18', 'org.apache.kafka:kafka-tools-api:4.4.0', 'net.sourceforge.argparse4j:argparse4j:0.7.0', 'com.fasterxml.jackson.datatype:jackson-datatype-jdk8:2.21.7', 'org.bitbucket.b_c:jose4j:0.9.6', 'org.scala-lang:scala-reflect:2.13.18', 'com.typesafe.scala-logging:scala-logging_2.13:3.9.6', 'org.rocksdb:rocksdbjni:10.1.3', 'org.bouncycastle:bcprov-jdk18on:1.86', 'org.hdrhistogram:HdrHistogram:2.2.2'],
  kstreams: ['org.apache.kafka:kafka-streams:4.4.0', 'org.apache.kafka:kafka-streams-test-utils:4.4.0', 'org.rocksdb:rocksdbjni:10.1.3'],
  logback: ['ch.qos.logback:logback-classic:1.6.8', 'ch.qos.logback:logback-core:1.6.8'],
};
const WHEN = { reactor: /Reactor|WebFlux|R2DBC/, webflux: /WebFlux/, r2dbc: /R2DBC/, jedis: /Jedis/, mongoserver: /mongo-java-server/, lucene: /Lucene/, elastic: /Elasticsearch/, jcache: /JCache/, boot: /Spring Boot|Spring Security|Spring MVC|MapStruct|Actuator|springdoc/, actuator: /Actuator/, mapstruct: /MapStruct/, xml: /XML/, data: /Spring Data/, jdbc: /JDBC|JPA/, jpa: /JPA/, openapi: /springdoc/, flyway: /Flyway/, liquibase: /Liquibase/, caffeine: /Caffeine/, hikari: /Hikari/, redis: /Redis/, mongo: /MongoDB/, security: /Spring Security/, oauth: /OAuth2/, ldap: /LDAP/, webauthn: /WebAuthn/, bucket4j: /Bucket4j/, pkix: /Bouncy Castle/, junit: /JUnit/, aspectj: /AspectJ/, quartz: /Quartz/, shedlock: /ShedLock/, modulith: /Modulith/, springretry: /Spring Retry/, mockito: /Mockito/, jsonpath: /JsonPath/, slices: /Test Slices/, wiremock: /WireMock/, springai: /Spring AI/, mcp: /MCP/, langchain4j: /LangChain4j/, assertj: /AssertJ/, jqwik: /jqwik/, archunit: /ArchUnit/, jacoco: /JaCoCo/, jooq: /jOOQ/, mybatis: /MyBatis/, datajdbc: /Spring Data JDBC/, pgjdbc: /pgjdbc/, cloud: /Spring Cloud/, gateway: /Cloud Gateway/, feign: /OpenFeign/, cloudconfig: /Config Server/, cloudstream: /Cloud Stream/, r4j: /Resilience4j/, jms: /JMS/, amqp: /AMQP/, kafka: /Kafka/, kafkaserver: /Embedded Kafka/, kstreams: /Kafka Streams/, logback: /Logback/ };
// The jars for one `lib` text (slf4j-nop gives way to Logback).
export function pick(lib) {
  const list = d => (existsSync(d) ? readdirSync(d) : []).filter(f => f.endsWith('.jar')).map(f => join(d, f));
  const base = list(DIR).filter(f => !(WHEN.logback.test(lib) && /slf4j-nop/.test(f)));
  return [...base, ...Object.keys(WHEN).filter(k => WHEN[k].test(lib)).flatMap(k => list(join(DIR, k)))];
}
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
  const all = [...JARS.map(c => [c, DIR]), ...Object.entries(EXTRA).flatMap(([k, l]) => l.map(c => [c, join(DIR, k)]))];
  for (const [c, dir] of all) {
    mkdirSync(dir, { recursive: true });
    const [g, a, v, cl] = c.split(':'), jar = `${a}-${v}${cl ? '-' + cl : ''}.jar`, file = join(dir, jar);   // optional classifier: g:a:v:test
    if (existsSync(file)) continue;
    const url = `https://repo1.maven.org/maven2/${g.replace(/\./g, '/')}/${a}/${v}/${jar}`;
    const [r, s] = await Promise.all([fetch(url), fetch(url + '.sha1')]);
    if (!r.ok || !s.ok) { bad++; console.log(c, r.status, s.status); continue; }
    const buf = Buffer.from(await r.arrayBuffer()), want = (await s.text()).trim().split(/\s/)[0];
    if (createHash('sha1').update(buf).digest('hex') !== want) { bad++; console.log(c, 'SHA-1 mismatch'); continue; }
    writeFileSync(file, buf); got++;
  }
  console.log(`libs: ${all.length} jars pinned, ${got} downloaded, ${bad} problems`);
  process.exitCode = bad ? 1 : 0;
}

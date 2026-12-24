// Guided project P3: an auth service with Spring Security. Passwords, JWT access tokens, rotating refresh tokens, Google login.
const J = String.raw;      // Java sources keep their backslashes; no backticks or ${ inside

const V1 = `create table account (
  id             uuid          primary key,
  email          varchar(254)  not null,
  password_hash  varchar(200),
  role           varchar(10)   not null,
  verified       boolean       not null,
  created_at     timestamp with time zone not null,
  constraint account_email_unique unique (email)
);

create table login_session (
  id          uuid primary key,
  account_id  uuid not null references account(id),
  started_at  timestamp with time zone not null,
  expires_at  timestamp with time zone not null,
  revoked_at  timestamp with time zone
);
create index login_session_account on login_session(account_id);

create table refresh_token (
  hash        char(64) primary key,
  session_id  uuid not null references login_session(id),
  expires_at  timestamp with time zone not null,
  used_at     timestamp with time zone
);

create table one_time_token (
  hash        char(64)    primary key,
  account_id  uuid        not null references account(id),
  purpose     varchar(20) not null,
  expires_at  timestamp with time zone not null,
  used_at     timestamp with time zone
);

create table identity (
  provider    varchar(20)  not null,
  subject     varchar(255) not null,
  account_id  uuid         not null references account(id),
  primary key (provider, subject)
);`;

/* ---------- the finished project files (all compiled together by tools/verify-projects.mjs) ---------- */
const files = {
  'AuthApplication.java': J`package auth;

import java.time.Clock;
import java.time.Duration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@ConfigurationPropertiesScan
class AuthApplication {
  @Bean Clock clock() { return Clock.systemUTC(); }
  @Bean PasswordEncoder passwordEncoder() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }

  public static void main(String[] args) { SpringApplication.run(AuthApplication.class, args); }
}

/** auth.* in application.yaml. */
@ConfigurationProperties("auth")
record AuthSettings(@DefaultValue("https://auth.corp.in") String issuer, @DefaultValue("corp-api") String audience,
                    @DefaultValue("https://app.corp.in") String webOrigin, @DefaultValue("10m") Duration accessToken,
                    @DefaultValue("7d") Duration refreshIdle, @DefaultValue("30d") Duration sessionMax) { }`,
  'AuthErrors.java': J`package auth;

import java.time.Duration;
import java.util.List;

/** A refusal with a message for the client. None of them says more than the client may know. */
class AuthException extends RuntimeException { AuthException(String message) { super(message); } }

class WeakPasswordException extends AuthException {
  final List<String> problems;
  WeakPasswordException(List<String> problems) { super("choose another password"); this.problems = problems; }
}
class BadCredentialsException extends AuthException { BadCredentialsException() { super("email or password is wrong"); } }
class NotVerifiedException extends AuthException { NotVerifiedException() { super("confirm your email address first"); } }
class InvalidSessionException extends AuthException { InvalidSessionException() { super("please sign in again"); } }
class InvalidLinkException extends AuthException { InvalidLinkException() { super("this link is not valid any more"); } }
class ForeignOriginException extends AuthException { ForeignOriginException() { super("request from a foreign origin"); } }
class TooManyAttemptsException extends AuthException {
  final Duration wait;
  TooManyAttemptsException(Duration wait) { super("too many attempts, try again later"); this.wait = wait; }
}`,
  'PasswordPolicy.java': J`package auth;

import java.nio.charset.StandardCharsets;
import java.util.*;

/** Length and a blocklist, no “one digit, one symbol” rules (NIST SP 800-63B-4). */
final class PasswordPolicy {
  static final int MIN_CHARS = 15, MAX_BYTES = 72;          // bcrypt reads 72 bytes at most
  private static final Set<String> COMMON = Set.of("passwordpassword", "123456789012345", "qwertyuiopasdfgh", "iloveyouiloveyou");
  private PasswordPolicy() { }

  static List<String> problems(String password, String email) {
    var out = new ArrayList<String>();
    String lower = password.toLowerCase(Locale.ROOT), name = email.toLowerCase(Locale.ROOT).split("@")[0];
    if (password.codePointCount(0, password.length()) < MIN_CHARS) out.add("use at least 15 characters");
    if (password.getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) out.add("use at most 72 bytes");
    if (COMMON.contains(lower)) out.add("this password is on every attacker's list");
    if (name.length() >= 4 && lower.contains(name)) out.add("do not use your email address");
    return List.copyOf(out);
  }

  static void check(String password, String email) {
    var problems = problems(password, email);
    if (!problems.isEmpty()) throw new WeakPasswordException(problems);
  }
}`,
  'Secrets.java': J`package auth;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.Base64;
import java.util.HexFormat;

/** Random tokens for clients, and the hash of them that we store. */
final class Secrets {
  private static final SecureRandom RANDOM = new SecureRandom();
  private Secrets() { }

  /** 256 random bits as 43 characters that are safe in URLs and cookies. */
  static String newToken() {
    byte[] b = new byte[32];
    RANDOM.nextBytes(b);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
  }

  static String hash(String token) {
    try {
      return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }      // every JDK has SHA-256
  }
}`,
  'Accounts.java': J`package auth;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

enum Role { USER, ADMIN }

record Account(UUID id, String email, String passwordHash, Role role, boolean verified) {
  static String normalise(String email) { return email.strip().toLowerCase(Locale.ROOT); }
  @Override public String toString() { return "Account[" + id + ", " + role + "]"; }      // no hash and no email in logs
}

@Repository
class Accounts {
  private static final String SELECT = "select id, email, password_hash, role, verified from account ";
  private final JdbcClient db;
  private final Clock clock;

  Accounts(JdbcClient db, Clock clock) { this.db = db; this.clock = clock; }

  Optional<Account> byEmail(String email) { return db.sql(SELECT + "where email = ?").param(Account.normalise(email)).query(Account.class).optional(); }
  Account get(UUID id) { return db.sql(SELECT + "where id = ?").param(id).query(Account.class).single(); }
  List<Account> all() { return db.sql(SELECT + "order by email").query(Account.class).list(); }

  /** Empty if the address is taken: one atomic statement instead of “look, then insert”. */
  Optional<UUID> create(String email, String passwordHash, boolean verified) {
    UUID id = UUID.randomUUID();
    int rows = db.sql("insert into account(id, email, password_hash, role, verified, created_at) values (?, ?, ?, 'USER', ?, ?) on conflict do nothing")
        .params(id, Account.normalise(email), passwordHash, verified, OffsetDateTime.now(clock)).update();
    return rows == 1 ? Optional.of(id) : Optional.empty();
  }

  void setPassword(UUID id, String hash) { db.sql("update account set password_hash = ? where id = ?").params(hash, id).update(); }
  void setVerified(UUID id) { db.sql("update account set verified = true where id = ?").param(id).update(); }
}`,
  'Sessions.java': J`package auth;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** One row per login. Its refresh tokens form a chain: each may be used once and is replaced by the next. */
@Service
class Sessions {
  record Ticket(UUID session, UUID account, String refreshToken) { }
  record Row(UUID sessionId, UUID accountId, OffsetDateTime tokenExpires, OffsetDateTime sessionExpires, OffsetDateTime revokedAt) { }

  private final JdbcClient db;
  private final Clock clock;
  private final AuthSettings settings;

  Sessions(JdbcClient db, Clock clock, AuthSettings settings) { this.db = db; this.clock = clock; this.settings = settings; }

  @Transactional
  Ticket start(UUID account) {
    UUID session = UUID.randomUUID();
    var now = OffsetDateTime.now(clock);
    db.sql("insert into login_session(id, account_id, started_at, expires_at) values (?, ?, ?, ?)")
        .params(session, account, now, now.plus(settings.sessionMax())).update();
    return new Ticket(session, account, addToken(session));
  }

  /** The exception must not undo the revocation: without noRollbackFor the thief would keep the session. */
  @Transactional(noRollbackFor = InvalidSessionException.class)
  Ticket rotate(String token) {
    String hash = Secrets.hash(token);
    var now = OffsetDateTime.now(clock);
    Row r = find(hash);
    if (r.revokedAt() != null || !now.isBefore(r.tokenExpires()) || !now.isBefore(r.sessionExpires())) throw new InvalidSessionException();
    int won = db.sql("update refresh_token set used_at = ? where hash = ? and used_at is null").params(now, hash).update();
    if (won == 0) {                                     // used before: two parties hold the same token
      revoke(r.sessionId());
      throw new InvalidSessionException();
    }
    return new Ticket(r.sessionId(), r.accountId(), addToken(r.sessionId()));
  }

  @Transactional
  void end(String token) {
    db.sql("select session_id from refresh_token where hash = ?").param(Secrets.hash(token)).query(UUID.class).optional().ifPresent(this::revoke);
  }

  @Transactional
  void endAll(UUID account) {
    db.sql("update login_session set revoked_at = ? where account_id = ? and revoked_at is null").params(OffsetDateTime.now(clock), account).update();
  }

  private Row find(String hash) {
    return db.sql("""
        select s.id as session_id, s.account_id, t.expires_at as token_expires, s.expires_at as session_expires, s.revoked_at
        from refresh_token t join login_session s on s.id = t.session_id where t.hash = ?""")
        .param(hash).query(Row.class).optional().orElseThrow(InvalidSessionException::new);
  }

  private void revoke(UUID session) {
    db.sql("update login_session set revoked_at = ? where id = ? and revoked_at is null").params(OffsetDateTime.now(clock), session).update();
  }

  private String addToken(UUID session) {
    String token = Secrets.newToken();
    db.sql("insert into refresh_token(hash, session_id, expires_at) values (?, ?, ?)")
        .params(Secrets.hash(token), session, OffsetDateTime.now(clock).plus(settings.refreshIdle())).update();
    return token;
  }
}`,
  'OneTimeTokens.java': J`package auth;

import java.time.*;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

enum Purpose {
  VERIFY_EMAIL(Duration.ofHours(24)), RESET_PASSWORD(Duration.ofMinutes(30));
  final Duration lifetime;
  Purpose(Duration lifetime) { this.lifetime = lifetime; }
}

/** Links in mails: random, stored as a hash, short-lived, for one purpose, usable once. */
@Repository
class OneTimeTokens {
  private final JdbcClient db;
  private final Clock clock;

  OneTimeTokens(JdbcClient db, Clock clock) { this.db = db; this.clock = clock; }

  String create(UUID account, Purpose purpose) {
    String token = Secrets.newToken();
    db.sql("insert into one_time_token(hash, account_id, purpose, expires_at) values (?, ?, ?, ?)")
        .params(Secrets.hash(token), account, purpose.name(), OffsetDateTime.now(clock).plus(purpose.lifetime)).update();
    return token;
  }

  /** The update decides who was first; the select only reads the result. */
  UUID consume(String token, Purpose purpose) {
    var now = OffsetDateTime.now(clock);
    String hash = Secrets.hash(token);
    int won = db.sql("update one_time_token set used_at = ? where hash = ? and purpose = ? and used_at is null and expires_at > ?")
        .params(now, hash, purpose.name(), now).update();
    if (won == 0) throw new InvalidLinkException();
    return db.sql("select account_id from one_time_token where hash = ?").param(hash).query(UUID.class).single();
  }
}`,
  'LoginThrottle.java': J`package auth;

import java.time.*;
import java.util.LinkedHashMap;
import java.util.Map;

/** After 5 failures in a row the next attempt has to wait: 1 minute, then 2, 4 … up to 15. */
class LoginThrottle {
  static final int FREE = 5, MAX_KEYS = 100_000;
  static final Duration MAX_WAIT = Duration.ofMinutes(15);
  private record State(int failures, Instant blockedUntil) { }

  private final Clock clock;
  private final Map<String, State> states = new LinkedHashMap<>(16, 0.75f, true) {          // forgets the least recently used key
    @Override protected boolean removeEldestEntry(Map.Entry<String, State> eldest) { return size() > MAX_KEYS; }
  };

  LoginThrottle(Clock clock) { this.clock = clock; }

  /** How long this key still has to wait; zero if it may try now. */
  synchronized Duration waitFor(String key) {
    State s = states.get(key);
    Instant now = clock.instant();
    return s == null || !now.isBefore(s.blockedUntil()) ? Duration.ZERO : Duration.between(now, s.blockedUntil());
  }

  synchronized void failed(String key) {
    State s = states.get(key);
    int n = s == null ? 1 : s.failures() + 1;
    Instant until = Instant.MIN;
    if (n >= FREE) {
      Duration wait = Duration.ofMinutes(1L << Math.min(n - FREE, 10));
      until = clock.instant().plus(wait.compareTo(MAX_WAIT) > 0 ? MAX_WAIT : wait);
    }
    states.put(key, new State(n, until));
  }

  synchronized void succeeded(String key) { states.remove(key); }
}`,
  'TokenConfig.java': J`package auth;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import java.time.Clock;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.*;

/** The first key signs. All of them verify, so tokens signed with yesterday's key stay valid until they expire. */
record KeyRing(List<RSAKey> keys) {
  RSAKey current() { return keys.getFirst(); }
  JWKSet all() { return new JWKSet(List.copyOf(keys)); }
  JWKSet publicOnly() { return all().toPublicJWKSet(); }

  static RSAKey generate() {
    try { return new RSAKeyGenerator(2048).keyUse(KeyUse.SIGNATURE).keyIDFromThumbprint(true).generate(); }
    catch (JOSEException e) { throw new IllegalStateException(e); }
  }
}

@Configuration
class TokenConfig {
  @Bean JwtEncoder jwtEncoder(KeyRing ring) { return new NimbusJwtEncoder(new ImmutableJWKSet<>(ring.all())); }

  @Bean JwtDecoder jwtDecoder(KeyRing ring, AuthSettings settings, Clock clock) {
    var decoder = NimbusJwtDecoder.withJwkSource(new ImmutableJWKSet<>(ring.publicOnly())).build();
    decoder.setJwtValidator(rules(settings.issuer(), settings.audience(), clock));
    return decoder;
  }

  /** A good signature is not enough: from us, for this API, and not expired. */
  static DelegatingOAuth2TokenValidator<Jwt> rules(String issuer, String audience, Clock clock) {
    var time = new JwtTimestampValidator();
    time.setClock(clock);
    return new DelegatingOAuth2TokenValidator<>(time, new JwtIssuerValidator(issuer), new JwtAudienceValidator(audience));
  }
}`,
  'AccessTokens.java': J`package auth;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;

/** Issues the short-lived JWT that other services check without asking us. */
@Component
class AccessTokens {
  private final JwtEncoder encoder;
  private final KeyRing ring;
  private final AuthSettings settings;
  private final Clock clock;

  AccessTokens(JwtEncoder encoder, KeyRing ring, AuthSettings settings, Clock clock) {
    this.encoder = encoder; this.ring = ring; this.settings = settings; this.clock = clock;
  }

  String issue(Account account, UUID session) {
    Instant now = clock.instant();
    var claims = JwtClaimsSet.builder()
        .issuer(settings.issuer()).audience(List.of(settings.audience()))
        .subject(account.id().toString())                 // the id: an email address can change
        .issuedAt(now).expiresAt(now.plus(settings.accessToken()))
        .claim("roles", List.of(account.role().name())).claim("sid", session.toString())
        .build();
    var header = JwsHeader.with(SignatureAlgorithm.RS256).keyId(ring.current().getKeyID()).build();
    return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
  }
}`,
  'Mails.java': J`package auth;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

record Mail(String to, String subject, String text) { }

interface Mailer { void send(Mail mail); }

/** Mails leave after the commit, never for a transaction that was rolled back. */
@Component
class MailAfterCommit {
  private final Mailer mailer;
  MailAfterCommit(Mailer mailer) { this.mailer = mailer; }

  @TransactionalEventListener
  void on(Mail mail) { mailer.send(mail); }
}`,
  'AuthService.java': J`package auth;

import java.time.Clock;
import java.time.Duration;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class AuthService {
  record Login(String accessToken, String refreshToken) { }

  private final Accounts accounts;
  private final Sessions sessions;
  private final OneTimeTokens links;
  private final AccessTokens tokens;
  private final PasswordEncoder encoder;
  private final ApplicationEventPublisher events;
  private final AuthSettings settings;
  private final LoginThrottle throttle;
  private final String dummyHash;                    // compared for unknown addresses, so that they take as long

  AuthService(Accounts accounts, Sessions sessions, OneTimeTokens links, AccessTokens tokens, PasswordEncoder encoder,
              ApplicationEventPublisher events, AuthSettings settings, Clock clock) {
    this.accounts = accounts; this.sessions = sessions; this.links = links; this.tokens = tokens;
    this.encoder = encoder; this.events = events; this.settings = settings;
    this.throttle = new LoginThrottle(clock);
    this.dummyHash = encoder.encode(Secrets.newToken());
  }

  /** The caller learns nothing about whether the address is known. The owner of the mailbox does. */
  @Transactional
  void register(String email, String password) {
    PasswordPolicy.check(password, email);
    String to = Account.normalise(email);
    accounts.create(to, encoder.encode(password), false).ifPresentOrElse(
        id -> events.publishEvent(new Mail(to, "Confirm your address", link("verify", links.create(id, Purpose.VERIFY_EMAIL)))),
        () -> events.publishEvent(new Mail(to, "You already have an account", "Somebody tried to register with your address.")));
  }

  @Transactional
  void verify(String token) { accounts.setVerified(links.consume(token, Purpose.VERIFY_EMAIL)); }

  /** Not one transaction: the slow password check must not hold a database connection. */
  Login login(String email, String password, String ip) {
    String key = Account.normalise(email) + "|" + ip;
    Duration wait = throttle.waitFor(key);
    if (wait.isPositive()) throw new TooManyAttemptsException(wait);
    Account a = accounts.byEmail(email).orElse(null);
    boolean known = a != null && a.passwordHash() != null;
    boolean matches = encoder.matches(password, known ? a.passwordHash() : dummyHash);
    if (!known || !matches) { throttle.failed(key); throw new BadCredentialsException(); }
    throttle.succeeded(key);
    if (!a.verified()) throw new NotVerifiedException();                 // said only to somebody who knows the password
    if (encoder.upgradeEncoding(a.passwordHash())) accounts.setPassword(a.id(), encoder.encode(password));
    return ticket(a, sessions.start(a.id()));
  }

  Login refresh(String refreshToken) {
    var t = sessions.rotate(refreshToken);
    return ticket(accounts.get(t.account()), t);                         // reads the role again: changes arrive here
  }

  void logout(String refreshToken) { sessions.end(refreshToken); }

  @Transactional
  void forgot(String email) {
    accounts.byEmail(email).ifPresent(a ->
        events.publishEvent(new Mail(a.email(), "Reset your password", link("reset", links.create(a.id(), Purpose.RESET_PASSWORD)))));
  }

  @Transactional
  void reset(String token, String password) {
    Account a = accounts.get(links.consume(token, Purpose.RESET_PASSWORD));
    PasswordPolicy.check(password, a.email());                           // throws and rolls back: the link stays usable
    accounts.setPassword(a.id(), encoder.encode(password));
    accounts.setVerified(a.id());                                        // the link proved the mailbox
    sessions.endAll(a.id());
  }

  private Login ticket(Account a, Sessions.Ticket t) { return new Login(tokens.issue(a, t.session()), t.refreshToken()); }
  private String link(String page, String token) { return settings.webOrigin() + "/" + page + "#" + token; }
}`,
  'AuthController.java': J`package auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Duration;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

record Credentials(@NotBlank @Email @Size(max = 254) String email, @NotNull @Size(max = 200) String password) {
  @Override public String toString() { return "Credentials[…]"; }
}
record Address(@NotBlank @Email @Size(max = 254) String email) { }
record Link(@NotBlank @Size(max = 100) String token) { }
record NewPassword(@NotBlank @Size(max = 100) String token, @NotNull @Size(max = 200) String password) { }
record TokenView(String accessToken, String tokenType, long expiresIn) { }

@RestController
@RequestMapping("/auth")
class AuthController {
  static final String COOKIE = "__Secure-refresh";
  private final AuthService service;
  private final AuthSettings settings;

  AuthController(AuthService service, AuthSettings settings) { this.service = service; this.settings = settings; }

  @PostMapping("/register") @ResponseStatus(HttpStatus.ACCEPTED)
  void register(@Valid @RequestBody Credentials in) { service.register(in.email(), in.password()); }

  @PostMapping("/verify") @ResponseStatus(HttpStatus.NO_CONTENT)
  void verify(@Valid @RequestBody Link in) { service.verify(in.token()); }

  @PostMapping("/login")
  ResponseEntity<TokenView> login(@Valid @RequestBody Credentials in, HttpServletRequest request) {
    return signedIn(service.login(in.email(), in.password(), request.getRemoteAddr()));
  }

  @PostMapping("/refresh")
  ResponseEntity<TokenView> refresh(@CookieValue(name = COOKIE, required = false) String token, @RequestHeader(name = "Origin", required = false) String origin) {
    requireOwn(origin);
    if (token == null) throw new InvalidSessionException();
    return signedIn(service.refresh(token));
  }

  @PostMapping("/logout")
  ResponseEntity<Void> logout(@CookieValue(name = COOKIE, required = false) String token, @RequestHeader(name = "Origin", required = false) String origin) {
    requireOwn(origin);
    if (token != null) service.logout(token);
    return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString()).build();
  }

  @PostMapping("/password/forgot") @ResponseStatus(HttpStatus.ACCEPTED)
  void forgot(@Valid @RequestBody Address in) { service.forgot(in.email()); }

  @PostMapping("/password/reset") @ResponseStatus(HttpStatus.NO_CONTENT)
  void reset(@Valid @RequestBody NewPassword in) { service.reset(in.token(), in.password()); }

  private ResponseEntity<TokenView> signedIn(AuthService.Login l) {
    return ResponseEntity.ok().cacheControl(CacheControl.noStore())
        .header(HttpHeaders.SET_COOKIE, cookie(l.refreshToken(), settings.refreshIdle()).toString())
        .body(new TokenView(l.accessToken(), "Bearer", settings.accessToken().toSeconds()));
  }

  /** Browsers send Origin with every POST. A page on another subdomain counts as same-site, but it is not us. */
  private void requireOwn(String origin) {
    if (origin != null && !origin.equals(settings.webOrigin())) throw new ForeignOriginException();
  }

  static ResponseCookie cookie(String value, Duration age) {
    return ResponseCookie.from(COOKIE, value).httpOnly(true).secure(true).sameSite("Strict").path("/auth").maxAge(age).build();
  }
}`,
  'AccountController.java': J`package auth;

import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

record Me(String id, String email, List<String> roles) { }
record AccountView(UUID id, String email, Role role, boolean verified) { }

@RestController
class AccountController {
  private final Accounts accounts;
  private final KeyRing ring;

  AccountController(Accounts accounts, KeyRing ring) { this.accounts = accounts; this.ring = ring; }

  @GetMapping("/me")
  Me me(@AuthenticationPrincipal Jwt jwt) {
    return new Me(jwt.getSubject(), accounts.get(UUID.fromString(jwt.getSubject())).email(), jwt.getClaimAsStringList("roles"));
  }

  @GetMapping("/admin/accounts")
  List<AccountView> all() { return accounts.all().stream().map(a -> new AccountView(a.id(), a.email(), a.role(), a.verified())).toList(); }

  /** Public keys only. Other services read them to check our tokens. */
  @GetMapping("/.well-known/jwks.json")
  Map<String, Object> keys() { return ring.publicOnly().toJSONObject(); }
}`,
  'SecurityConfig.java': J`package auth;

import jakarta.servlet.DispatcherType;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class SecurityConfig {

  /** Login, refresh and the like. No bearer filter here: an expired access token must not stop a refresh. */
  @Bean @Order(1)
  SecurityFilterChain open(HttpSecurity http) throws Exception {
    return http.securityMatcher("/auth/**", "/.well-known/jwks.json")
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(c -> c.disable())                          // SameSite cookie + Origin check, see AuthController
        .authorizeHttpRequests(a -> a.requestMatchers(HttpMethod.POST, "/auth/**").permitAll()
            .requestMatchers(HttpMethod.GET, "/.well-known/jwks.json").permitAll()
            .anyRequest().denyAll())
        .build();
  }

  /** The detour to Google. Only this chain needs an HTTP session, for state, nonce and the PKCE verifier. */
  @Bean @Order(2)
  SecurityFilterChain social(HttpSecurity http, ObjectProvider<ClientRegistrationRepository> clients, SocialLogin handler) throws Exception {
    http.securityMatcher("/oauth2/**", "/login/oauth2/**").authorizeHttpRequests(a -> a.anyRequest().denyAll());
    if (clients.getIfAvailable() != null) http.oauth2Login(o -> o.successHandler(handler));
    return http.build();
  }

  /** Everything else: a valid access token, or no entry. */
  @Bean @Order(3)
  SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(c -> c.disable())                          // no cookie is read here
        .authorizeHttpRequests(a -> a.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(roles())))
        .build();
  }

  /** "roles": ["ADMIN"] becomes the authority ROLE_ADMIN. The default would read "scope". */
  static JwtAuthenticationConverter roles() {
    var authorities = new JwtGrantedAuthoritiesConverter();
    authorities.setAuthoritiesClaimName("roles");
    authorities.setAuthorityPrefix("ROLE_");
    var converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(authorities);
    return converter;
  }
}`,
  'Identities.java': J`package auth;

import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Which account belongs to “subject 1078 at Google”? */
@Service
class Identities {
  private final JdbcClient db;
  private final Accounts accounts;
  private final Sessions sessions;

  Identities(JdbcClient db, Accounts accounts, Sessions sessions) { this.db = db; this.accounts = accounts; this.sessions = sessions; }

  @Transactional
  UUID accountFor(String provider, String subject, String email, boolean emailVerified) {
    Optional<UUID> known = db.sql("select account_id from identity where provider = ? and subject = ?").params(provider, subject).query(UUID.class).optional();
    if (known.isPresent()) return known.get();                    // the subject counts, whatever the address is today
    if (email == null || !emailVerified) throw new NotVerifiedException();
    UUID id = accounts.create(email, null, true).orElseGet(() -> adopt(accounts.byEmail(email).orElseThrow()));
    db.sql("insert into identity(provider, subject, account_id) values (?, ?, ?)").params(provider, subject, id).update();
    return id;
  }

  /** An unconfirmed account may have been prepared by somebody else, who knows its password. */
  private UUID adopt(Account a) {
    if (!a.verified()) {
      accounts.setPassword(a.id(), null);
      sessions.endAll(a.id());
      accounts.setVerified(a.id());
    }
    return a.id();
  }
}`,
  'SocialLogin.java': J`package auth;

import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.UUID;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

/** Google has confirmed who it is. From here on it is our own session, like after a password login. */
@Component
class SocialLogin implements AuthenticationSuccessHandler {
  private final Identities identities;
  private final Sessions sessions;
  private final AuthSettings settings;

  SocialLogin(Identities identities, Sessions sessions, AuthSettings settings) { this.identities = identities; this.sessions = sessions; this.settings = settings; }

  @Override
  public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException {
    OidcUser user = (OidcUser) authentication.getPrincipal();
    HttpSession detour = request.getSession(false);
    if (detour != null) detour.invalidate();
    try {
      UUID account = identities.accountFor("google", user.getSubject(), user.getEmail(), Boolean.TRUE.equals(user.getEmailVerified()));
      response.addHeader(HttpHeaders.SET_COOKIE, AuthController.cookie(sessions.start(account).refreshToken(), settings.refreshIdle()).toString());
      response.sendRedirect(settings.webOrigin() + "/");          // no token in the address
    } catch (NotVerifiedException e) { response.sendRedirect(settings.webOrigin() + "/login?error=email"); }
  }
}`,
  'ApiErrors.java': J`package auth;

import java.util.TreeSet;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {

  @ExceptionHandler
  ResponseEntity<ProblemDetail> refused(AuthException e) {
    HttpStatus status = switch (e) {
      case BadCredentialsException x -> HttpStatus.UNAUTHORIZED;
      case InvalidSessionException x -> HttpStatus.UNAUTHORIZED;
      case NotVerifiedException x -> HttpStatus.FORBIDDEN;
      case ForeignOriginException x -> HttpStatus.FORBIDDEN;
      case TooManyAttemptsException x -> HttpStatus.TOO_MANY_REQUESTS;
      default -> HttpStatus.BAD_REQUEST;
    };
    var body = ProblemDetail.forStatusAndDetail(status, e.getMessage());
    var answer = ResponseEntity.status(status);
    if (e instanceof WeakPasswordException w) body.setProperty("problems", w.problems);
    if (e instanceof TooManyAttemptsException t) answer.header(HttpHeaders.RETRY_AFTER, String.valueOf(t.wait.plusMillis(999).toSeconds()));
    return answer.body(body);
  }

  /** Names the invalid fields, never their values: one of them is a password. */
  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
    var fields = new TreeSet<String>();
    ex.getBindingResult().getFieldErrors().forEach(f -> fields.add(f.getField()));
    ex.getBody().setDetail("not valid: " + String.join(", ", fields));
    return handleExceptionInternal(ex, ex.getBody(), headers, status, request);
  }
}`,
  'TestApp.java': J`package auth;

import java.net.URI;
import java.net.http.*;
import java.sql.DriverManager;
import java.time.*;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.regex.Pattern;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Test support: a fresh database, the real application on a free port, a clock to turn and a mailbox to read. */
class TestApp implements AutoCloseable {
  static final String GOOD = "correct horse battery staple";
  record Reply(int status, String body, HttpHeaders headers) {
    String header(String name) { return headers.firstValue(name).orElse(null); }
    /** The value of the refresh cookie, or null. */
    String refresh() { return find("__Secure-refresh=([^;]*)", String.valueOf(header("Set-Cookie"))); }
    String access() { return find("\"accessToken\":\"([^\"]+)\"", body); }
  }
  private static int databases;
  final ConfigurableApplicationContext ctx;
  final TestClock clock;
  final List<Mail> mails;
  private final HttpClient http = HttpClient.newHttpClient();

  TestApp(String... args) {
    String url = "jdbc:h2:mem:auth" + ++databases + ";DB_CLOSE_DELAY=-1;MODE=PostgreSQL";
    try (var c = DriverManager.getConnection(url, "sa", ""); var s = c.createStatement()) {
      for (String sql : V1.split(";")) if (!sql.isBlank()) s.execute(sql);
    } catch (java.sql.SQLException e) { throw new IllegalStateException(e); }
    var all = new ArrayList<>(List.of("--server.port=0", "--server.address=127.0.0.1", "--spring.datasource.url=" + url, "--spring.datasource.username=sa"));
    all.addAll(List.of(args));
    ctx = SpringApplication.run(AuthApplication.class, all.toArray(String[]::new));
    clock = bean(TestClock.class);
    mails = bean(Mailbox.class).mails;
  }

  <T> T bean(Class<T> type) { return ctx.getBean(type); }
  JdbcClient db() { return bean(JdbcClient.class); }
  String url(String path) { return "http://127.0.0.1:" + ((WebServerApplicationContext) ctx).getWebServer().getPort() + path; }

  Reply send(String method, String path, String json, String... headers) throws Exception {
    var r = HttpRequest.newBuilder(URI.create(url(path)))
        .method(method, json == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json));
    if (json != null) r.header("Content-Type", "application/json");
    if (headers.length > 0) r.headers(headers);
    var res = http.send(r.build(), HttpResponse.BodyHandlers.ofString());
    return new Reply(res.statusCode(), res.body(), res.headers());
  }
  Reply get(String path, String accessToken) throws Exception { return send("GET", path, null, "Authorization", "Bearer " + accessToken); }
  Reply login(String email, String password) throws Exception { return send("POST", "/auth/login", credentials(email, password)); }
  Reply refresh(String token) throws Exception { return send("POST", "/auth/refresh", null, "Cookie", "__Secure-refresh=" + token); }
  static String credentials(String email, String password) { return "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"; }

  /** The token at the end of the link in the newest mail. */
  String lastLink() { return find("#(\\S+)", mails.getLast().text()); }

  /** Creates a confirmed account with the password GOOD, directly in the database. */
  UUID member(String email) {
    var encoder = bean(org.springframework.security.crypto.password.PasswordEncoder.class);
    return bean(Accounts.class).create(email, encoder.encode(GOOD), true).orElseThrow();
  }

  static String find(String regex, String text) {
    var m = Pattern.compile(regex).matcher(text);
    return m.find() ? m.group(1) : null;
  }

  @Override public void close() { ctx.close(); }

  static final String V1 = """
${V1.split('\n').map(l => l ? '      ' + l : '').join('\n')}
      """;
}

class TestClock extends Clock {
  private volatile Instant now = Instant.parse("2026-04-01T06:00:00Z");
  void forward(Duration d) { now = now.plus(d); }
  @Override public Instant instant() { return now; }
  @Override public ZoneId getZone() { return ZoneOffset.UTC; }
  @Override public Clock withZone(ZoneId zone) { return Clock.fixed(now, zone); }
}

class Mailbox implements Mailer {
  final List<Mail> mails = new CopyOnWriteArrayList<>();
  @Override public void send(Mail mail) { mails.add(mail); }
}

@Configuration
class TestBeans {
  @Bean @Primary TestClock testClock() { return new TestClock(); }
  @Bean Mailbox mailbox() { return new Mailbox(); }
  @Bean KeyRing keyRing() { return new KeyRing(List.of(KeyRing.generate())); }        // in production: from the secret store
}`,
};

const LIB = 'Spring Boot 4.2 + Spring Security 7.2 + OAuth2 + JDBC + Test Slices + Hikari (H2)';

const without = (...names) => Object.keys(files).filter(f => !names.includes(f));

export default {
  min: 480,
  ref: 'NIST SP 800-63B-4 · RFC 7519 (JWT), RFC 8725 (JWT best practice), RFC 7636 (PKCE), RFC 9700 (OAuth 2.0 security) · OWASP cheat sheets · Spring Security 7.2 reference documentation',
  brief: 'The Employee API from P2 works, but it does not know **who is calling**: everybody may read salaries and give raises. The company also plans more services, and none of them should store passwords. You will build the **Auth Service**: registration with a confirmed address, login, short-lived **JWT access tokens** that other services check by themselves, **refresh tokens** that rotate and betray a thief, password reset, protection against guessing, and **sign-in with Google**. You need basic Java and Spring; the security ideas are explained from the beginning.',
  met: ['Endpoints', 'Tables', 'Attacks answered', 'Stage'],
  files, lib: LIB, pkg: 'auth',
  nodes: {
    spa: { k: 'user', x: 85, y: 100, l: 'Browser app', n: 2 },
    thief: { k: 'user', x: 85, y: 215, l: 'Attacker', n: 1 },
    goog: { x: 85, y: 330, l: 'Google', i: 'globe', sub: 'OpenID Connect', w: 145 },
    ctl: { x: 305, y: 100, l: 'AuthController', i: 'route', sub: 'HTTP ↔ Java', w: 175 },
    svc: { x: 525, y: 100, l: 'AuthService', i: 'gear', sub: 'register · login', w: 170 },
    ses: { x: 745, y: 55, l: 'Sessions', i: 'clock', sub: 'refresh tokens', w: 165 },
    acc: { x: 745, y: 145, l: 'Accounts', i: 'user', sub: 'password hashes', w: 165 },
    db: { k: 'db', x: 925, y: 100, l: 'PostgreSQL', i: 'db', sub: '5 tables', w: 140, h: 70 },
    tok: { x: 525, y: 215, l: 'AccessTokens', i: 'key', sub: 'signs the JWT', w: 170 },
    mail: { x: 745, y: 240, l: 'Mailer', i: 'doc', sub: 'confirm · reset', w: 165 },
    api: { x: 305, y: 330, l: 'Employee API', i: 'server', sub: 'checks the JWT itself', w: 190 },
    jwks: { x: 525, y: 330, l: 'jwks.json', i: 'globe', sub: 'public keys', w: 170 },
    line: { k: 'chips', x: 500, y: 415, w: 900, l: 'STEP BY STEP', c: ['—'] },
    note: { k: 'text', x: 500, y: 490, w: 900, l: 'NOTE', t: '—' },
  },
  steps: [
    // ───────────── 1 · The problem
    { ph: '1 · The problem', n: 'Who is calling?', tag: 'SETUP', h: 'An API that trusts everybody',
      p: ['At the end of P2 we asked whether the Employee API could go on the internet, and the answer was no. `GET /employees` shows every salary to anybody who can reach the port. Adding an `if` does not help, because the request does not say **who** sent it.',
          'You could give the Employee API a table with passwords. Then the payroll service needs one too, and the next service as well: three copies of the most dangerous data in the company, and three logins for every person. So one service does the login, and all others only check its result.'],
      c: ['key', 'One service knows passwords. All others know how to check a token.'],
      show: ['spa', 'api', 'note'], f: [['spa', 'api', 'bad', 'who?']], o: { api: { sub: 'trusts everybody' }, note: { t: 'Today: every request is anonymous, every request is allowed' } }, m: ['0', '0', '0', 'problem'] },
    { ph: '1 · The problem', n: 'Two questions', tag: 'CONCEPT', h: 'Who are you, and what may you do?',
      p: ['**Authentication** finds out who somebody is: a password, a passkey, a confirmation from Google. **Authorization** decides whether this person may do what they ask for. They fail differently, too: `401` means “I do not know you”, `403` means “I know you, and the answer is no”.',
          'HTTP forgets everything between two requests, so the proof of a login has to travel with each of them. Asking for the password every time would be possible, but then it would be everywhere. Instead, the login is exchanged for a **token** that is worth less than the password: it expires, and it can be taken back.'],
      table: [['Word', 'Question', 'In this project'], ['authentication', 'who are you?', '`AuthService.login`, Google'], ['session', 'is it still you?', '`Sessions`, refresh token'], ['authorization', 'may you do this?', 'roles in the token, rules in each service']],
      learn: [['b', 'security-architecture'], ['b', 'authentication'], ['h', 'rest', 'sessions-tokens']] },
    { ph: '1 · The problem', n: 'Build or buy', h: 'Your turn: should you write this at all?',
      p: ['There are finished products for this: Keycloak and Spring Authorization Server to run yourself, Auth0, Entra ID, Cognito and others as a service. They know standards such as SAML and have been attacked for years, and repaired.'],
      task: { k: 'mcq', q: 'A company with 2,000 employees, all with a Microsoft account, needs a login for ten internal applications. What do you recommend?',
        opts: ['Use the existing identity provider through OpenID Connect; the applications only check tokens', 'Write an own auth service, because then there are no costs', 'Give every application its own user table', 'One shared password per application'],
        ans: 0, why: { 1: 'The costs come later: maintenance, attacks, audits, nights.', 2: 'Ten places to steal from, and ten to forget when somebody leaves.', 3: 'Nobody can tell afterwards who did something, and it can never be changed.' },
        learn: [['b', 'enterprise-auth'], ['b', 'authorization-server'], ['b', 'oauth2-oidc']],
        hint: 'Where do these people already have an account that is closed on their last day?',
        answer: 'Use what exists. Then why build one here? Because every Java engineer is asked how it works, many products do have their own customer login, and you can only configure and judge a finished product if you know what it has to do. We use the well-tested parts of Spring Security for everything that is **cryptography**, and write the **decisions** ourselves.' } },
    { ph: '1 · The problem', n: 'Roadmap', tag: 'SETUP', h: 'How this project works',
      p: ['First we think like an attacker, then we build in the order in which somebody uses the service: an account, a login, a token, a session, the way through Spring Security, and finally Google. Five of the code tasks are plain Java and run in your browser. Those marked **Needs Spring Boot** you run on your JDK and paste the last line back.',
          'To follow along, create a project at start.spring.io with *Spring Web, Spring Security, OAuth2 Resource Server, OAuth2 Client, JDBC API, Validation, Flyway* and *PostgreSQL*, and put the files into the package `auth`. We use `JdbcClient` instead of JPA this time: in this service, the exact SQL statement is often the security feature.'],
      table: [['Phase', 'Result'], ['Threats & design', 'two tokens, a contract'], ['Passwords', 'policy, hashing, links in mails'], ['Accounts & login', 'schema, register, throttle'], ['Access tokens', 'JWT, keys, checks in other services'], ['Refresh tokens', 'rotation and reuse detection'], ['Filter chains', 'rules, CSRF, roles'], ['Google login', 'code flow, PKCE, linking'], ['Release', 'secrets, logs, an emergency plan']],
      learn: [['b', 'security-architecture'], ['b', 'jooq-mybatis-jdbc-client']] },

    // ───────────── 2 · Threats & design
    { ph: '2 · Threats & design', n: 'Think like a thief', h: 'Your turn: what will be tried?',
      p: ['Before the first class, make a list of attacks. A login page is attacked from its first day on the internet, by programs, not by people who are interested in you.'],
      task: { k: 'multi', q: 'Which of these does the design of the **service itself** have to answer? (select all that apply)',
        opts: ['Passwords stolen from another website are tried here, one after the other', 'The database is copied, for example from a lost backup', 'A script injected into the web page reads what the page can read', 'Somebody finds out which addresses have an account', 'Somebody looks over a person’s shoulder in the train'],
        ans: [0, 1, 2, 3], learn: [['b', 'threat-modelling'], ['b', 'owasp-java'], ['h', 'rest', 'rate-limit-abuse']],
        hint: 'For each one, ask: is there anything our code could do so that the attack fails or brings less?',
        answer: 'The first four each lead to a decision: **throttling** and a blocklist against tried passwords (*credential stuffing*), **slow hashes** and hashed tokens against a stolen database, an **HttpOnly cookie** and short lifetimes against scripts, **identical answers** against finding addresses. A look over the shoulder is beyond our code, although a second factor would take much of its value.',
        sol: { add: ['thief'], o: { note: { t: 'Assume that one protection fails. What does the next one save?' } } } } },
    { ph: '2 · Threats & design', n: 'Session or JWT', h: 'Your turn: what does a JWT cost?',
      p: ['Two classic solutions. A **session id** is a random text; each service has to ask a store who is behind it. A **JWT** is a signed statement, “this is Ravi, role USER, until 10:15”; each service checks the signature by itself, without asking anybody.'],
      task: { k: 'mcq', q: 'Ravi’s laptop is stolen at 10:00 and he presses “sign out everywhere”. His token is a JWT that is valid for 24 hours. What happens?',
        opts: ['The thief can use it until it expires: nobody who checks only the signature hears about the logout', 'The token becomes invalid, because the server deletes it', 'The token becomes invalid with the next password change', 'The signature no longer matches'],
        ans: 0, why: { 1: 'There is nothing to delete: the token is on the laptop, not on the server.', 2: 'The password is not part of the token.', 3: 'The signature depends on the content and the key. Neither has changed.' },
        learn: [['h', 'rest', 'sessions-tokens'], ['h', 'rest', 'jwt'], ['b', 'jwt-resource-server']],
        hint: 'Which computer is asked when the Employee API checks a signature?',
        answer: 'The strength of a JWT, *nobody has to be asked*, is its weakness: **nobody can be told**. A list of blocked tokens that each service has to look up would work, and you would be back at the session store. So the real question is how long you can live with a wrong answer.' } },
    { ph: '2 · Threats & design', n: 'Two tokens', tag: 'SOLUTION', h: 'A short one for the services, a long one for us',
      p: ['We take both. The **access token** is a JWT, valid for 10 minutes. It goes to every service with every request, and nobody asks us about it. The **refresh token** is a random text, valid for days. It goes only to the auth service, only to exchange it for a new access token, and we look into our database each time.',
          'So the frequent check is cheap, and the rare one is exact. A logout, a password change or a new role takes effect at the next refresh, a few minutes later at most.'],
      table: [['', 'Access token', 'Refresh token'], ['Form', 'signed JWT', '256 random bits'], ['Who sees it', 'every service', 'the auth service only'], ['Lifetime', '10 minutes', '7 days unused, 30 days in total'], ['Check', 'signature and dates', 'database'], ['Can be revoked', 'no', 'at once']],
      c: ['key', 'The access token is fast and forgetful. The refresh token is slow and exact.'], learn: [['h', 'rest', 'jwt'], ['b', 'jwt-resource-server']],
      show: ['spa', 'ctl', 'api', 'svc', 'ses', 'db', 'tok', 'note'], f: [['spa', 'ctl', 'good', 'refresh'], ['ctl', 'svc', 'good', ''], ['svc', 'ses', 'good', ''], ['ses', 'db', 'good', ''], ['svc', 'tok', 'good', ''], ['spa', 'api', 'acc2', 'JWT']], o: { api: { sub: 'checks the JWT itself' }, note: { t: 'Every request: JWT to the API. Every 10 minutes: refresh token to us.' } }, m: ['0', '0', '0', 'design'] },
    { ph: '2 · Threats & design', n: 'The gap', h: 'Your turn: how long is too late?',
      p: ['An administrator removes Ravi’s role `ADMIN` one second after he received a fresh access token. The clocks of two servers are never exactly the same, so the checking service accepts a token for another **60 seconds** after its end; that is the default in Spring Security.'],
      task: { k: 'num', q: 'For how many minutes at most can Ravi still act as an administrator?', ans: 11, tol: 0.02, unit: 'minutes',
        learn: [['b', 'jwt-resource-server'], ['h', 'sys', 'clocks-ordering']],
        ok: '10 minutes of lifetime plus 1 minute of tolerance.',
        hint: 'The lifetime of the access token, and then the tolerance for clocks.',
        answer: '**11 minutes.** Decide with the business whether that is acceptable. For most things it is. For the few where it is not, such as transferring money or changing roles, let that one service ask the auth service, or demand a fresh login. Making all tokens last one minute would load every login ten times as often for the sake of a few operations.' } },
    { ph: '2 · Threats & design', n: 'Where to keep them', h: 'Your turn: tokens in the browser',
      p: ['Our web application is JavaScript in a browser. It needs the access token for its requests and has to survive a reload of the page. The danger is a foreign script in the page, for example from a manipulated library (**XSS**).'],
      task: { k: 'mcq', q: 'Where do the two tokens belong?',
        opts: ['Refresh token in an `HttpOnly` cookie, access token in a JavaScript variable', 'Both in `localStorage`', 'Both in cookies that JavaScript can read', 'Refresh token in `localStorage`, access token in the address'],
        ans: 0, why: { 1: 'Every script in the page can read `localStorage` and send its content away. The thief then has days.', 2: 'Readable for scripts, and sent along automatically: the disadvantages of both.', 3: 'Addresses end up in histories, logs and `Referer` headers.' },
        learn: [['b', 'sessions-csrf-cors'], ['h', 'rest', 'sessions-tokens'], ['b', 'owasp-java']],
        hint: 'Which place can a script not read at all, and which of the two tokens would do more damage?',
        answer: '`HttpOnly` means: the browser sends the cookie, but no script can read it. A foreign script can still misuse an **open** page, but it cannot carry the long-lived key away. The access token lives in a variable and is gone after a reload; the page then simply calls `/auth/refresh`. The stricter variant is a small server of your own in front of the web application, a *backend for frontend*, so that the browser never sees any token.' } },
    { ph: '2 · Threats & design', n: 'The contract', tag: 'SOLUTION', h: 'The service on one page',
      p: ['Ten requests, and the refusals are at least as important as the successes. Look at `register` and `forgot`: they always answer 202, whether the address is known or not. The **mail** says what really happened, and only the owner of the mailbox can read it.',
          'Everything that changes something is a `POST`, including the logout. A `GET /logout` could be triggered by an image on a foreign page.'],
      table: [['Request', 'Success', 'Refusals'], ['`POST /auth/register`', '202, always the same', '400 weak password'], ['`POST /auth/verify`', '204', '400 link used or too old'], ['`POST /auth/login`', '200 + JWT + cookie', '401, 403 not confirmed, 429'], ['`POST /auth/refresh` (cookie)', '200 + JWT + new cookie', '401, 403 foreign origin'], ['`POST /auth/logout` (cookie)', '204', '403 foreign origin'], ['`POST /auth/password/forgot`', '202, always the same', ''], ['`POST /auth/password/reset`', '204, ends all sessions', '400'], ['`GET /me`, `GET /admin/accounts`', '200', '401, 403'], ['`GET /.well-known/jwks.json`', '200, public keys', '']],
      c: ['tip', 'For every answer ask: what does an attacker learn from it?'], learn: [['h', 'rest', 'api-first'], ['h', 'rest', 'client-errors']], m: ['10 planned', '0', '0', 'design'] },

    // ───────────── 3 · Passwords
    { ph: '3 · Passwords', n: 'Fast is bad', h: 'Your turn: how long does the database hold?',
      p: ['Suppose the table `account` has been copied. Passwords are not stored, only their hashes, and a hash cannot be calculated backwards. But it can be **tried**: hash every possible password and compare. One graphics card computes about **20 billion** SHA-256 hashes per second.'],
      task: { k: 'num', q: 'How many seconds does it need for all passwords of exactly 8 lower-case letters?', calc: '26**8/20e9', tol: 0.05, unit: 'seconds',
        learn: [['b', 'jca-crypto'], ['b', 'authentication']],
        ok: '26⁸ is about 209 billion.',
        hint: '26 possibilities for each of 8 places: 26⁸. Divide by the speed.',
        answer: 'About **10 seconds**. SHA-256 is made to be fast, and that is exactly wrong here. Password hashes such as **bcrypt**, scrypt or Argon2 are slow on purpose, and the slowness is a parameter. With bcrypt at cost 10 the same card manages a few thousand per second, and the 10 seconds become more than a **year**. Your server needs about a tenth of a second per login, which nobody notices.' } },
    { ph: '3 · Passwords', n: 'What is stored', tag: 'CONCEPT', h: 'A hash that describes itself',
      p: ['Spring’s delegating encoder writes the **method** in front of the hash, bcrypt adds its cost and a random **salt**. The salt makes the hash different every time, so two people with the same password do not have the same entry, and nobody can prepare a table of hashes in advance.',
          'Because the method is part of the text, you can change it later without a migration. The program logs in with an old, weak hash: `matches` still works, and `upgradeEncoding` tells you to hash again. The login is the only moment at which you have the password to do it.'],
      code: { name: 'HashDemo.java', lib: LIB, src: J`import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;

class HashDemo {
  public static void main(String[] args) {
    var encoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();
    String a = encoder.encode("correct horse battery staple"), b = encoder.encode("correct horse battery staple");
    System.out.println("starts with " + a.substring(0, 15) + ", length " + a.length());
    System.out.println("same password, same hash?  " + a.equals(b));
    System.out.println("both match?                " + (encoder.matches("correct horse battery staple", a) && encoder.matches("correct horse battery staple", b)));

    String old = "{bcrypt}" + new BCryptPasswordEncoder(4).encode("correct horse battery staple");
    System.out.println("old hash still matches?    " + encoder.matches("correct horse battery staple", old));
    System.out.println("hash again?                old " + encoder.upgradeEncoding(old) + ", new " + encoder.upgradeEncoding(a));
  }
}`, out: "starts with {bcrypt}$2a$10$, length 68\nsame password, same hash?  false\nboth match?                true\nold hash still matches?    true\nhash again?                old true, new false" },
      c: ['key', 'Never compare hashes with `equals`. Ask the encoder: it reads method, cost and salt from the stored text.'], learn: [['b', 'authentication'], ['b', 'jca-crypto']], m: ['10 planned', '0', '1', 'passwords'] },
    { ph: '3 · Passwords', n: 'A policy', h: 'Your turn: which passwords do we accept?',
      p: ['“One capital letter, one digit, one symbol” gives you `Password1!`. The current recommendation (NIST SP 800-63B-4) is: **length** instead of rules, at least 15 characters if the password is the only protection, a list of **known bad ones**, and no forced change without a reason.',
          'bcrypt brings a limit of its own: it reads only **72 bytes**. Characters and bytes are not the same: `ü` has two bytes and `😀` four, and for `length()` the emoji counts as two. The person sees one character.'],
      task: { k: 'code', q: 'Write `problems(password, email)`. It returns **all** problems, in this order: fewer than 15 characters (as a person counts them), more than 72 bytes in UTF-8, on the list `COMMON` (ignoring case), contains the part of the email before the `@` (ignoring case, only if that has at least 4 characters).',
        code: { given: ['AuthErrors.java'], starter: J`package auth;

import java.nio.charset.StandardCharsets;
import java.util.*;

final class PasswordPolicy {
  static final int MIN_CHARS = 15, MAX_BYTES = 72;
  private static final Set<String> COMMON = Set.of("passwordpassword", "123456789012345", "qwertyuiopasdfgh", "iloveyouiloveyou");
  static final String SHORT = "use at least 15 characters", LONG = "use at most 72 bytes",
      KNOWN = "this password is on every attacker's list", NAME = "do not use your email address";

  static List<String> problems(String password, String email) {
    return password.length() < MIN_CHARS ? List.of(SHORT) : List.of();   // TODO
  }
}`, tests: J`String S = "use at least 15 characters", L = "use at most 72 bytes", K = "this password is on every attacker's list", N = "do not use your email address";
checkEq(List.of(), PasswordPolicy.problems("correct horse battery staple", "asha@corp.in"), "a good one");
checkEq(List.of(S), PasswordPolicy.problems("Tr0ub4dor&3", "asha@corp.in"), "too short, however clever");
String emoji = new String(Character.toChars(0x1F600));
checkEq(List.of(S), PasswordPolicy.problems(emoji.repeat(8), "asha@corp.in"), "8 emojis are 8 characters, not 16");
checkEq(List.of(), PasswordPolicy.problems(emoji.repeat(18), "asha@corp.in"), "18 emojis: 72 bytes");
checkEq(List.of(L), PasswordPolicy.problems(emoji.repeat(19), "asha@corp.in"), "19 emojis: 76 bytes");
checkEq(List.of(), PasswordPolicy.problems("x".repeat(72), "asha@corp.in"), "72 bytes are allowed");
checkEq(List.of(L), PasswordPolicy.problems("x".repeat(73), "asha@corp.in"), "73 are not");
checkEq(List.of(K), PasswordPolicy.problems("PasswordPassword", "asha@corp.in"), "on the list, whatever the case");
checkEq(List.of(N), PasswordPolicy.problems("i am ASHA and i like tea", "Asha@corp.in"), "contains the name");
checkEq(List.of(), PasswordPolicy.problems("i am bo and i like tea", "bo@corp.in"), "short names are found everywhere");
checkEq(List.of(S, N), PasswordPolicy.problems("asha1", "asha@corp.in"), "all problems at once");`, solution: files['PasswordPolicy.java'] },
        learn: [['b', 'chars-codepoints'], ['b', 'text-encoding'], ['b', 'secure-coding']],
        hint: '`password.codePointCount(0, password.length())` counts characters as people do. `getBytes(StandardCharsets.UTF_8).length` counts bytes. Compare lower-case texts, with `Locale.ROOT`.',
        answer: 'Why refuse more than 72 bytes, instead of cutting off quietly? Older libraries did cut, and then two different long passwords opened the same account. In production, replace the four entries by a real list: the service *Have I Been Pwned* offers hundreds of millions, and can be asked with only the first five characters of a hash.' } },
    { ph: '3 · Passwords', n: 'Same answer, same time', h: 'Your turn: what does your login give away?',
      p: ['A login first looks for the account and then checks the password. For unknown addresses it answers at once: “no such user”. A colleague changes the text to “email or password is wrong” and considers the matter closed.'],
      task: { k: 'mcq', q: 'How can an attacker still find out which addresses have an account?',
        opts: ['By the time: unknown addresses are refused in 2 ms, known ones only after bcrypt, about 100 ms', 'By the status code: 401 is only sent for known addresses', 'By the length of the hash in the answer', 'Not at all: the texts are identical'],
        ans: 0, why: { 1: 'Here both are 401. It would be a leak if they differed, though.', 2: 'The answer never contains a hash.', 3: 'A program does not only read, it also measures.' },
        learn: [['b', 'authentication'], ['b', 'secure-coding'], ['b', 'owasp-java']],
        hint: 'What does the server do in the one case that it leaves out in the other?',
        answer: 'So do the same work in both cases: for an unknown address, compare with a **dummy hash** and throw the result away. Registration and “forgot password” leak too (“this address is already taken”), which is why they always answer 202. Is it worth it? For a forum perhaps not; for a clinic or a dating site, the mere existence of an account is the secret.' } },
    { ph: '3 · Passwords', n: 'Random tokens', h: 'Your turn: tokens nobody can guess',
      p: ['The links in our mails and the refresh tokens are random texts. Whoever has such a text is let in, so in our database they are as sensitive as passwords: we store only a hash. The slow bcrypt is not necessary here. It protects secrets that can be **guessed**, and nobody guesses 256 random bits.'],
      task: { k: 'code', q: 'Write `newToken()`: 32 bytes from a secure random generator, as Base64 for URLs, without `=` at the end. And `hash(token)`: SHA-256 of the UTF-8 bytes as 64 lower-case hexadecimal digits.',
        code: { starter: J`package auth;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

final class Secrets {
  static String newToken() {
    return Base64.getEncoder().encodeToString(("" + new Random().nextLong()).getBytes());   // TODO: three mistakes
  }

  static String hash(String token) {
    return Integer.toHexString(token.hashCode());   // TODO
  }
}`, tests: J`String t = Secrets.newToken();
checkEq(43, t.length(), "32 bytes are 43 Base64 characters without padding");
check(t.matches("[A-Za-z0-9_-]+"), "safe in a URL and in a cookie: " + t);
checkEq(32, Base64.getUrlDecoder().decode(t).length, "32 bytes");
var seen = new HashSet<String>();
for (int i = 0; i < 200; i++) seen.add(Secrets.newToken());
checkEq(200, seen.size(), "all different");
checkEq("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", Secrets.hash("abc"), "SHA-256 of abc, from the standard");
checkEq(64, Secrets.hash(t).length(), "64 hexadecimal digits");`, solution: files['Secrets.java'] },
        learn: [['b', 'jca-crypto'], ['b', 'ids-and-protobuf'], ['b', 'secure-coding']],
        hint: '`SecureRandom.nextBytes(byte[])`, `Base64.getUrlEncoder().withoutPadding()`, `MessageDigest.getInstance("SHA-256")`, `HexFormat.of().formatHex(…)`.',
        answer: 'The three mistakes in the starter: `Random` can be calculated in advance from two outputs, a `long` has only 64 bits (and `Random` produces only 48 bits of variety), and the normal Base64 alphabet contains `+` and `/`, which mean something else in addresses. To find a token again, hash what the client sends and look for the hash: that needs no salt, because every token is unique anyway.' } },

    // ───────────── 4 · Accounts & login
    { ph: '4 · Accounts & login', n: 'Locked by default', h: 'Your turn: one more dependency',
      p: ['You add `spring-boot-starter-security` to the P2 project, change nothing else, and start it.'],
      code: { title: 'XML', name: 'pom.xml (extract)', src: `<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security</artifactId></dependency>
<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security-oauth2-resource-server</artifactId></dependency>
<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security-oauth2-client</artifactId></dependency>
<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-jdbc</artifactId></dependency>` },
      task: { k: 'mcq', q: 'What does `GET /employees` answer now, without a login?',
        opts: ['401: everything is locked until you write rules', '200 as before: security has to be switched on first', '500: there is no user table', '404: the controllers are hidden'],
        ans: 0, why: { 1: 'It is the other way round: you open what should be open.', 2: 'Boot creates one user with a random password and prints it to the log.', 3: 'The controllers are there, but the request does not reach them.' },
        learn: [['b', 'security-architecture'], ['b', 'auto-configuration']],
        hint: 'Which mistake would be worse for a security library: too open or too closed by default?',
        answer: 'Everything is **closed** until you say otherwise. Keep that attitude in your own rules: the last one is `anyRequest().authenticated()` or `denyAll()`. If somebody adds an endpoint and forgets the rule, it is then unreachable, which is noticed immediately, and not public, which nobody notices.' } },
    { ph: '4 · Accounts & login', n: 'Five tables', tag: 'CONCEPT', h: 'The schema shows the design',
      p: ['No column contains anything that would let somebody in: password hashes, token hashes, no token. A login is a row in `login_session`, and its refresh tokens belong to it. To end a login, one column is filled: `revoked_at`.',
          'The account has a random `uuid` as its key. It becomes the `sub` in every token, so it leaves the house; a running number would tell everybody how many customers you have. `password_hash` may be empty, for people who only ever come through Google.'],
      code: { title: 'SQL', name: 'src/main/resources/db/migration/V1__accounts.sql', src: V1 },
      c: ['tip', 'Old rows have to go. A nightly job deletes sessions and links that expired a month ago; until then they help to explain what happened.'], learn: [['b', 'migrations'], ['h', 'sql', 'constraints-keys'], ['b', 'postgres-mysql-for-java']],
      show: ['spa', 'ctl', 'svc', 'ses', 'acc', 'db', 'note'], f: [['spa', 'ctl', 'good', 'HTTPS'], ['ctl', 'svc', 'good', ''], ['svc', 'ses', 'good', ''], ['svc', 'acc', 'good', ''], ['ses', 'db', 'good', ''], ['acc', 'db', 'good', '']], o: { note: { t: 'Whoever steals this database can log in nowhere with it' } }, m: ['10 planned', '5', '2', 'accounts'] },
    { ph: '4 · Accounts & login', n: 'Links that work once', h: 'Your turn: consume a link',
      p: ['“Confirm your address” and “reset your password” are links with a random token. Each is valid for one purpose, for a limited time, and **once**. A double click, or a mail program that visits every link in advance, sends the same token twice, perhaps in the same millisecond.'],
      task: { k: 'code', q: 'Write `consume(token, purpose)`. It returns the account id and marks the token as used, or throws `InvalidLinkException` if the token is unknown, expired, used, or meant for something else. Two simultaneous calls must not both succeed.',
        code: { lib: LIB, given: without('OneTimeTokens.java'), starter: J`package auth;

import java.time.*;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

enum Purpose {
  VERIFY_EMAIL(Duration.ofHours(24)), RESET_PASSWORD(Duration.ofMinutes(30));
  final Duration lifetime;
  Purpose(Duration lifetime) { this.lifetime = lifetime; }
}

@Repository
class OneTimeTokens {
  private final JdbcClient db;
  private final Clock clock;

  OneTimeTokens(JdbcClient db, Clock clock) { this.db = db; this.clock = clock; }

  String create(UUID account, Purpose purpose) {
    String token = Secrets.newToken();
    db.sql("insert into one_time_token(hash, account_id, purpose, expires_at) values (?, ?, ?, ?)")
        .params(Secrets.hash(token), account, purpose.name(), OffsetDateTime.now(clock).plus(purpose.lifetime)).update();
    return token;
  }

  UUID consume(String token, Purpose purpose) {
    return db.sql("select account_id from one_time_token where hash = ?").param(Secrets.hash(token)).query(UUID.class).single();   // TODO
  }
}`, tests: J`try (var app = new TestApp(); var pool = java.util.concurrent.Executors.newFixedThreadPool(8)) {
  var links = app.bean(OneTimeTokens.class);
  UUID asha = app.member("asha@corp.in");
  interface Refused { void by(String token, Purpose p, String what); }
  Refused refused = (token, p, what) -> { try { links.consume(token, p); } catch (InvalidLinkException e) { check(true, what); return; } check(false, "accepted: " + what); };
  String t = links.create(asha, Purpose.VERIFY_EMAIL);
  check(app.db().sql("select hash from one_time_token").query(String.class).single().equals(Secrets.hash(t)), "only the hash is stored");
  refused.by(t, Purpose.RESET_PASSWORD, "a link for something else");
  checkEq(asha, links.consume(t, Purpose.VERIFY_EMAIL), "the first use returns the account");
  refused.by(t, Purpose.VERIFY_EMAIL, "the second use");
  refused.by("nonsense", Purpose.VERIFY_EMAIL, "an unknown token");
  String late = links.create(asha, Purpose.RESET_PASSWORD);
  app.clock.forward(Duration.ofMinutes(30));
  refused.by(late, Purpose.RESET_PASSWORD, "after 30 minutes");
  for (int round = 0; round < 20; round++) {
    String race = links.create(asha, Purpose.RESET_PASSWORD);
    var start = new java.util.concurrent.CountDownLatch(1);
    var results = new ArrayList<java.util.concurrent.Future<Boolean>>();
    for (int i = 0; i < 8; i++) results.add(pool.submit(() -> { start.await(); try { links.consume(race, Purpose.RESET_PASSWORD); return true; } catch (InvalidLinkException e) { return false; } }));
    start.countDown();
    int won = 0;
    for (var r : results) if (r.get()) won++;
    checkEq(1, won, "eight at once, one succeeds");
  }
}`, solution: files['OneTimeTokens.java'] },
        learn: [['b', 'jdbc-transactions-batch'], ['h', 'sys', 'lost-updates-write-skew'], ['b', 'jooq-mybatis-jdbc-client']],
        hint: 'Do not ask first and write afterwards. Put all conditions into the `where` of **one** `update`, and look at how many rows it changed.',
        answer: 'An `update … where used_at is null` is a question and a decision in one: the database locks the row, the second statement waits, looks again, and finds nothing to change. **0 rows** means “no”, for whichever reason, and the client does not learn which. Remember this pattern. You will need it again for refresh tokens, and in P4 for stock and payments.' } },
    { ph: '4 · Accounts & login', n: 'Register', tag: 'SOLUTION', h: 'One answer for the caller, two mails for the owner',
      p: ['`create` inserts with `on conflict do nothing` and says whether it worked. There is no “is the address free?” before it, so there is no gap between question and answer. In both cases a password is hashed and a mail is sent, and the caller sees the same 202.',
          'The mail goes out through an event that is delivered **after the commit**. If the transaction fails, nobody receives a link to an account that does not exist. The token stands behind a `#`: browsers do not send this part to servers, so it does not appear in any access log. The page reads it and posts it to `/auth/verify`.'],
      code: { file: 'Mails.java' }, c: ['tip', 'If the process dies between commit and mail, the mail is lost. Here the person asks for a new one. P5 closes this gap with an outbox.'], learn: [['b', 'events'], ['b', 'transactional-deep'], ['h', 'sys', 'sagas-outbox']],
      add: ['mail'], fa: [['svc', 'mail', 'acc2', '']], o: { note: { t: 'Known or unknown address: the same status, the same time, a different mail' } }, m: ['2', '5', '3', 'accounts'] },
    { ph: '4 · Accounts & login', n: 'Lock the account?', h: 'Your turn: stop the guessing',
      p: ['A program tries thousands of passwords. A colleague suggests: “After five wrong attempts we lock the account until support unlocks it.”'],
      task: { k: 'mcq', q: 'What is the main problem with that?',
        opts: ['Anybody can lock out anybody: five wrong passwords for every known address and the company stands still', 'Five attempts are too many', 'bcrypt already prevents guessing', 'The database cannot store the number of attempts'],
        ans: 0, why: { 1: 'People mistype. Five are normal.', 2: 'It slows down each attempt, but 10 per second are still 800,000 a day.', 3: 'It can, that is easy.' },
        learn: [['h', 'rest', 'rate-limit-abuse'], ['b', 'authentication'], ['h', 'rest', 'rate-limit-algorithms']],
        hint: 'Who decides how many wrong attempts there are for your account?',
        answer: 'A protection that the attacker can trigger is a weapon. Better: **waiting times** that grow, per address *and* origin, and that end by themselves. The real owner, coming from another network, is not affected. This does not stop an attacker with a thousand computers who tries one password per account; against that help a limit per network, the blocklist from before, and above all a second factor.' } },
    { ph: '4 · Accounts & login', n: 'Throttle', h: 'Your turn: waiting times that grow',
      p: ['The key is a text like `asha@corp.in|203.0.113.7`. Four failures cost nothing. From the fifth in a row on, the next attempt has to wait: 1 minute, then 2, 4, 8, and never more than 15. A success clears everything.'],
      task: { k: 'code', q: 'Write `waitFor(key)`, `failed(key)` and `succeeded(key)`. Take the time from the `Clock`. Several threads use the object at once.',
        code: { starter: J`package auth;

import java.time.*;
import java.util.*;

class LoginThrottle {
  static final int FREE = 5;
  static final Duration MAX_WAIT = Duration.ofMinutes(15);
  private final Clock clock;

  LoginThrottle(Clock clock) { this.clock = clock; }

  /** How long this key still has to wait; Duration.ZERO if it may try now. */
  Duration waitFor(String key) { return Duration.ZERO; }   // TODO
  void failed(String key) { }                              // TODO
  void succeeded(String key) { }                           // TODO
}`, tests: J`var now = new Instant[] {Instant.parse("2026-04-01T06:00:00Z")};
Clock clock = new Clock() {
  public Instant instant() { return now[0]; }
  public ZoneId getZone() { return ZoneOffset.UTC; }
  public Clock withZone(ZoneId z) { return this; }
};
var t = new LoginThrottle(clock);
for (int i = 0; i < 4; i++) t.failed("asha");
checkEq(Duration.ZERO, t.waitFor("asha"), "four failures are free");
t.failed("asha");
checkEq(Duration.ofMinutes(1), t.waitFor("asha"), "the fifth costs a minute");
checkEq(Duration.ZERO, t.waitFor("ravi"), "somebody else is not affected");
now[0] = now[0].plusSeconds(45);
checkEq(Duration.ofSeconds(15), t.waitFor("asha"), "the time runs");
now[0] = now[0].plusSeconds(15);
checkEq(Duration.ZERO, t.waitFor("asha"), "over");
for (int minutes : new int[] {2, 4, 8, 15, 15}) {
  t.failed("asha");
  checkEq(Duration.ofMinutes(minutes), t.waitFor("asha"), "doubling, up to 15");
  now[0] = now[0].plus(Duration.ofMinutes(minutes));
}
for (int i = 0; i < 100; i++) t.failed("asha");
checkEq(Duration.ofMinutes(15), t.waitFor("asha"), "no overflow after many failures");
t.succeeded("asha");
checkEq(Duration.ZERO, t.waitFor("asha"), "a success clears the wait");
t.failed("asha");
checkEq(Duration.ZERO, t.waitFor("asha"), "and the count");`, solution: files['LoginThrottle.java'] },
        learn: [['b', 'duration-period-zones'], ['b', 'linkedhashmap-lru'], ['b', 'bitwise-operators']],
        hint: 'Store the number of failures and an `Instant` until which the key is blocked. `1L << n` doubles; limit `n` before you shift, because `1L << 64` is 1 again.',
        answer: 'The model solution also limits the **number of keys**: an attacker who sends a new address each time would otherwise fill your memory, and the protection would become the attack. Each instance of the service counts for itself; with several, put the counters into Redis, as we do for the cart in P4. And behind a proxy, `getRemoteAddr()` is the proxy: configure `server.forward-headers-strategy`, but only if the proxy overwrites the header.' } },
    { ph: '4 · Accounts & login', n: 'Login', h: 'Your turn: put the login together',
      p: ['All parts are there: `throttle`, `accounts`, `encoder`, `sessions.start` and the private method `ticket`, which issues the access token. The **order** of the checks is what counts.'],
      task: { k: 'code', q: 'Write `login`. Blocked key: `TooManyAttemptsException`. Unknown address, account without password, wrong password: the same `BadCredentialsException`, after the same work, and each counts as a failure. Right password but not confirmed: `NotVerifiedException`.',
        code: { lib: LIB, given: without('AuthService.java'), starter: files['AuthService.java'].replace(/    String key = Account[\s\S]*?return ticket\(a, sessions\.start\(a\.id\(\)\)\);\n/, `    Account a = accounts.byEmail(email).orElseThrow(BadCredentialsException::new);   // TODO: rewrite
    if (!a.verified()) throw new NotVerifiedException();
    if (!encoder.matches(password, a.passwordHash())) throw new BadCredentialsException();
    return ticket(a, sessions.start(a.id()));
`), tests: J`try (var app = new TestApp()) {
  var service = app.bean(AuthService.class);
  interface Refused { void by(Class<?> type, String email, String password, String what); }
  Refused refused = (type, email, password, what) -> { try { service.login(email, password, "203.0.113.7"); } catch (AuthException e) { checkEq(type, e.getClass(), what); return; } check(false, "let in: " + what); };
  app.member("asha@corp.in");
  var in = service.login(" Asha@Corp.in ", TestApp.GOOD, "203.0.113.7");
  check(in.accessToken().split("\\.").length == 3 && in.refreshToken().length() == 43, "a login brings both tokens");
  service.register("new@corp.in", TestApp.GOOD);
  refused.by(NotVerifiedException.class, "new@corp.in", TestApp.GOOD, "right password, address not confirmed");
  refused.by(BadCredentialsException.class, "new@corp.in", "wrong", "wrong password: do not reveal that the account exists");
  app.bean(Accounts.class).create("google@corp.in", null, true);
  refused.by(BadCredentialsException.class, "google@corp.in", "", "an account without a password");
  refused.by(BadCredentialsException.class, "asha@corp.in", "x".repeat(150), "a very long password is just wrong");
  var encoder = app.bean(org.springframework.security.crypto.password.PasswordEncoder.class);
  encoder.matches("warm up", encoder.encode("warm up"));
  long known = Long.MAX_VALUE, unknown = Long.MAX_VALUE;
  for (int i = 0; i < 4; i++) {
    long t0 = System.nanoTime(); refused.by(BadCredentialsException.class, "asha@corp.in", "wrong" + i, "wrong password");
    long t1 = System.nanoTime(); refused.by(BadCredentialsException.class, "nobody" + i + "@corp.in", "wrong", "unknown address");
    known = Math.min(known, t1 - t0); unknown = Math.min(unknown, System.nanoTime() - t1);
  }
  check(unknown > known / 3, "an unknown address is refused much faster than a known one");
  refused.by(TooManyAttemptsException.class, "asha@corp.in", TestApp.GOOD, "blocked after five failures, even with the right password");
  check(service.login("asha@corp.in", TestApp.GOOD, "198.51.100.1") != null, "from another network the owner gets in");
  app.clock.forward(Duration.ofMinutes(1));
  check(service.login("asha@corp.in", TestApp.GOOD, "203.0.113.7") != null, "and after the wait from here");
}`, solution: files['AuthService.java'] },
        learn: [['b', 'authentication'], ['b', 'secure-coding'], ['b', 'connection-pooling']],
        hint: 'Find out first which hash to compare with: the account’s, or `dummyHash`. Call `matches` in every case, and only then decide. “Not confirmed” comes last, because it reveals that the password was right.',
        answer: 'Note what is **not** there: no `@Transactional`. bcrypt takes a tenth of a second, and a transaction would hold a database connection all that time. With a pool of 10, a hundred logins per second would be the end; as it is, connections are borrowed for a millisecond before and after. In the starter, “not confirmed” came before the password check: anybody could have found out that way who has registered.',
        sol: { m: ['3', '5', '4', 'login'] } } },
    { ph: '4 · Accounts & login', n: 'From outside', tag: 'SOLUTION', h: 'Register, confirm, log in',
      p: ['The program plays both sides: somebody who registers, and somebody who asks for an address that is already taken. The two answers cannot be told apart; the mailbox shows the difference.',
          'The cookie contains the whole protection from the design phase in one line. `__Secure-` at the beginning of its name makes browsers refuse it without `Secure`, and `Path=/auth` keeps it away from all other requests.'],
      code: { name: 'LoginDemo.java', lib: LIB, given: Object.keys(files), src: J`package auth;

class LoginDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp()) {
      String asha = TestApp.credentials("asha@corp.in", TestApp.GOOD);
      show("weak       ", app.send("POST", "/auth/register", TestApp.credentials("asha@corp.in", "asha123")));
      show("register   ", app.send("POST", "/auth/register", asha));
      String token = app.lastLink();
      show("once more  ", app.send("POST", "/auth/register", asha));
      app.mails.forEach(m -> System.out.println("   mail: " + m.subject()));
      show("too early  ", app.send("POST", "/auth/login", asha));
      show("confirm    ", app.send("POST", "/auth/verify", "{\"token\":\"" + token + "\"}"));
      var in = app.send("POST", "/auth/login", asha);
      System.out.println("login      " + in.status() + " " + in.body().replaceAll("eyJ[^\"]+", "eyJ…"));
      System.out.println("   cookie: " + in.header("Set-Cookie").replaceAll("refresh=[^;]+", "refresh=…").replaceAll("Expires=[^;]+; ", ""));
    }
  }
  static void show(String what, TestApp.Reply r) { System.out.println((what + r.status() + " " + r.body()).strip()); }
}`, out: "weak       400 {\"detail\":\"choose another password\",\"status\":400,\"title\":\"Bad Request\",\"problems\":[\"use at least 15 characters\",\"do not use your email address\"]}\nregister   202\nonce more  202\n   mail: Confirm your address\n   mail: You already have an account\ntoo early  403 {\"detail\":\"confirm your email address first\",\"status\":403,\"title\":\"Forbidden\"}\nconfirm    204\nlogin      200 {\"accessToken\":\"eyJ…\",\"tokenType\":\"Bearer\",\"expiresIn\":600}\n   cookie: __Secure-refresh=…; Path=/auth; Max-Age=604800; Secure; HttpOnly; SameSite=Strict" },
      c: ['key', 'Three attributes, three attacks: `HttpOnly` against scripts, `Secure` against listeners, `SameSite` against foreign pages.'], learn: [['b', 'sessions-csrf-cors'], ['h', 'rest', 'transport-secrets']] },

    // ───────────── 5 · Access tokens
    { ph: '5 · Access tokens', n: 'Inside a JWT', tag: 'CONCEPT', h: 'Three parts, two of them readable by everybody',
      p: ['A JWT is `header.payload.signature`, each part in Base64. The header names the algorithm and the key, the payload contains the **claims**: who (`sub`), from whom (`iss`), for whom (`aud`), until when (`exp`). The signature covers the first two parts. Change one letter and it does not fit any more.',
          'Base64 is **not** encryption. Paste any token into a decoder and you can read it. So a JWT protects against changes, not against curiosity: a salary or a phone number does not belong in there.'],
      code: { title: 'JSON', name: 'one of our access tokens, decoded', src: `{ "alg": "RS256", "kid": "MoFII-9m4CVk…" }
{
  "iss": "https://auth.corp.in",
  "aud": "corp-api",
  "sub": "37bc1d37-2101-4ecb-a35f-5e8b9d8e8f62",
  "iat": 1775023200,
  "exp": 1775023800,
  "roles": ["USER"],
  "sid": "d9430def-435a-415c-9c04-9235dd1cd95d"
}` },
      c: ['warn', 'Signed means nobody can change it. It does not mean nobody can read it.'], learn: [['b', 'jwt-resource-server'], ['h', 'rest', 'jwt']],
      show: ['spa', 'ctl', 'svc', 'tok', 'api', 'jwks', 'line', 'note'], f: [['spa', 'ctl', 'good', 'login'], ['ctl', 'svc', 'good', ''], ['svc', 'tok', 'good', ''], ['spa', 'api', 'acc2', 'JWT']], o: { line: { c: ['header', '.', 'payload', '.', 'signature'], l: 'ONE TOKEN' }, note: { t: 'The signature covers header and payload' } }, m: ['3', '5', '4', 'tokens'] },
    { ph: '5 · Access tokens', n: 'Verify by hand', h: 'Your turn: check a signature yourself',
      p: ['Once in your life you should do it by hand; afterwards, use the library. We take the simplest algorithm, **HS256**: the signature is an HMAC-SHA-256 over the text `header.payload`, with a secret that both sides know.'],
      task: { k: 'code', q: 'Write `verify(token, secret)`: true only if the token has exactly three parts, the header is **exactly** ours, and the signature is right. Never throw an exception, whatever arrives.',
        code: { starter: J`package auth;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

final class MiniJwt {
  static final String HEADER = b64("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));

  static String sign(String payload, String secret) {
    String text = HEADER + "." + b64(payload.getBytes(StandardCharsets.UTF_8));
    return text + "." + b64(hmac(text, secret));
  }

  static boolean verify(String token, String secret) {
    return token.startsWith(HEADER);                 // TODO
  }

  static byte[] hmac(String text, String secret) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return mac.doFinal(text.getBytes(StandardCharsets.UTF_8));
    } catch (java.security.GeneralSecurityException e) { throw new IllegalStateException(e); }
  }
  static String b64(byte[] bytes) { return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); }
}`, tests: J`String known = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
check(MiniJwt.verify(known, "your-256-bit-secret"), "the well-known example token");
String t = MiniJwt.sign("{\"sub\":\"ravi\",\"roles\":[\"USER\"]}", "s3cret");
check(MiniJwt.verify(t, "s3cret"), "our own token");
check(!MiniJwt.verify(t, "other"), "another secret");
String[] p = t.split("\\.");
String admin = MiniJwt.b64("{\"sub\":\"ravi\",\"roles\":[\"ADMIN\"]}".getBytes());
check(!MiniJwt.verify(p[0] + "." + admin + "." + p[2], "s3cret"), "a changed payload");
String none = MiniJwt.b64("{\"alg\":\"none\"}".getBytes());
check(!MiniJwt.verify(none + "." + admin + ".", "s3cret"), "alg none, no signature");
String odd = none + "." + admin;
check(!MiniJwt.verify(odd + "." + MiniJwt.b64(MiniJwt.hmac(odd, "s3cret")), "s3cret"), "only our own header is accepted");
for (String bad : List.of("", ".", "..", "...", "abc", p[0] + "." + p[1], t + ".", t + ".x", p[0] + "." + p[1] + ".***")) check(!MiniJwt.verify(bad, "s3cret"), "nonsense: " + bad);`, solution: J`package auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

final class MiniJwt {
  static final String HEADER = b64("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));

  static String sign(String payload, String secret) {
    String text = HEADER + "." + b64(payload.getBytes(StandardCharsets.UTF_8));
    return text + "." + b64(hmac(text, secret));
  }

  static boolean verify(String token, String secret) {
    String[] parts = token.split("\\.", -1);         // -1 keeps empty parts at the end
    if (parts.length != 3 || !parts[0].equals(HEADER)) return false;
    String expected = b64(hmac(parts[0] + "." + parts[1], secret));
    return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8));
  }

  static byte[] hmac(String text, String secret) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return mac.doFinal(text.getBytes(StandardCharsets.UTF_8));
    } catch (java.security.GeneralSecurityException e) { throw new IllegalStateException(e); }
  }
  static String b64(byte[] bytes) { return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); }
}` },
        learn: [['b', 'jca-crypto'], ['b', 'jwt-resource-server'], ['b', 'string-api']],
        hint: '`split("\\\\.", -1)` keeps empty parts. Calculate the signature you **expect**, encode it, and compare it with the third part. `MessageDigest.isEqual` compares in constant time.',
        answer: 'You never decode anything that has not been verified, and you never let the token choose how it is checked. Why not `equals`? It stops at the first difference, so its duration tells how many characters were right already. `MessageDigest.isEqual` always looks at everything.' } },
    { ph: '5 · Access tokens', n: 'Who may sign?', h: 'Your turn: one secret or two keys',
      p: ['With HS256, the same secret signs and verifies. With **RS256** there are two keys: a private one that signs, and a public one that can only verify. The company will have twenty services that check tokens.'],
      task: { k: 'mcq', q: 'Why is HS256 the wrong choice here?',
        opts: ['Each of the twenty services would need the secret, and could then issue tokens itself, for anybody and any role', 'HS256 has been broken', 'HS256 tokens cannot contain roles', 'HS256 is much slower than RS256'],
        ans: 0, why: { 1: 'With a long random secret it is as safe as ever.', 2: 'The content does not depend on the algorithm.', 3: 'It is the other way round, HMAC is faster by far.' },
        learn: [['b', 'jca-crypto'], ['b', 'jwt-resource-server'], ['h', 'rest', 'jwt']],
        hint: 'What does a service need in order to verify, and what else can it do with that?',
        answer: 'With a shared secret, the weakest of the twenty services decides about the safety of all. With RS256 (or the shorter ES256), the private key never leaves the auth service, and the public one may be read by the whole world: that is what `/.well-known/jwks.json` is for. It also prevents a famous mistake: a service that trusts the `alg` in the token can be talked into using the **public** RSA key as an HMAC secret. So always fix the algorithm on the checking side, as `NimbusJwtDecoder` does.',
        sol: { fa: [['tok', 'jwks', 'good', ''], ['api', 'jwks', 'good', '']], o: { note: { t: 'The private key stays here. The public key may go everywhere.' } } } } },
    { ph: '5 · Access tokens', n: 'Issue', tag: 'SOLUTION', h: 'The token, made by the library',
      p: ['`JwtEncoder` does what you did by hand, with the right algorithm. We decide about the claims. `sub` is the account id, because an email address can change and could later belong to somebody else. `kid` says which key was used, so that the other side finds the right one.',
          'The time comes from the injected `Clock`. Without it, no test could look at what happens after ten minutes.'],
      code: { file: 'AccessTokens.java' }, c: ['tip', 'Keep tokens small. They travel with every request, and many servers refuse headers above 8 KB.'], learn: [['b', 'jwt-resource-server'], ['b', 'duration-period-zones']] },
    { ph: '5 · Access tokens', n: 'What goes in', h: 'Your turn: pack the token',
      p: ['Other teams have wishes for the access token, “then we need not ask you”. Remember: it is readable, it lives for ten minutes, and nobody can correct it during that time.'],
      task: { k: 'multi', q: 'Which claims would you accept? (select all that apply)',
        opts: ['The role, `ADMIN` or `USER`', 'The id of the login session', 'The current balance of the account', 'The password hash, for a second check', 'All 400 projects the person may see'],
        ans: [0, 1], learn: [['h', 'rest', 'jwt'], ['b', 'authorization'], ['h', 'rest', 'authorization']],
        hint: 'For each one: is it small, is it harmless if somebody reads it, and does it stay true for ten minutes?',
        answer: 'Role and session id are small, harmless and rarely change. A balance is wrong a second later. A hash must never leave the database. And 400 projects are too large and belong to **one** service, which knows them better: the token says *who* and *which role*, and fine decisions are made where the data is.' } },
    { ph: '5 · Access tokens', n: 'The other side', tag: 'SOLUTION', h: 'How the Employee API checks a token',
      p: ['The checking side needs one address, no secret and no database. The decoder loads the public keys from `jwks.json`, keeps them, and loads again when a token names an unknown `kid`. In a Boot application two lines of configuration do it.',
          'The program plays the Employee API and receives five tokens. The third is the important one: it is **genuine**, signed by us, for the same person, but meant for another service. Without the check of `aud`, the operator of the newsletter tool could use the tokens of its visitors to read salaries. Spring does not check the audience unless you ask for it.'],
      code: { name: 'ResourceServerDemo.java', lib: LIB, given: Object.keys(files), src: J`package auth;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import org.springframework.security.oauth2.jwt.*;

class ResourceServerDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp()) {
      app.member("ravi@corp.in");
      String token = app.login("ravi@corp.in", TestApp.GOOD).access();

      // all that the other service needs
      var decoder = NimbusJwtDecoder.withJwkSetUri(app.url("/.well-known/jwks.json")).build();
      decoder.setJwtValidator(TokenConfig.rules("https://auth.corp.in", "corp-api", app.clock));

      show("genuine     ", decoder, token);
      show("role changed", decoder, changed(token));
      var settings = new AuthSettings("https://auth.corp.in", "newsletter", "", Duration.ofMinutes(10), Duration.ofDays(7), Duration.ofDays(30));
      var newsletter = new AccessTokens(app.bean(JwtEncoder.class), app.bean(KeyRing.class), settings, app.clock);
      show("other API   ", decoder, newsletter.issue(app.bean(Accounts.class).byEmail("ravi@corp.in").orElseThrow(), java.util.UUID.randomUUID()));
      app.clock.forward(Duration.ofMinutes(11));
      show("after 11:00 ", decoder, token);
      app.clock.forward(Duration.ofSeconds(1));
      show("after 11:01 ", decoder, token);
    }
  }

  static String changed(String token) {
    String[] p = token.split("\\.");
    String json = new String(Base64.getUrlDecoder().decode(p[1]), StandardCharsets.UTF_8).replace("USER", "ADMIN");
    return p[0] + "." + Base64.getUrlEncoder().withoutPadding().encodeToString(json.getBytes(StandardCharsets.UTF_8)) + "." + p[2];
  }
  static void show(String what, JwtDecoder decoder, String token) {
    try { System.out.println(what + "  accepted, roles " + decoder.decode(token).getClaimAsStringList("roles")); }
    catch (JwtException e) { System.out.println(what + "  refused: " + e.getMessage().replaceAll("at \\S+Z", "at …")); }
  }
}`, out: "genuine       accepted, roles [USER]\nrole changed  refused: An error occurred while attempting to decode the Jwt: Signed JWT rejected: Invalid signature\nother API     refused: An error occurred while attempting to decode the Jwt: The aud claim is not valid\nafter 11:00   accepted, roles [USER]\nafter 11:01   refused: An error occurred while attempting to decode the Jwt: Jwt expired at …" },
      c: ['key', 'A valid signature says who wrote the token. `aud` says whether it was written for you.'], learn: [['b', 'jwt-resource-server'], ['b', 'authorization-server']], fa: [['tok', 'jwks', 'good', ''], ['api', 'jwks', 'good', '']], m: ['4', '5', '5', 'tokens'] },
    { ph: '5 · Access tokens', n: 'Change the key', h: 'Your turn: a new key without a new login',
      p: ['Keys should be replaced regularly, and at once if one might have leaked. Twenty services have the old public key in memory, and at any moment thousands of tokens signed with it are in use. `KeyRing` holds several keys: the first signs, all of them verify.'],
      task: { k: 'order', q: 'Order the steps of a planned change, so that nobody notices.',
        items: ['generate the new key pair and put it into the secret store', 'publish the new public key in `jwks.json`, next to the old one', 'wait until every service has loaded the keys again', 'sign with the new key from now on', 'wait until the last token signed with the old key has expired', 'remove the old key'],
        learn: [['b', 'secrets-supply-chain'], ['b', 'jwt-resource-server'], ['b', 'tls-keystores']],
        hint: 'A service must know a key **before** the first token arrives that was signed with it, and must forget it only **after** the last one.',
        answer: 'Publish, wait, use, wait, remove: *expand and contract*, as for the database column in P2. With tokens that live for ten minutes, the second wait is about a quarter of an hour. If the key has **leaked**, there is no waiting: remove it at once. All access tokens become invalid, the browsers refresh, and people hardly notice, because the refresh tokens do not depend on any key.' } },

    // ───────────── 6 · Refresh tokens
    { ph: '6 · Refresh tokens', n: 'The stolen key', tag: 'PROBLEM', h: 'A copy looks exactly like the original',
      p: ['A refresh token is valid for days. If somebody copies it, from a backup of the laptop or through malware, the thief can have access tokens made whenever they want. The owner notices nothing, because their own token goes on working. We cannot see who sends it: a copy is as good as the original.',
          'So let us change the rules: each refresh token may be used **once**. The answer contains a new one, and the old one is finished. As long as only one person is using the chain, that works without anybody noticing. As soon as two of them hold the same token, one of them will come second.'],
      c: ['key', 'You cannot recognise a thief by the token. But you can notice that there are two of them.'], learn: [['h', 'rest', 'sessions-tokens'], ['b', 'oauth2-oidc']],
      show: ['spa', 'thief', 'ctl', 'svc', 'ses', 'db', 'line', 'note'], f: [['spa', 'ctl', 'good', 'token 1'], ['thief', 'ctl', 'bad', 'token 1'], ['ctl', 'svc', 'good', ''], ['svc', 'ses', 'good', ''], ['ses', 'db', 'good', '']], o: { line: { c: ['token 1', '→', 'token 2', '→', 'token 3', '→ …'], l: 'ONE SESSION' }, note: { t: 'Every refresh replaces the token. A used token never comes back, unless it was copied.' } }, m: ['4', '5', '5', 'refresh'] },
    { ph: '6 · Refresh tokens', n: 'Caught', h: 'Your turn: follow the theft',
      p: ['Ravi’s browser and a thief both have **token 1**. The thief is faster.'],
      task: { k: 'order', q: 'Put the events in order.',
        items: ['the thief sends token 1 and receives token 2', 'Ravi’s browser sends token 1, which has been used', 'the server revokes the whole session', 'Ravi is asked to sign in again', 'the thief sends token 2 and is refused'],
        learn: [['b', 'oauth2-oidc'], ['x', 'Refresh token protection (RFC 9700)', 'https://www.rfc-editor.org/rfc/rfc9700.html#name-refresh-token-protection', 'IETF']],
        hint: 'The server learns of the theft only when the second of the two arrives.',
        answer: 'The server does not know which of the two is the thief, so it trusts **neither**: the session ends for both. Ravi enters his password again, the thief cannot. If Ravi had been faster, the thief’s attempt would have ended the session in the same way. The thief has minutes instead of days, and there is a trace in the log that you can react to.',
        sol: { f: [['spa', 'ctl', 'bad', 'token 1'], ['thief', 'ctl', 'bad', 'token 2'], ['ctl', 'svc', 'good', ''], ['svc', 'ses', 'bad', ''], ['ses', 'db', 'good', '']], o: { line: { c: ['token 1 used', 'token 1 again!', 'session revoked', 'token 2 refused'] }, note: { t: 'Reuse means: two parties. The session ends for both.' } } } } },
    { ph: '6 · Refresh tokens', n: 'Rotate', h: 'Your turn: the heart of the service',
      p: ['`find(hash)` returns the row with the session, the account and the dates, or throws `InvalidSessionException`. You also have `revoke(session)` and `addToken(session)`. The table `refresh_token` has the column `used_at`.'],
      task: { k: 'code', q: 'Write `rotate(token)`: refuse revoked or expired ones, mark the token as used, return a ticket with the next one. A token that has been used before **ends the session**, and that must still be so after the exception has left the method.',
        code: { lib: LIB, given: without('Sessions.java'), starter: files['Sessions.java'].replace(/  \/\*\* The exception must not[\s\S]*?\n  }\n\n  @Transactional\n  void end/, `  @Transactional
  Ticket rotate(String token) {
    Row r = find(Secrets.hash(token));
    return new Ticket(r.sessionId(), r.accountId(), addToken(r.sessionId()));      // TODO
  }

  @Transactional
  void end`), tests: J`try (var app = new TestApp(); var pool = java.util.concurrent.Executors.newFixedThreadPool(8)) {
  var sessions = app.bean(Sessions.class);
  UUID ravi = app.member("ravi@corp.in");
  interface Refused { void now(String token, String what); }
  Refused refused = (token, what) -> { try { sessions.rotate(token); } catch (InvalidSessionException e) { check(true, what); return; } check(false, "accepted: " + what); };
  var a = sessions.start(ravi);
  var b = sessions.rotate(a.refreshToken());
  checkEq(a.session(), b.session(), "the same session goes on");
  checkEq(ravi, b.account(), "the account is known");
  check(!a.refreshToken().equals(b.refreshToken()), "a new token each time");
  var other = sessions.start(ravi);
  refused.now("nonsense", "an unknown token");
  refused.now(a.refreshToken(), "a used token");
  refused.now(b.refreshToken(), "the newest token of the same session: the revocation must survive the exception");
  check(sessions.rotate(other.refreshToken()) != null, "Ravi's other device is not affected");
  var idle = sessions.start(ravi);
  app.clock.forward(Duration.ofDays(7));
  refused.now(idle.refreshToken(), "seven days without use");
  var busy = sessions.start(ravi);
  for (int day = 6; day < 30; day += 6) { app.clock.forward(Duration.ofDays(6)); busy = sessions.rotate(busy.refreshToken()); }
  app.clock.forward(Duration.ofDays(6));
  refused.now(busy.refreshToken(), "thirty days in total, even if it was used all the time");
  for (int round = 0; round < 20; round++) {
    String token = sessions.start(ravi).refreshToken();
    var start = new java.util.concurrent.CountDownLatch(1);
    var results = new ArrayList<java.util.concurrent.Future<Boolean>>();
    for (int i = 0; i < 8; i++) results.add(pool.submit(() -> { start.await(); try { sessions.rotate(token); return true; } catch (InvalidSessionException e) { return false; } }));
    start.countDown();
    int won = 0;
    for (var r : results) if (r.get()) won++;
    checkEq(1, won, "eight at once, one succeeds");
  }
}`, solution: files['Sessions.java'] },
        learn: [['b', 'transactional-deep'], ['b', 'transaction-pitfalls'], ['h', 'sys', 'lost-updates-write-skew']],
        hint: 'The conditional `update` from the links again: 0 rows means “used before”. Then revoke and throw. But what does `@Transactional` do when a `RuntimeException` leaves the method? Look for an attribute that prevents it.',
        answer: 'Without `noRollbackFor`, the exception would roll back the revocation: the log says “reuse detected”, and the thief carries on. Such mistakes are found only by a test that looks **after** the exception. You could also return a result instead of throwing, or revoke in a transaction of its own (`REQUIRES_NEW`), but the latter would wait for the row this transaction has locked if it had to touch the same one.',
        sol: { m: ['5', '5', '6', 'refresh'] } } },
    { ph: '6 · Refresh tokens', n: 'Two tabs', h: 'Your turn: a thief who is none',
      p: ['Support reports: some people have to sign in again every few hours. They all work with **several tabs** open. After the lunch break the access token has expired in all of them, and all tabs call `/auth/refresh` in the same second, with the same cookie.'],
      task: { k: 'text', q: 'Why does the session end? Name at least two ways to solve it, and what each of them costs.',
        learn: [['b', 'oauth2-oidc'], ['h', 'sys', 'delivery-semantics'], ['x', 'Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API', 'MDN']],
        hint: 'What does the second tab look like from the server’s side? One solution is in the browser, the other one on the server.',
        answer: 'The second tab sends a token that has just been used, exactly like a thief. **In the browser:** let only one tab refresh, with the Web Locks API (`navigator.locks.request("refresh", …)`), and share the result. That costs nothing in security, but it does not help if an answer gets lost on the way. **On the server:** a grace period of a few seconds, in which the token used last is still accepted. It also covers lost answers, but a thief who is quick enough slips through. Many products do both, with a grace period of 10 to 30 seconds. For a bank, leave it out.' } },
    { ph: '6 · Refresh tokens', n: 'The theft, live', tag: 'SOLUTION', h: 'What the thief gets out of it',
      p: ['The whole story over HTTP. The thief copies the cookie, is faster, and gets a working session. Then Ravi’s browser comes with the same token, and both are out.',
          'The last lines show the price of the JWT. The access token that the thief has received remains valid until it expires, although the session is revoked. That is the gap you calculated in the design phase, and the reason why it is ten minutes and not a day.'],
      code: { name: 'TheftDemo.java', lib: LIB, given: Object.keys(files), src: J`package auth;

import java.time.Duration;

class TheftDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp()) {
      app.member("ravi@corp.in");
      String copied = app.login("ravi@corp.in", TestApp.GOOD).refresh();
      app.clock.forward(Duration.ofHours(1));

      var thief = app.refresh(copied);
      System.out.println("thief refreshes        " + thief.status());
      System.out.println("Ravi refreshes         " + app.refresh(copied).status() + "  reuse: session revoked");
      System.out.println("thief refreshes again  " + app.refresh(thief.refresh()).status());
      System.out.println("thief's access token   " + app.get("/me", thief.access()).status() + "  still valid");
      app.clock.forward(Duration.ofSeconds(11 * 60 + 1));
      System.out.println("11 minutes later       " + app.get("/me", thief.access()).status());
      System.out.println("Ravi signs in again    " + app.login("ravi@corp.in", TestApp.GOOD).status());
    }
  }
}`, out: "thief refreshes        200\nRavi refreshes         401  reuse: session revoked\nthief refreshes again  401\nthief's access token   200  still valid\n11 minutes later       401\nRavi signs in again    200" },
      c: ['key', 'Rotation does not prevent a theft. It limits it, and it makes it visible.'], learn: [['b', 'security-testing'], ['b', 'threat-modelling']] },
    { ph: '6 · Refresh tokens', n: 'Password reset', h: 'Your turn: the back door',
      p: ['“Forgot password” is a second way to log in, so it must be as strong as the first. `reset` consumes the link, checks the new password, stores it, and then calls `sessions.endAll(account)`.'],
      task: { k: 'mcq', q: 'Why must a reset end **all** sessions?',
        opts: ['People often reset because somebody else is in their account, and that person has a session', 'The old sessions contain the old password', 'Otherwise the table would grow without limit', 'The new password would not work before that'],
        ans: 0, why: { 1: 'No session contains a password.', 2: 'Expired rows are removed by a job.', 3: 'The login only looks at the account.' },
        learn: [['b', 'authentication'], ['b', 'owasp-java'], ['b', 'mfa-passkeys']],
        hint: 'Why do people change a password that they still know?',
        answer: 'A new password that leaves the intruder’s session alive calms people down and changes nothing. For the same reason, tell the owner by mail about every change of password or address. Another detail in our code: `consume` and the check of the new password are in **one** transaction. If the password is too weak, the exception rolls back and the link can still be used.' } },

    // ───────────── 7 · Filter chains
    { ph: '7 · Filter chains', n: 'The way in', tag: 'CONCEPT', h: 'Spring Security is a row of filters',
      p: ['Before a request reaches the `DispatcherServlet`, it passes a **filter chain**. Each filter does one job: read a token, compare a CSRF value, check the rules. An application can have several chains; the first one whose `securityMatcher` fits is used, and **only** that one.',
          'We need three, because three kinds of requests want different things. `/auth/**` must be reachable without a login. The detour to Google needs an HTTP session for a minute. Everything else demands a valid access token.'],
      table: [['Chain', 'For', 'Session', 'Special filter'], ['1 `open`', '`/auth/**`, `jwks.json`', 'none', 'none'], ['2 `social`', '`/oauth2/**`, `/login/oauth2/**`', 'for the detour', 'OAuth 2 login'], ['3 `api`', 'everything else', 'none', 'bearer token']],
      c: ['key', 'The first matching chain wins, and the others are not asked. The most general one comes last.'], learn: [['b', 'security-architecture'], ['b', 'filters-interceptors'], ['b', 'dp-chain']],
      show: ['spa', 'ctl', 'svc', 'tok', 'line', 'note'], f: [['spa', 'ctl', 'good', 'request'], ['ctl', 'svc', 'good', ''], ['svc', 'tok', 'good', '']], o: { line: { c: ['1 /auth/** open', '2 /oauth2/** Google', '3 everything else: bearer token'], l: 'FILTER CHAINS' }, note: { t: 'The first chain whose matcher fits handles the request alone' } }, m: ['5', '5', '6', 'chains'] },
    { ph: '7 · Filter chains', n: 'One request', h: 'Your turn: GET /admin/accounts, station by station',
      p: ['Ravi (role `USER`) sends `GET /admin/accounts` with a valid access token.'],
      task: { k: 'order', q: 'Put the stations in the order in which the request passes them.',
        items: ['the third chain is chosen: no matcher of the others fits', '`BearerTokenAuthenticationFilter` reads the `Authorization` header', 'the decoder checks signature, issuer, audience and time', 'the claim `roles` becomes the authority `ROLE_USER`', '`AuthorizationFilter` compares with the rule `hasRole("ADMIN")`', 'the answer is 403; the controller is never called'],
        learn: [['b', 'security-architecture'], ['b', 'jwt-resource-server'], ['b', 'authorization']],
        hint: 'First which chain, then who it is, then whether they may.',
        answer: 'First *who*, then *whether*. If the token were missing or expired, the way would end at the third station with **401**; here everything is genuine, only not enough, so **403**. Your controller contains no security code at all, and that is good: nobody can forget it there.' } },
    { ph: '7 · Filter chains', n: 'The rules', h: 'Your turn: configure the API chain',
      p: ['The chains for `/auth/**` and Google exist already. The third is still the most dangerous line in the project: `anyRequest().permitAll()`. Our tokens carry `"roles": ["ADMIN"]`; by default, Spring looks for a claim called `scope` and puts `SCOPE_` in front of it.'],
      task: { k: 'code', q: 'Complete `api` and `roles()`: no HTTP session, `/admin/**` only for the role `ADMIN`, everything else only with a valid token, error pages reachable.',
        code: { lib: LIB, given: without('SecurityConfig.java'), starter: files['SecurityConfig.java'].replace(/    return http\.sessionManagement\(s -> s\.sessionCreationPolicy\(SessionCreationPolicy\.STATELESS\)\)\n[\s\S]*?\.build\(\);\n  }/, `    return http.authorizeHttpRequests(a -> a.anyRequest().permitAll()).build();        // TODO
  }`).replace(/    var authorities = [\s\S]*?return converter;/, `    return new JwtAuthenticationConverter();                                          // TODO: "roles" → ROLE_…`), tests: J`try (var app = new TestApp()) {
  UUID asha = app.member("asha@corp.in");
  app.member("ravi@corp.in");
  app.db().sql("update account set role = 'ADMIN' where id = ?").param(asha).update();
  String admin = app.login("asha@corp.in", TestApp.GOOD).access(), user = app.login("ravi@corp.in", TestApp.GOOD).access();
  checkEq(401, app.send("GET", "/me", null).status(), "no token");
  checkEq(401, app.get("/me", "nonsense").status(), "a broken token");
  checkEq(401, app.get("/me", user.substring(0, user.length() - 4) + "AAAA").status(), "a wrong signature");
  var me = app.get("/me", user);
  checkEq(200, me.status(), "a valid token");
  check(me.body().contains("ravi@corp.in") && me.body().contains("USER"), "it is Ravi: " + me.body());
  checkEq(403, app.get("/admin/accounts", user).status(), "a USER is not an ADMIN");
  var all = app.get("/admin/accounts", admin);
  checkEq(200, all.status(), "an ADMIN may see all accounts");
  check(!all.body().toLowerCase().contains("hash"), "without hashes");
  checkEq(404, app.get("/nowhere", user).status(), "an unknown address with a token");
  checkEq(401, app.send("GET", "/nowhere", null).status(), "without a token not even that is revealed");
  checkEq(null, me.header("Set-Cookie"), "no JSESSIONID: the API is stateless");
  checkEq(401, app.send("POST", "/me", "{}").status(), "a POST without a token fails because of the token, not because of CSRF");
}`, solution: files['SecurityConfig.java'] },
        learn: [['b', 'authorization'], ['b', 'jwt-resource-server'], ['b', 'sessions-csrf-cors']],
        hint: '`JwtGrantedAuthoritiesConverter` has `setAuthoritiesClaimName` and `setAuthorityPrefix`. `hasRole("ADMIN")` looks for the authority `ROLE_ADMIN`. The rules are read from top to bottom, so `anyRequest()` comes last.',
        answer: '`hasRole("ADMIN")` and `hasAuthority("ROLE_ADMIN")` mean the same; mixing them up is the most common reason for an unexplained 403. The line for `DispatcherType.ERROR` prevents another classic: after an error, the request is forwarded internally to `/error`, passes the chain again, and without this rule a 500 would turn into a puzzling 401.',
        sol: { m: ['8', '5', '7', 'chains'] } } },
    { ph: '7 · Filter chains', n: 'permitAll, and yet 401', h: 'Your turn: why does the refresh fail?',
      p: ['An early version had only **one** chain, with `/auth/**` set to `permitAll()` and the bearer filter for everything. The web application adds its access token to every request. Logging in worked. But as soon as the access token had expired, `POST /auth/refresh` answered 401, although the cookie was fine.'],
      task: { k: 'mcq', q: 'What is the reason?',
        opts: ['The bearer filter rejects a broken token before the rules are looked at; `permitAll` does not switch filters off', '`permitAll()` applies to GET requests only', 'The refresh token expires together with the access token', 'The cookie is not sent with POST requests'],
        ans: 0, why: { 1: 'It applies to everything the matcher covers.', 2: 'It lives for seven days.', 3: 'Within the same site it is.' },
        learn: [['b', 'security-architecture'], ['b', 'jwt-resource-server']],
        hint: 'Go back to the order of the stations. Which one says no here, and does it know the rules?',
        answer: '`permitAll` means “no authority is **required**”. It does not mean “do not look”. Whoever sends a token gets it checked, and a bad one ends in 401. So our `/auth/**` has a chain of its own, without that filter. This bug is nasty, because it does not appear while testing: it takes ten minutes to show itself.' } },
    { ph: '7 · Filter chains', n: 'Foreign pages', h: 'Your turn: do we need CSRF protection?',
      p: ['**CSRF**: a foreign page makes your browser send a request to our service, and the browser helpfully adds our cookies. In the configuration, `csrf` is switched off twice. A reviewer wants to know why.'],
      task: { k: 'multi', q: 'Which arguments are correct? (select all that apply)',
        opts: ['The API chain reads a token from the `Authorization` header, and a browser never adds that by itself', 'The refresh cookie has `SameSite=Strict`, so it is not sent with requests from foreign sites', 'The `Origin` check also covers other subdomains of our own company, which count as the same site', 'JSON APIs cannot be attacked by CSRF in principle', 'We use HTTPS'],
        ans: [0, 1, 2], learn: [['b', 'sessions-csrf-cors'], ['h', 'rest', 'cors'], ['x', 'CSRF prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html', 'OWASP']],
        hint: 'CSRF needs a credential that the browser adds **automatically**. Where is there one, and what stops it?',
        answer: 'Without a cookie there is no CSRF, which settles the API. For `/auth/refresh` and `/auth/logout` two things stand in the way: `SameSite=Strict`, and the comparison of `Origin`, because `old-wiki.corp.in` is the same *site* as `app.corp.in`. JSON is no protection in itself: our refresh has no body at all. HTTPS prevents listening, not sending. If you switch a protection off, write the reason next to it, as our code does.' } },
    { ph: '7 · Filter chains', n: 'Not only roles', h: 'Your turn: the most common hole of all',
      p: ['The Employee API now checks tokens. A colleague adds: `GET /payslips/{id}`, with the rule `authenticated()`. Payslips have running numbers.'],
      code: { title: 'JAVA', norun: true, name: 'in the Employee API', src: J`@GetMapping("/payslips/{id}")
Payslip one(@PathVariable long id) { return payslips.findById(id).orElseThrow(NotFoundException::new); }` },
      task: { k: 'mcq', q: 'Ravi changes the number in the address from 4711 to 4712. What happens, and what is the right repair?',
        opts: ['He sees Asha’s payslip; load it with the id **and** the owner from the token, and answer 404 otherwise', 'He gets 403, because the token contains his role', 'He sees Asha’s payslip; use random ids, then nobody can guess them', 'He sees Asha’s payslip; hide the number in the web page'],
        ans: 0, why: { 1: 'The role says nothing about whose payslip it is. Nobody asked.', 2: 'It makes guessing harder, but ids also appear in links, logs and mails.', 3: 'The attacker does not use your web page.' },
        learn: [['h', 'rest', 'owasp-api'], ['b', 'authorization'], ['h', 'rest', 'authorization']],
        hint: 'Which question did nobody ask: who is it, which role do they have, or whom does this row belong to?',
        answer: 'It is called **broken object level authorization** and has been number one on the OWASP list for APIs for years. Roles decide about *kinds* of actions; whether this **row** is yours can only be decided where the data is: `findByIdAndOwner(id, jwt.getSubject())`. And 404 rather than 403, because “forbidden” would confirm that payslip 4712 exists. Write a test for it with two users: every endpoint with an id in its path needs one.' } },

    // ───────────── 8 · Google login
    { ph: '8 · Google login', n: 'A trip and back', tag: 'CONCEPT', h: 'Google says who it is, not what they may do',
      p: ['With “Sign in with Google”, the person enters their password at Google and never here. We get back an **ID token**, signed by Google, with a permanent number for the person (`sub`), the address, and whether Google has confirmed it. The protocol is OpenID Connect, on top of the **authorization code flow** of OAuth 2.',
          'After that, our own machinery takes over: we look for the account, start a session, set our cookie. The other services never see a token from Google; for them it makes no difference how somebody signed in.'],
      c: ['key', 'Google proves the identity once. The session, the roles and the tokens are ours.'], learn: [['b', 'oauth2-oidc'], ['h', 'rest', 'oauth2']],
      show: ['spa', 'goog', 'ctl', 'svc', 'ses', 'db', 'line', 'note'], f: [['spa', 'goog', 'good', ''], ['goog', 'ctl', 'good', 'code'], ['ctl', 'svc', 'good', ''], ['svc', 'ses', 'good', ''], ['ses', 'db', 'good', '']], o: { ctl: { l: 'OAuth 2 filters', sub: 'Spring Security' }, svc: { l: 'SocialLogin', sub: 'finds the account' }, line: { c: ['redirect', 'login at Google', 'code', 'ID token', 'account', 'our session'], l: 'THE FLOW' }, note: { t: 'The password stays at Google, the tokens for our services come from us' } }, m: ['8', '5', '7', 'google'] },
    { ph: '8 · Google login', n: 'The flow', h: 'Your turn: who talks to whom?',
      p: ['The clever part of the code flow: what travels through the browser is worthless without what goes directly from server to server.'],
      task: { k: 'order', q: 'Order the steps of the authorization code flow.',
        items: ['the browser opens `/oauth2/authorization/google`', 'our service redirects to Google, with `state`, `nonce` and `code_challenge`', 'the person signs in at Google', 'Google redirects back to us with a short-lived `code`', 'our service exchanges the code for tokens, directly with Google, with its secret and the `code_verifier`', 'our service checks the ID token and starts its own session'],
        learn: [['b', 'oauth2-oidc'], ['h', 'rest', 'oauth2']],
        hint: 'Google sends the code through the browser, but not the tokens.',
        answer: 'The **code** passes through the address bar, where it might be seen; it is valid once, for about a minute, and only together with our secret. The three random values each prevent an attack: `state` ties the answer to this browser, `nonce` ties the ID token to this login, and `code_verifier` proves that whoever redeems the code is the one who started. Spring Security does all of that; you should be able to explain it.' } },
    { ph: '8 · Google login', n: 'PKCE', h: 'Your turn: prove that you started it',
      p: ['**PKCE** (say “pixy”): before the redirect, the client invents a random `verifier` and sends only its hash along, the `challenge`. When it redeems the code, it shows the verifier. Somebody who has caught the code does not have it, and cannot calculate it from the challenge.'],
      task: { k: 'code', q: 'Write `challenge(verifier)`, the method **S256**: Base64 for URLs without padding, over the SHA-256 hash of the ASCII bytes. And `matches(verifier, challenge)`, which the other side calls: a verifier has 43 to 128 characters from `A–Z a–z 0–9 - . _ ~`, everything else is refused.',
        code: { starter: J`package auth;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.Base64;

final class Pkce {
  static String challenge(String verifier) {
    return Base64.getEncoder().encodeToString(verifier.getBytes(StandardCharsets.US_ASCII));   // TODO
  }

  static boolean matches(String verifier, String challenge) {
    return challenge(verifier).equals(challenge);   // TODO
  }
}`, tests: J`String v = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk", c = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
checkEq(c, Pkce.challenge(v), "the example from RFC 7636");
check(Pkce.matches(v, c), "verifier and challenge belong together");
check(!Pkce.matches(v.replace('d', 'e'), c), "another verifier");
check(!Pkce.matches(c, c), "the challenge itself is of no use");
check(!Pkce.matches("short", Pkce.challenge("short")), "shorter than 43 characters");
check(Pkce.matches("a".repeat(128), Pkce.challenge("a".repeat(128))), "128 are allowed");
check(!Pkce.matches("a".repeat(129), Pkce.challenge("a".repeat(129))), "129 are not");
check(!Pkce.matches("a".repeat(42) + "+", Pkce.challenge("a".repeat(42) + "+")), "a character that is not allowed");
check(Pkce.matches("a".repeat(40) + ".~-_", Pkce.challenge("a".repeat(40) + ".~-_")), "all four special characters");`, solution: J`package auth;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.Base64;

final class Pkce {
  static String challenge(String verifier) {
    try {
      byte[] hash = MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII));
      return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
    } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
  }

  static boolean matches(String verifier, String challenge) {
    return verifier.matches("[A-Za-z0-9._~-]{43,128}")
        && MessageDigest.isEqual(challenge(verifier).getBytes(StandardCharsets.US_ASCII), challenge.getBytes(StandardCharsets.US_ASCII));
  }
}` },
        learn: [['b', 'oauth2-oidc'], ['b', 'regex'], ['x', 'RFC 7636', 'https://www.rfc-editor.org/rfc/rfc7636#appendix-B', 'IETF']],
        hint: 'You have all the parts from `Secrets`. A regular expression checks characters and length at once: `[…]{43,128}`; put the `-` last in the brackets.',
        answer: 'PKCE was invented for apps on phones, which cannot keep a secret. Today it is recommended for **every** client (RFC 9700), also for servers with a secret, because it ties the code to the browser session in which the flow began.' } },
    { ph: '8 · Google login', n: 'The redirect', tag: 'SOLUTION', h: 'What Spring Security sends along',
      p: ['Client id and secret in the configuration are enough; Boot knows the addresses of Google. The program looks at the redirect and lists the parameters. The random ones are shown by their length only.',
          'This is as far as a test without Google can go. For the way back, the next task tests the decision about the account directly; the exchange of the code is the library’s job, and you check it once by hand with a real client id.'],
      code: { name: 'RedirectDemo.java', lib: LIB, given: Object.keys(files), src: J`package auth;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.TreeMap;

class RedirectDemo {
  public static void main(String[] args) throws Exception {
    String google = "--spring.security.oauth2.client.registration.google.";
    try (var app = new TestApp(google + "client-id=corp-web", google + "client-secret=from-the-secret-store")) {
      var r = app.send("GET", "/oauth2/authorization/google", null);
      URI to = URI.create(r.header("Location"));
      System.out.println(r.status() + " → " + to.getHost() + to.getPath());
      var sorted = new TreeMap<String, String>();
      for (String part : to.getRawQuery().split("&")) sorted.put(part.split("=", 2)[0], URLDecoder.decode(part.split("=", 2)[1], StandardCharsets.UTF_8));
      sorted.forEach((k, v) -> System.out.println("  " + k + " = " + (Set.of("state", "nonce", "code_challenge").contains(k) ? "(" + v.length() + " random characters)" : v.replaceAll(":\\d+/", ":…/"))));
      System.out.println("the client secret is " + (r.header("Location").contains("from-the-secret-store") ? "in the address!" : "not in the address"));
    }
  }
}`, out: "302 → accounts.google.com/o/oauth2/v2/auth\n  client_id = corp-web\n  code_challenge = (43 random characters)\n  code_challenge_method = S256\n  nonce = (43 random characters)\n  redirect_uri = http://127.0.0.1:…/login/oauth2/code/google\n  response_type = code\n  scope = openid profile email\n  state = (44 random characters)\nthe client secret is not in the address" },
      c: ['tip', 'Register the exact redirect address at Google. A pattern with `*` is an invitation to send codes elsewhere.'], learn: [['b', 'oauth2-oidc'], ['b', 'externalized-config']] },
    { ph: '8 · Google login', n: 'Same person?', h: 'Your turn: the prepared account',
      p: ['A thief registers at our service with **victim@gmail.com** and a password of their own. They cannot confirm the address, so the account just sits there. Weeks later the real owner clicks “Sign in with Google”. Our code finds an account with this address and connects it.'],
      task: { k: 'mcq', q: 'What happens if the code does nothing but connect and mark the account as confirmed?',
        opts: ['The thief’s password works from now on: both use the same account', 'Nothing: the thief never confirmed the address', 'Google refuses the login', 'The owner sees an empty account and registers again'],
        ans: 0, why: { 1: 'That was the only thing keeping them out, and it has just been confirmed, by the owner.', 2: 'Google knows nothing about our accounts.', 3: 'They have no reason to be suspicious.' },
        learn: [['b', 'oauth2-oidc'], ['b', 'threat-modelling']],
        hint: 'What did the thief leave behind in that account?',
        answer: '*Pre-account hijacking*: the attack takes place **before** the victim arrives. The way out: an account that was never confirmed belongs to nobody, so whatever is in it (password, sessions) is thrown away before it is connected. And in the other direction: if the provider says that **it** has not confirmed the address, we connect nothing at all.' } },
    { ph: '8 · Google login', n: 'Link accounts', h: 'Your turn: find the right account',
      p: ['The table `identity` remembers that “subject 1078 at google” belongs to an account. You have `accounts.create(email, hash, verified)`, `byEmail`, `setPassword`, `setVerified` and `sessions.endAll`.'],
      task: { k: 'code', q: 'Write `accountFor`. A known subject: its account, whatever the address is now. A new one with an address the provider has not confirmed: `NotVerifiedException`. Otherwise create an account without a password, or connect the existing one; if that was never confirmed, first remove its password and its sessions.',
        code: { lib: LIB, given: without('Identities.java'), starter: J`package auth;

import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Identities {
  private final JdbcClient db;
  private final Accounts accounts;
  private final Sessions sessions;

  Identities(JdbcClient db, Accounts accounts, Sessions sessions) { this.db = db; this.accounts = accounts; this.sessions = sessions; }

  @Transactional
  UUID accountFor(String provider, String subject, String email, boolean emailVerified) {
    return accounts.byEmail(email).map(Account::id).orElseGet(() -> accounts.create(email, null, true).orElseThrow());   // TODO
  }
}`, tests: J`try (var app = new TestApp()) {
  var ids = app.bean(Identities.class);
  var accounts = app.bean(Accounts.class);
  UUID neu = ids.accountFor("google", "1", "New@gmail.com", true);
  Account a = accounts.byEmail("new@gmail.com").orElseThrow();
  checkEq(neu, a.id(), "a new account");
  check(a.verified() && a.passwordHash() == null, "confirmed, without a password");
  checkEq(neu, ids.accountFor("google", "1", "renamed@gmail.com", true), "the subject counts, not the address");
  check(accounts.byEmail("renamed@gmail.com").isEmpty(), "no second account");
  UUID asha = app.member("asha@corp.in");
  checkEq(asha, ids.accountFor("google", "2", "asha@corp.in", true), "connected with the existing account");
  checkEq(200, app.login("asha@corp.in", TestApp.GOOD).status(), "her password still works");
  try { ids.accountFor("google", "3", "ravi@corp.in", false); check(false, "connected with an address that Google has not confirmed"); } catch (NotVerifiedException e) { check(true, "refused"); }
  check(accounts.byEmail("ravi@corp.in").isEmpty(), "and nothing was created");

  app.send("POST", "/auth/register", TestApp.credentials("victim@gmail.com", TestApp.GOOD));             // the thief prepares the account
  UUID prepared = accounts.byEmail("victim@gmail.com").orElseThrow().id();
  String session = app.bean(Sessions.class).start(prepared).refreshToken();
  checkEq(prepared, ids.accountFor("google", "4", "victim@gmail.com", true), "the owner arrives through Google");
  check(accounts.get(prepared).verified(), "the account is confirmed now");
  checkEq(401, app.login("victim@gmail.com", TestApp.GOOD).status(), "the thief's password must not work");
  checkEq(401, app.refresh(session).status(), "nor a prepared session");
}`, solution: files['Identities.java'] },
        learn: [['b', 'oauth2-oidc'], ['b', 'transactional-deep']],
        hint: 'First look into `identity`. Then the `emailVerified` check. `create` returns an empty `Optional` if the address is taken; then `byEmail` finds the account, and `verified()` decides whether to clear it. At the end, insert the row into `identity`.',
        answer: 'Why not identify people by their address? Because it is not permanent: companies give `info@` or the address of a former colleague to somebody else, and the account would go with it. `sub` never changes and is never given to another person. We store it together with the provider, because “1078” at another provider is somebody else.',
        sol: { m: ['10', '5', '8', 'google'] } } },

    // ───────────── 9 · Release
    { ph: '9 · Release', n: 'Secrets', tag: 'CONCEPT', h: 'What must never be in Git',
      p: ['This service has three secrets: the password of the database, the client secret of Google, and the private key, which is the most valuable of all: whoever has it can be anybody. They come from the environment or from a secret store such as Vault or the one of your cloud, never from the repository. Deleting them in a later commit does not help, because Git remembers.',
          'Our `KeyRing` is a bean without a default. If the production configuration forgets the key, the application does **not start**. A convenient “then I will generate one” would work in every test, and in production each instance would sign with a key of its own.'],
      code: { title: 'YAML', name: 'application.yaml', src: `spring:
  datasource:
    url: jdbc:postgresql://db:5432/auth
    username: auth
    password: \${AUTH_DB_PASSWORD}
  security.oauth2.client.registration.google:
    client-id: \${GOOGLE_CLIENT_ID}
    client-secret: \${GOOGLE_CLIENT_SECRET}
auth:
  issuer: https://auth.corp.in
  audience: corp-api
  web-origin: https://app.corp.in
  access-token: 10m
  refresh-idle: 7d
  session-max: 30d
server:
  forward-headers-strategy: native        # behind a proxy that overwrites X-Forwarded-*` },
      c: ['key', 'A missing secret must stop the start. A default for a secret is a hole.'], learn: [['b', 'secrets-supply-chain'], ['b', 'externalized-config'], ['b', 'kubernetes-config']],
      show: ['spa', 'goog', 'ctl', 'svc', 'ses', 'acc', 'db', 'tok', 'mail', 'api', 'jwks', 'note'], f: [['spa', 'ctl', 'good', 'HTTPS'], ['goog', 'ctl', 'acc2', ''], ['ctl', 'svc', 'good', ''], ['svc', 'ses', 'good', ''], ['svc', 'acc', 'good', ''], ['ses', 'db', 'good', ''], ['acc', 'db', 'good', ''], ['svc', 'tok', 'good', ''], ['svc', 'mail', 'acc2', ''], ['tok', 'jwks', 'good', ''], ['api', 'jwks', 'good', '']], o: { ctl: { l: 'AuthController', sub: 'HTTP ↔ Java' }, svc: { l: 'AuthService', sub: 'register · login' }, note: { t: 'Three secrets: database password, Google client secret, private key' } }, m: ['10', '5', '8', 'release'] },
    { ph: '9 · Release', n: 'What to log', h: 'Your turn: traces without treasures',
      p: ['After an incident, the log is all you have. At the same time, many people and programs read it, and it is stored in places that are protected less well than the database.'],
      task: { k: 'multi', q: 'What belongs in the log? (select all that apply)',
        opts: ['“refresh token reused”, with session id and account id', '“login failed”, with account id and network address', 'The `Authorization` header, to be able to repeat requests', 'The wrong password that was entered', '“role changed”, with who, whose, and when'],
        ans: [0, 1, 4], learn: [['b', 'logging'], ['b', 'secure-coding'], ['b', 'specifications-auditing']],
        hint: 'Imagine the log on a foreign screen. Which line would let somebody in?',
        answer: 'Log **events**, never credentials. A token in the log is as good as a stolen one, and a “wrong” password is usually the right one with a typing mistake, or the right one for another site. That is also why our records `Account` and `Credentials` have their own `toString`: a careless `log.debug("{}", in)` prints nothing. Network addresses are personal data, so decide how long you keep them.' } },
    { ph: '9 · Release', n: 'The emergency', h: 'Your turn: the key is on GitHub',
      p: ['Friday, 17:40. A colleague calls: the private key of the auth service has been in a public repository since this morning.'],
      task: { k: 'text', q: 'What do you do in the first ten minutes, and what afterwards? Which people have to sign in again?',
        learn: [['b', 'secrets-supply-chain'], ['b', 'production-readiness'], ['b', 'jwt-resource-server']],
        hint: 'What can somebody do with the key, and what not? What becomes invalid if you take it out of `KeyRing`, and what does not depend on it?',
        answer: '**At once:** generate a new key, make it the only one in `KeyRing`, deploy. Then make sure that the other services **forget** the old one: they keep keys in memory, so restart them or wait for their cache to run out. Forged tokens are now refused. **Nobody** has to sign in again: the refresh tokens are random and lie in our database, so browsers simply fetch a new access token. **Afterwards:** search the logs of all services since this morning for tokens with a `sid` that does not exist in `login_session`, which is how you recognise forged ones. Remove the key from the repository, although that alone would have helped nothing. Finally, ask how it got there, and add a scanner for secrets to the pipeline. It pays to have rehearsed this once.' } },
    { ph: '9 · Release', n: 'Tests that attack', tag: 'CONCEPT', h: 'Test the refusals',
      p: ['A login that works is noticed by everybody. A protection that no longer works is noticed by nobody. So most tests of this service check that something is **refused**, and each attack from the design phase has one that carries its name.',
          'For the services that only check tokens, `spring-security-test` helps: `with(jwt().authorities(…))` puts a login into a MockMvc request, without keys. It skips the decoder, though, so you also need one test with real tokens, wrong audience and expired ones included.'],
      table: [['Attack', 'Test'], ['tried passwords', 'sixth attempt: 429, even with the right password'], ['finding addresses', 'same status and similar time for known and unknown'], ['stolen refresh token', 'reuse ends the session, also after the exception'], ['parallel use', 'eight threads, one winner'], ['token for another service', 'wrong `aud`: refused'], ['prepared account', 'password is gone after the Google login'], ['somebody else’s data', 'two users, id swapped: 404']],
      c: ['tip', 'Every reported hole first becomes a failing test, then a repair.'], learn: [['b', 'security-testing'], ['b', 'testing-concurrency']] },
    { ph: '9 · Release', n: 'What is missing', h: 'Your turn: an honest list',
      p: ['The service is good enough to learn from and to talk about. Would you put a bank behind it?'],
      task: { k: 'multi', q: 'Which gaps matter most before real customers depend on it? (select all that apply)',
        opts: ['A second factor or passkeys: a stolen password is still enough', 'Limits per network and for mails: somebody can have thousands of reset mails sent', 'A page with all devices, to end a session yourself', 'Tokens should be encrypted twice', 'The service should be rewritten without Spring'],
        ans: [0, 1, 2], learn: [['b', 'mfa-passkeys'], ['h', 'rest', 'rate-limit-abuse'], ['b', 'authorization-server']],
        hint: 'Go through the attacks once more: which one still works with little effort?',
        answer: '**Passkeys** come first. They cannot be phished, because the browser only uses them on the right domain, and Spring Security supports them (`http.webAuthn(…)`). A limit for mails prevents that your service is used to annoy other people. The device list is almost finished: `login_session` has everything it needs. And if other companies’ applications are to sign in with you, switch to Spring Authorization Server instead of inventing more endpoints.' } },
    { ph: '9 · Release', n: 'Design review', h: 'Your turn: defend the two tokens',
      p: ['In the interview: “You look into the database at every refresh anyway. Why do you need JWTs at all? A session id in Redis would be simpler.”'],
      task: { k: 'text', q: 'Answer in a few sentences. When is the other side right?',
        learn: [['h', 'rest', 'sessions-tokens'], ['b', 'interview-spring'], ['b', 'interview-microservices-system']],
        hint: 'Compare how often each check happens, who has to be reachable for it, and how many services there are.',
        answer: 'Each person refreshes once in ten minutes but sends perhaps a hundred requests in that time, to several services. With JWTs only the **refresh** needs us; all other checks happen locally, and if the auth service is down for five minutes, hardly anybody notices. A central session store would be asked for every request of every service and must never fail. The price is the gap of up to eleven minutes. The other side is right for **one** application with its own backend: there, a session in a cookie is simpler, can be revoked at once, and needs no refresh, no rotation and no second token. Choose JWTs because you have many services, not because they are modern.' } },
    { ph: '9 · Release', n: 'What next', tag: 'RECAP', h: 'What you built, and where it leads',
      p: ['An auth service that stores nothing a thief could use, tells callers nothing they should not know, and notices when a token has been copied. The cryptography came from the library; the decisions were yours, and nearly all the holes in real systems are in the decisions.',
          'P4 leaves the login behind and builds a shop: a cart in Redis, stock that must not go below zero, and payments that may be repeated but never charged twice. You will meet the conditional `update` again there.'],
      table: [['Principle', 'Where you used it'], ['Closed unless opened', '`anyRequest().authenticated()`, `denyAll()`'], ['Store nothing that lets somebody in', 'hashes of passwords and tokens'], ['One statement decides', '`update … where used_at is null`'], ['The same answer for everybody', 'register, forgot, login'], ['Short-lived or revocable', 'access token, refresh token'], ['Signed by us **and** meant for us', '`iss` and `aud`'], ['Test the refusals', 'one test per attack']],
      c: ['key', 'Security is not a feature at the end. It is what you refuse, and how you say no.'], learn: [['b', 'security-architecture'], ['b', 'threat-modelling']], o: { note: { t: 'Next: P4 · E-commerce Monolith' } }, m: ['10', '5', '8', 'done'] },
  ],
};

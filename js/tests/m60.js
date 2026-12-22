export default {
'langchain4j-basics': [
  ['m', 'What do you write for an AI service in LangChain4j?', ['An abstract class', 'An interface with annotated methods', 'An XML file', 'A subclass of ChatModel'], 1, 'The implementation is created at run time.'],
  ['m', 'Which JDK mechanism fits the implementation of an interface at run time?', ['java.lang.reflect.Proxy', 'Serialization', 'ClassLoader.getResource', 'ServiceLoader'], 0, 'Each call lands in an InvocationHandler.'],
  ['m', 'What are placeholders in LangChain4j templates like?', ['{name}', '#{name}', '%s', '{{name}}'], 3, 'Spring AI uses single braces.'],
  ['m', 'What does `@V("shop")` do?', ['It validates the value', 'It makes the parameter optional', 'It binds a parameter to the placeholder {{shop}}', 'It stores the value in memory'], 2, 'That way you do not depend on compiled parameter names.'],
  ['m', 'What does `{{it}}` stand for?', ['The only parameter of the method', 'The last answer', 'The iterator', 'The system text'], 0, 'With one parameter no annotation is needed.'],
  ['m', 'A method has two String parameters without annotations. What happens at the call?', ['Both are joined', 'The second is ignored', 'The first is the system text', 'IllegalConfigurationException'], 3, 'It is not clear which one is the user message.'],
  ['m', 'What does the return type `enum Mood` cause?', ['A random value', 'The names are listed in the request and the answer is converted', 'A numeric answer', 'A compile error'], 1, 'If the answer does not fit, an OutputParsingException follows.'],
  ['m', 'How do you get separate conversations for each user?', ['One service per user', 'With @V("user")', 'With @MemoryId and chatMemoryProvider', 'It happens automatically'], 2, 'The provider creates a memory for each id.'],
  ['m', 'What does `MessageWindowChatMemory` keep when shortening?', ['The system message and the newest messages', 'Only the oldest messages', 'Only tool results', 'Nothing'], 0, 'The system message is not removed.'],
  ['m', 'What do you implement to keep memories in a database?', ['ChatModel', 'EmbeddingStore', 'ToolProvider', 'ChatMemoryStore'], 3, 'It loads, updates and deletes the messages for an id.'],
  ['m', 'How does a tool learn whose conversation it is without asking the model?', ['Through @P', 'Through @ToolMemoryId', 'Through System.getenv', 'Through the description'], 1, 'The value does not appear in the schema for the model.'],
  ['m', 'What does `Result<String>` offer beyond the text?', ['A second answer', 'The source code of the model', 'Tokens, finish reason, tool executions and sources', 'Nothing'], 2, 'Important for cost and metrics.'],
  ['m', 'What does `reprompt(…)` of an output guardrail do?', ['It asks the model again with a hint', 'It deletes the memory', 'It sends the answer anyway', 'It restarts the application'], 0, 'retry would ask again without a hint.'],
  ['m', 'What does the model learn when a tool throws a `RuntimeException`?', ['Nothing', 'The stack trace', 'That the application ended', 'The message as the tool result'], 3, 'So it can react.'],
  ['m', 'What is the default when the model asks for a tool that does not exist?', ['It is ignored', 'An exception', 'The first tool is taken', 'An empty result'], 1, 'With hallucinatedToolNameStrategy you can return a text to the model instead.'],
  ['m', 'After how many tool rounds does the loop end by default?', ['3', '10', '100', 'Never'], 2, 'Lower it with maxToolCallingRoundTrips.'],
  ['m', 'What is dangerous about `ai.isSpam(mail)` in a stream over 5,000 mails?', ['It looks local but is 5,000 paid network calls', 'Streams cannot call interfaces', 'The heap overflows', 'Nothing'], 0, 'The interface hides time and cost.'],
  ['m', 'Two requests with the same memory id run in parallel. What is the problem?', ['None', 'The second waits automatically', 'The model refuses', 'The messages may be mixed up'], 3, 'One id must not be used concurrently; lock or reject.'],
  ['m', 'Your application runs on Quarkus. Which library is the obvious one?', ['Spring AI', 'LangChain4j with its Quarkus extension', 'Neither works', 'Only an HTTP client'], 1, 'Choose by the framework you use.'],
  ['m', 'How do you test business logic that uses an AI service?', ['Only with the real provider', 'Not at all', 'Replace the interface with a lambda or a small class', 'With Thread.sleep'], 2, 'It is an ordinary Java interface.'],
  ['o', `interface Greeter { String greet(String name); }
public class Main {
  public static void main(String[] args) {
    var g = (Greeter) java.lang.reflect.Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {Greeter.class},
        (proxy, method, a) -> method.getName() + ":" + a[0]);
    System.out.println(g.greet("Asha"));
  }
}`, ['Asha', 'greet:Asha', 'null', 'A compile error'], 1, 'The handler receives the method and arguments and returns the result.'],
  ['o', `String template = "Write to {{name}} about {{topic}}";
var values = new TreeMap<>(Map.of("name", "Asha", "topic", "A-17"));
for (var e : values.entrySet()) template = template.replace("{{" + e.getKey() + "}}", e.getValue());
System.out.println(template);`, ['Write to Asha about A-17', 'Write to {{name}} about A-17', 'Write to A-17 about Asha', 'Write to {Asha} about {A-17}'], 0, 'Both placeholders are replaced.'],
  ['o', `enum Mood { ANGRY, HAPPY }
public class Main {
  public static void main(String[] args) {
    for (String s : new String[] {"angry\\n", "very angry"}) {
      try { System.out.print(Mood.valueOf(s.strip().toUpperCase()) + " "); }
      catch (IllegalArgumentException e) { System.out.print("unreadable "); }
    }
    System.out.println();
  }
}`, ['unreadable unreadable', 'ANGRY ANGRY', 'unreadable ANGRY', 'ANGRY unreadable'], 3, 'White space can be cleaned up, additional words cannot.'],
  ['o', `var memories = new HashMap<Object, List<String>>();
Function<Object, List<String>> provider = id -> memories.computeIfAbsent(id, k -> new ArrayList<>());
provider.apply("asha").add("q1");
provider.apply("ravi").add("q2");
provider.apply("asha").add("q3");
System.out.println(provider.apply("asha") + " " + memories.size());`, ['[q1, q2, q3] 1', '[q3] 2', '[q1, q3] 2', '[q1, q3] 3'], 2, 'One memory per id.'],
  ['o', `interface Spam { boolean isSpam(String text); }
public class Main {
  public static void main(String[] args) {
    int[] calls = {0};
    Spam model = t -> { calls[0]++; return t.contains("win"); };
    var kept = java.util.stream.Stream.of("win now", "invoice", "hello").filter(t -> !model.isSpam(t)).toList();
    System.out.println(kept + " " + calls[0]);
  }
}`, ['[invoice, hello] 3', '[invoice, hello] 1', '[win now] 3', '[invoice, hello] 2'], 0, 'One call per element. With a real model that costs money each time.'],
  ['o', `import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.AiServices;

public class Main {
  interface Counter { int count(String text); }
  public static void main(String[] args) {
    ChatModel m = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) { return ChatResponse.builder().aiMessage(AiMessage.from("7")).build(); }
    };
    System.out.println(AiServices.create(Counter.class, m).count("words") + 1);
  }
}`, ['71', '8', '7', 'An exception'], 1, 'The text “7” is converted to int because of the return type.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.AiServices;

public class Main {
  interface Chat { String chat(String text); }
  public static void main(String[] args) {
    ChatModel m = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) { return ChatResponse.builder().aiMessage(AiMessage.from("" + r.messages().size())).build(); }
    };
    var chat = AiServices.create(Chat.class, m);
    System.out.println(chat.chat("a") + chat.chat("b") + chat.chat("c"));
  }
}`, ['123', '135', '000', '111'], 3, 'Without a memory the model sees only the current message.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.memory.chat.MessageWindowChatMemory;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.AiServices;

public class Main {
  interface Chat { String chat(String text); }
  public static void main(String[] args) {
    ChatModel m = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) { return ChatResponse.builder().aiMessage(AiMessage.from("" + r.messages().size())).build(); }
    };
    var chat = AiServices.builder(Chat.class).chatModel(m).chatMemory(MessageWindowChatMemory.withMaxMessages(10)).build();
    System.out.println(chat.chat("a") + chat.chat("b") + chat.chat("c"));
  }
}`, ['111', '123', '135', '246'], 2, 'Question and answer are added each time: 1, 3, 5 messages.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.message.*;
import dev.langchain4j.memory.chat.MessageWindowChatMemory;

public class Main {
  public static void main(String[] args) {
    var w = MessageWindowChatMemory.withMaxMessages(3);
    w.add(SystemMessage.from("rules"));
    for (int i = 1; i <= 4; i++) w.add(UserMessage.from("u" + i));
    System.out.println(w.messages().size() + " " + w.messages().get(0).type() + " " + ((UserMessage) w.messages().get(1)).singleText());
  }
}`, ['3 SYSTEM u3', '3 USER u2', '3 SYSTEM u1', '5 SYSTEM u1'], 0, 'The system message stays, the oldest questions disappear.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.*;

public class Main {
  interface Mail { @UserMessage("Write to {{name}} in {{lang}}") String write(@V("name") String n, @V("lang") String l); }
  public static void main(String[] args) {
    ChatModel m = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) {
        return ChatResponse.builder().aiMessage(AiMessage.from(((dev.langchain4j.data.message.UserMessage) r.messages().get(0)).singleText())).build();
      }
    };
    System.out.println(AiServices.create(Mail.class, m).write("Asha", "Hindi"));
  }
}`, ['Write to {{name}} in {{lang}}', 'Write to Asha in Hindi', 'Asha Hindi', 'Write to Hindi in Asha'], 1, 'The template is filled in with the values marked by @V.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.agent.tool.*;

public class Main {
  static class T { @Tool("doubles") int twice(int n, @ToolMemoryId String user) { return 2 * n; } }
  public static void main(String[] args) {
    var spec = ToolSpecifications.toolSpecificationsFrom(T.class).get(0);
    System.out.println(spec.name() + " " + spec.description() + " " + spec.parameters().properties().keySet());
  }
}`, ['twice doubles [n, user]', 'doubles twice [n]', 'twice doubles []', 'twice doubles [n]'], 3, 'The memory id is not visible to the model.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.model.output.TokenUsage;

public class Main {
  public static void main(String[] args) {
    var sum = new TokenUsage(100, 10).add(new TokenUsage(150, 20));
    System.out.println(sum.inputTokenCount() + " " + sum.outputTokenCount() + " " + sum.totalTokenCount());
  }
}`, ['100 10 110', '150 20 170', '250 30 280', '250 30 250'], 2, 'This is how the usage of several rounds is summed up.', { lib: 'LangChain4j 1.25' }],
  ['t', 'How does an AI service in LangChain4j work?', 'I write an interface whose methods have annotations for the system and user text. AiServices creates a dynamic proxy for it. On a call, the handler reads the annotations, inserts the parameters into the template and derives the desired format from the return type, for example the names of an enum or the JSON structure of a record.\nIf a memory id is given, the earlier messages of this conversation are loaded. Then the ChatModel is called. If the answer contains tool calls, these are executed and the model is called again until a text arrives. Output guardrails check the answer, and it is converted to the return type. The pattern is the same as in Spring Data repositories or Feign clients. Errors in the annotations only appear at run time, so every method should be called once in a test with a fake model.'],
  ['t', 'What do you have to consider with memory in AI services?', 'A service is usually a singleton. If I configure it with a single chatMemory, all users share one conversation, which is a data leak. So I use chatMemoryProvider and a parameter with @MemoryId, whose value consists of the logged-in user and the chat number. The id is not taken unchecked from the browser.\nThe memory is limited, by messages or better by tokens. The system message is preserved and tool results are removed only together with their call. By default everything lies in the heap and is never deleted by itself, so for production I implement a ChatMemoryStore with a database, expiry and deletion. Parallel calls with the same id are to be avoided, by a lock or by rejecting the second one. Facts such as name or contract come from the login into the system text, not from the history.'],
  ['t', 'Compare Spring AI and LangChain4j.', 'Both offer an abstraction over many providers, structured answers, tools with approval, memory, vector stores, RAG, MCP and metrics. The style differs: Spring AI has the fluent ChatClient and a chain of advisors, LangChain4j declares interfaces with annotations. The names differ in details, for example single and double braces in templates.\nThe decision usually follows from the framework. In Spring Boot, Spring AI fits in configuration, observability and release rhythm. In Quarkus LangChain4j is excellently integrated, and it also works in Jakarta EE, Micronaut or without a framework. LangChain4j additionally has a module for agents, parts of which are still beta. I would not mix both in one service, and I hide each behind my own interfaces. The concepts, and the risks, are the same, and those are what one should know.'],
  ['t', 'How do you get typed results from LangChain4j, and what can go wrong?', 'The return type of the method determines the format. With an enum the permitted names are written into the prompt, with a boolean true or false, with a record a description of the JSON fields including texts from @Description. If the provider supports it, a JSON schema is sent instead, which forces the form. Then the text is converted.\nThings that can go wrong: the answer contains additional words, then an OutputParsingException follows. The answer has the right form but the wrong content, which nobody notices without a check. An enum without a value for “other” forces wrong classifications. And with Result<T> I also get tokens and finish reason, with which I recognise cut-off answers. For repetition with a hint there are output guardrails, with a limited number of attempts. What remains invalid goes to a person or into the normal process.'],
  ['t', 'What are guardrails in LangChain4j, and how do you use them?', 'Guardrails are classes that check before or after the model call. An InputGuardrail sees the user message and can stop the call, for example because of length or forbidden content. An OutputGuardrail sees the answer and returns success, failure, retry or reprompt. With reprompt the model is asked again, with a hint about what was wrong.\nI use output guardrails for things that can be checked clearly: no promise of delivery dates, only prices that exist in the database, valid references. The number of attempts is limited, because each one costs a call and time. With streaming the whole answer has to be collected before the check. Guardrails do not replace access rights: whether a tool may run is decided in the tool itself with the identity of the user. And I measure how often each one fires, for false alarms annoy users.'],
  ['t', 'How do you pass the identity of the user to a tool?', 'Not through a parameter of the model, because the model takes its values from the text, and the user could claim to be somebody else. In LangChain4j the memory id can be injected with @ToolMemoryId; it does not appear in the description for the model. If the id contains the logged-in user, the tool can check whether the order belongs to them. For further values there are invocation parameters, which are passed along with the call of the service.\nThe tool then calls the same service method as the user interface, with the same permission check. If the order belongs to someone else, it answers like for one that does not exist. A test uses a fake model that asks for a foreign order, and checks that nothing is revealed. The principle is the same as with ToolContext in Spring AI.'],
  ['t', 'Which dangers does the declarative style have?', 'An interface method looks like a local call, but it is a network call that takes seconds, costs money, can fail and gives varying answers. In a loop or a stream thousands of calls arise without anyone noticing it in the review. I counter this with telling names, with limits and by processing in batches, and I keep these calls outside of transactions.\nIn addition, mistakes only appear at run time: a missing annotation, a wrong placeholder, an unsuitable return type. A test per method with a fake model finds them. Debugging is harder, because the finished prompt is not visible in the code; so I log the requests locally with a listener. And the return type String hides usage and finish reason, which is why I use Result at this border. These are the known disadvantages of all proxies, such as with Feign or Spring Data.'],
  ['t', 'How do you test AI services?', 'In three stages. In tests of the business logic I replace the interface with a lambda that returns a fixed result; no library is involved. In tests of the service itself I use the real AiServices with a fake ChatModel that implements doChat, records the request and returns prepared messages. I check the finished prompt, the separation of two memory ids, a tool call with a foreign order, an unreadable answer and the reaction of the guardrails.\nWhether the real model answers well is an evaluation: a list of cases, checks in code, a calibrated judge and a rate with a threshold. It runs when the prompt, the model or its version changes. In addition there is a single smoke test against the provider, so that a wrong key or changed model name is noticed before the release. It checks only that an answer comes, not its wording.'],
  ['t', 'What does Result<T> contain, and what do you use it for?', 'Result wraps the real result and adds what happened: content, the token usage summed over all rounds, the finish reason, the list of executed tools with arguments and results, the sources found for RAG and, with tools that require it, an open request for approval.\nI use the tokens for cost per feature and user, the finish reason to recognise cut-off answers, the tool executions for an audit trail and in tests, and the sources to display links. If a method returns only String, all of this is lost. Therefore Result is my normal case at the border to the model, and my own service behind it returns a domain type. For metrics across all services a ChatModelListener is more suitable, since it is registered once and sees every request, including the failed ones.'],
  ['t', 'When would you use the low-level ChatModel directly?', 'When I need control over each message: for a loop of my own with special limits, for an unusual selection of the history, for provider-specific options, or for a single trivial call for which an interface would be too much. ChatRequest contains messages, tools, response format and parameters, ChatResponse the message, tokens and finish reason.\nIt is also the point at which tests attach, because a fake only has to implement doChat, and where decorators can be put, for example for a fallback to a second provider or for counting tokens. For the normal case AI services save work: templates, conversion, memory and the tool loop would otherwise have to be written again and again. Since both use the same ChatModel, I can mix them in one application and replace a service with my own loop if the need arises.'],
  ['c', 'A declarative client', 'Given is the annotation `@Ask(String)`. Write class `Ai` with `static <T> T create(Class<T> type, UnaryOperator<String> model)`. Each interface method has `@Ask` with placeholders `{{0}}`, `{{1}}` for the parameters by position. Return types: `String` (stripped), `int`, `boolean` and enums (ignoring case). For enums append ` One of [A, B]` to the prompt, for `boolean` ` true or false`, for `int` ` Only a number`. If the answer cannot be converted, throw `IllegalStateException("unreadable: ANSWER")` with the stripped answer (for `boolean` only `true`/`false` are allowed, ignoring case).', `import java.lang.annotation.*;
import java.util.function.*;
@Retention(RetentionPolicy.RUNTIME) @interface Ask { String value(); }
class Ai {
  static <T> T create(Class<T> type, UnaryOperator<String> model) { return null; }
}`, `enum Mood { ANGRY, HAPPY }
interface Reviews {
  @Ask("Mood of {{0}}?") Mood mood(String t);
  @Ask("Stars for {{0}}?") int stars(String t);
  @Ask("Is {{0}} spam?") boolean spam(String t);
  @Ask("{{0}} in {{1}}") String say(String t, String lang);
}
var prompts = new ArrayList<String>();
String[] answer = {" happy\\n"};
Reviews r = Ai.create(Reviews.class, p -> { prompts.add(p); return answer[0]; });
checkEq(Mood.HAPPY, r.mood("x"), "enum");
answer[0] = " 4 "; checkEq(4, r.stars("x"), "int");
answer[0] = "TRUE"; checkEq(true, r.spam("x"), "boolean");
answer[0] = " hola "; checkEq("hola", r.say("hello", "Spanish"), "string");
checkEq(List.of("Mood of x? One of [ANGRY, HAPPY]", "Stars for x? Only a number", "Is x spam? true or false", "hello in Spanish"), prompts, "prompts");
int bad = 0;
answer[0] = "maybe ";
try { r.mood("x"); } catch (IllegalStateException e) { if (e.getMessage().equals("unreadable: maybe")) bad++; }
try { r.stars("x"); } catch (IllegalStateException e) { if (e.getMessage().equals("unreadable: maybe")) bad++; }
try { r.spam("x"); } catch (IllegalStateException e) { if (e.getMessage().equals("unreadable: maybe")) bad++; }
checkEq(3, bad, "unreadable");`, `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
@Retention(RetentionPolicy.RUNTIME) @interface Ask { String value(); }
class Ai {
  static <T> T create(Class<T> type, UnaryOperator<String> model) {
    InvocationHandler h = (proxy, m, args) -> {
      if (m.getDeclaringClass() == Object.class) return m.invoke(model, args);
      String prompt = m.getAnnotation(Ask.class).value();
      for (int i = 0; i < m.getParameterCount(); i++) prompt = prompt.replace("{{" + i + "}}", String.valueOf(args[i]));
      Class<?> r = m.getReturnType();
      if (r.isEnum()) prompt += " One of " + Arrays.toString(r.getEnumConstants());
      if (r == boolean.class) prompt += " true or false";
      if (r == int.class) prompt += " Only a number";
      return convert(model.apply(prompt).strip(), r);
    };
    return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, h));
  }
  private static Object convert(String a, Class<?> r) {
    if (r == String.class) return a;
    if (r == int.class && a.matches("-?\\\\d{1,9}")) return Integer.parseInt(a);
    if (r == boolean.class && a.matches("(?i)true|false")) return Boolean.parseBoolean(a);
    if (r.isEnum()) for (Object c : r.getEnumConstants()) if (c.toString().equalsIgnoreCase(a)) return c;
    throw new IllegalStateException("unreadable: " + a);
  }
}`],
  ['c', 'Memory per user with eviction', 'Write class `Memories` with `Memories(int maxMessages, int maxUsers)` and `List<String> chat(String user, String message)`. The message is appended to the memory of the user, only the last `maxMessages` are kept, and an immutable copy of the current view is returned. If there are more than `maxUsers` memories, the one that has not been used for the longest time is removed. `Set<String> users()` returns the users from the longest unused to the most recently used one.', `import java.util.*;
class Memories {
  Memories(int maxMessages, int maxUsers) { }
  List<String> chat(String user, String message) { return List.of(message); }
  Set<String> users() { return Set.of(); }
}`, `var m = new Memories(2, 2);
checkEq(List.of("a1"), m.chat("asha", "a1"), "first");
checkEq(List.of("a1", "a2"), m.chat("asha", "a2"), "second");
checkEq(List.of("a2", "a3"), m.chat("asha", "a3"), "window");
checkEq(List.of("r1"), m.chat("ravi", "r1"), "separate");
m.chat("asha", "a4");
checkEq(List.of("ravi", "asha"), List.copyOf(m.users()), "order of use");
m.chat("mia", "m1");
checkEq(List.of("asha", "mia"), List.copyOf(m.users()), "ravi evicted");
checkEq(List.of("r2"), m.chat("ravi", "r2"), "starts again");
boolean immutable = false;
try { m.chat("ravi", "r3").add("x"); } catch (UnsupportedOperationException e) { immutable = true; }
check(immutable, "copy");`, `import java.util.*;
class Memories {
  private final int maxMessages;
  private final LinkedHashMap<String, Deque<String>> map;
  Memories(int maxMessages, int maxUsers) {
    this.maxMessages = maxMessages;
    this.map = new LinkedHashMap<>(16, 0.75f, true) {
      @Override protected boolean removeEldestEntry(Map.Entry<String, Deque<String>> e) { return size() > maxUsers; }
    };
  }
  List<String> chat(String user, String message) {
    Deque<String> d = map.get(user);
    if (d == null) map.put(user, d = new ArrayDeque<>());
    d.addLast(message);
    while (d.size() > maxMessages) d.removeFirst();
    return List.copyOf(d);
  }
  Set<String> users() { return new LinkedHashSet<>(map.keySet()); }
}`],
  ['c', 'Output guardrails', 'Write class `Guard` with `sealed interface Verdict` (nested) and its records `Ok()`, `Reprompt(String hint)`, `Fail(String reason)`, and `static String run(UnaryOperator<String> model, String prompt, List<Function<String, Verdict>> guards, int maxCalls)`. Check the answer with the guards in order; the first one that is not `Ok` decides. `Fail` → `IllegalStateException(reason)`. `Reprompt` → call the model again with the **original** prompt plus a line break and the hint. When `maxCalls` is used up: `IllegalStateException("no acceptable answer")`.', `import java.util.*;
import java.util.function.*;
class Guard {
  sealed interface Verdict { }
  record Ok() implements Verdict { }
  record Reprompt(String hint) implements Verdict { }
  record Fail(String reason) implements Verdict { }
  static String run(UnaryOperator<String> model, String prompt, List<Function<String, Verdict>> guards, int maxCalls) { return model.apply(prompt); }
}`, `var prompts = new ArrayList<String>();
var answers = new ArrayDeque<>(List.of("we guarantee it, honestly, really", "we guarantee it", "two days"));
UnaryOperator<String> m = p -> { prompts.add(p); return answers.size() > 1 ? answers.pop() : answers.peek(); };
Function<String, Guard.Verdict> brief = a -> a.length() > 20 ? new Guard.Reprompt("Be brief") : new Guard.Ok();
Function<String, Guard.Verdict> promise = a -> a.contains("guarantee") ? new Guard.Reprompt("No promises") : new Guard.Ok();
Function<String, Guard.Verdict> rude = a -> a.contains("idiot") ? new Guard.Fail("rude") : new Guard.Ok();
checkEq("two days", Guard.run(m, "When?", List.of(brief, promise), 3), "third answer");
checkEq(List.of("When?", "When?\\nBe brief", "When?\\nNo promises"), prompts, "hints");
String msg = "";
try { Guard.run(p -> "you idiot", "x", List.of(promise, rude), 5); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("rude", msg, "fail");
int[] n = {0};
try { Guard.run(p -> { n[0]++; return "guarantee"; }, "x", List.of(promise), 2); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("no acceptable answer", msg, "gives up");
checkEq(2, n[0], "calls");
checkEq("a", Guard.run(p -> "a", "x", List.of(), 1), "no guards");`, `import java.util.*;
import java.util.function.*;
class Guard {
  sealed interface Verdict { }
  record Ok() implements Verdict { }
  record Reprompt(String hint) implements Verdict { }
  record Fail(String reason) implements Verdict { }
  static String run(UnaryOperator<String> model, String prompt, List<Function<String, Verdict>> guards, int maxCalls) {
    String next = prompt;
    for (int i = 0; i < maxCalls; i++) {
      String answer = model.apply(next);
      Verdict v = guards.stream().map(g -> g.apply(answer)).filter(x -> !(x instanceof Ok)).findFirst().orElse(new Ok());
      switch (v) {
        case Ok ok -> { return answer; }
        case Fail f -> throw new IllegalStateException(f.reason());
        case Reprompt r -> next = prompt + "\\n" + r.hint();
      }
    }
    throw new IllegalStateException("no acceptable answer");
  }
}`],
],

'langchain4j-rag': [
  ['m', 'What does the `EmbeddingStoreIngestor` do?', ['It answers questions', 'It sorts hits', 'It splits documents, embeds the segments and stores them', 'It trains the embedding model'], 2, 'The three steps of loading in a single call.'],
  ['m', 'What happens to the metadata of a document when it is split?', ['It is copied to every segment', 'It is lost', 'Only the first segment gets it', 'It becomes part of the id'], 0, 'In addition the index of the segment is stored.'],
  ['m', 'In which unit does `DocumentSplitters.recursive(300, 30)` measure by default?', ['Tokens', 'Words', 'Lines', 'Characters'], 3, 'With a TokenCountEstimator as an additional argument it is tokens.'],
  ['m', 'Which order does the recursive splitter follow?', ['Characters, words, sentences', 'Paragraphs, lines, sentences, words, characters', 'Only sentences', 'By headings only'], 1, 'Large natural units first.'],
  ['m', 'What is the disadvantage of cutting every 500 characters?', ['Words, sentences and numbers are torn apart', 'It is slow', 'It needs a model', 'The segments get too large'], 0, 'Half an amount of money is worse than none.'],
  ['m', 'A segment reads “The limit is 120 euros.” What is missing?', ['A vector', 'A larger font', 'The context, such as the heading', 'The language'], 2, 'Add the title to each segment.'],
  ['m', 'Which setting excludes documents of other tenants?', ['maxResults', 'minScore', 'overlap', 'dynamicFilter with the user from the login'], 3, 'Similarity knows no rights.'],
  ['m', 'What does `minScore` do?', ['It sorts the hits', 'It discards hits below a minimum similarity', 'It limits the number', 'It deletes documents'], 1, 'The suitable value depends on the embedding model.'],
  ['m', 'Which part of the augmentor completes “And abroad?” from the history?', ['QueryTransformer', 'ContentInjector', 'ContentAggregator', 'DocumentParser'], 0, 'For example a CompressingQueryTransformer.'],
  ['m', 'What does a `QueryRouter` decide?', ['Which model answers', 'Which user may ask', 'Which retrievers are asked', 'Which segment is deleted'], 2, 'By rule, by a model, or always all.'],
  ['m', 'How does the `DefaultContentAggregator` merge several result lists?', ['Randomly', 'With reciprocal rank fusion', 'By the length of the text', 'It takes the first list'], 1, 'Ranks are comparable, scores of different searches are not.'],
  ['m', 'What does a `ScoringModel` get as input?', ['Only the vector', 'Only the answer', 'The whole store', 'The question together with each segment'], 3, 'So it can judge more precisely than two separate vectors.'],
  ['m', 'What is the usual strategy with reranking?', ['Search widely, then sort strictly', 'Search narrowly, then sort widely', 'Sort the entire store', 'Leave out the vector search'], 0, 'For example 30 candidates, of which 5 are passed on.'],
  ['m', 'What does the default injector of LangChain4j write into the prompt?', ['Nothing', 'A strict ban on other knowledge', 'The question and “Answer using the following information:” with the passages', 'Only the file names'], 2, 'If the model may use nothing else, you have to say so.'],
  ['m', 'What does `Result.sources()` prove?', ['That the answer is right', 'Which passages were in the prompt', 'Which passage the model used', 'Nothing'], 1, 'Available is not the same as used.'],
  ['m', 'Every hit appears three times. What is the likely cause?', ['maxResults is 3', 'The model repeats itself', 'Three users', 'The documents were loaded three times'], 3, 'ingest() assigns new ids and deletes nothing.'],
  ['m', 'How do you remove the segments of a file?', ['store.removeAll(metadataKey("file").isEqualTo("travel.md"))', 'store.clear("travel.md")', 'By loading it again', 'With minScore(1)'], 0, 'A filter on the metadata.'],
  ['m', 'What is “small to big”?', ['First a small model, then a large one', 'Small fonts for sources', 'Search with small segments but pass on the surrounding paragraph', 'Load small documents first'], 2, 'Precise search with enough context for the answer.'],
  ['m', 'Your search finds the right document in 60 % of cases. What comes first?', ['A larger chat model', 'Sort the failures by cause', 'A longer system text', 'A new vector database'], 1, 'Each cause has its own measure.'],
  ['m', 'What is Easy RAG good for?', ['For production with rights', 'For fine-tuning', 'For evaluation', 'For a first experiment'], 3, 'It hides exactly those decisions that matter later.'],
  ['o', `String text = "Holiday is 30 days. Unused days expire.";
var parts = text.split("(?<=\\\\.) ");
System.out.println(parts.length + " " + parts[0]);`, ['1 Holiday is 30 days. Unused days expire.', '2 Holiday is 30 days', '2 Holiday is 30 days.', '3 Holiday'], 2, 'The look-behind keeps the full stop with the sentence.'],
  ['o', `String text = "A hotel may cost 120 euros.";
System.out.println("[" + text.substring(0, 19) + "] [" + text.substring(19) + "]");`, ['[A hotel may cost 12] [0 euros.]', '[A hotel may cost 1] [20 euros.]', '[A hotel may cost ] [120 euros.]', '[A hotel may cost 120] [ euros.]'], 0, 'Cutting by characters turned 120 euros into 12 and 0.'],
  ['o', `var pieces = List.of("aaa", "bb", "cccc", "d");
int max = 6;
var out = new ArrayList<String>();
var cur = new StringBuilder();
for (String p : pieces) {
  if (!cur.isEmpty() && cur.length() + 1 + p.length() > max) { out.add(cur.toString()); cur.setLength(0); }
  if (!cur.isEmpty()) cur.append(' ');
  cur.append(p);
}
out.add(cur.toString());
System.out.println(out);`, ['[aaa, bb, cccc, d]', '[aaa bb cccc d]', '[aaa, bb cccc, d]', '[aaa bb, cccc d]'], 3, 'Small neighbours are combined as long as they fit.'],
  ['o', `record Seg(String text, double score, int year) { }
public class Main {
  public static void main(String[] args) {
    var all = java.util.List.of(new Seg("80 euros", 0.95, 2019), new Seg("120 euros", 0.93, 2026), new Seg("train", 0.70, 2026));
    System.out.println(all.stream().filter(s -> s.year() >= 2025 && s.score() >= 0.8).map(Seg::text).toList());
  }
}`, ['[80 euros, 120 euros]', '[120 euros]', '[120 euros, train]', '[80 euros]'], 1, 'The outdated one is more similar, but the filter excludes it.'],
  ['o', `var question = Set.of("hotel", "cost", "travel");
var scores = new TreeMap<Integer, String>(Comparator.reverseOrder());
for (String s : List.of("travel by train", "a hotel on travel may cost 120"))
  scores.put((int) Arrays.stream(s.split(" ")).filter(question::contains).count(), s);
System.out.println(scores.firstEntry());`, ['3=a hotel on travel may cost 120', '1=travel by train', '2=a hotel on travel may cost 120', '3=travel by train'], 0, 'A primitive reranker: the number of shared words.'],
  ['o', `var store = new ArrayList<String>();
Runnable ingest = () -> store.addAll(List.of("travel#0", "travel#1"));
ingest.run(); ingest.run();
System.out.print(store.size() + " ");
store.removeIf(s -> s.startsWith("travel#"));
ingest.run();
System.out.println(store.size());`, ['2 2', '4 4', '4 2', '4 6'], 2, 'Delete by source first, then add.'],
  ['o', `import dev.langchain4j.data.document.*;
import dev.langchain4j.data.document.splitter.DocumentSplitters;

public class Main {
  public static void main(String[] args) {
    var doc = Document.from("First paragraph here.\\n\\nSecond paragraph here.", Metadata.from("file", "a.md"));
    var segs = DocumentSplitters.recursive(25, 0).split(doc);
    System.out.println(segs.size() + " " + segs.get(1).text() + " " + segs.get(1).metadata().getString("file") + " " + segs.get(1).metadata().getString("index"));
  }
}`, ['1 First paragraph here. a.md 0', '2 Second paragraph here. null 1', '2 Second paragraph here. a.md 2', '2 Second paragraph here. a.md 1'], 3, 'The metadata is copied, the index counts from 0.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.splitter.DocumentSplitters;

public class Main {
  public static void main(String[] args) {
    var doc = Document.from("One.\\n\\nTwo.\\n\\nThree.");
    System.out.println(DocumentSplitters.recursive(100, 0).split(doc).size() + " " + DocumentSplitters.recursive(6, 0).split(doc).size());
  }
}`, ['3 3', '1 3', '1 1', '3 1'], 1, 'Small paragraphs are combined if they fit together.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.store.embedding.CosineSimilarity;

public class Main {
  public static void main(String[] args) {
    var a = Embedding.from(new float[] {1, 0});
    System.out.println(CosineSimilarity.between(a, Embedding.from(new float[] {5, 0})) + " " + CosineSimilarity.between(a, Embedding.from(new float[] {0, 5})));
  }
}`, ['1.0 0.0', '5.0 0.0', '0.2 1.0', '1.0 5.0'], 0, 'Only the direction counts.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.store.embedding.*;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;

public class Main {
  public static void main(String[] args) {
    var store = new InMemoryEmbeddingStore<TextSegment>();
    store.add(Embedding.from(new float[] {1, 0}), TextSegment.from("same"));
    store.add(Embedding.from(new float[] {0, 1}), TextSegment.from("right angle"));
    var r = store.search(EmbeddingSearchRequest.builder().queryEmbedding(Embedding.from(new float[] {1, 0})).maxResults(5).build());
    for (var m : r.matches()) System.out.print(m.embedded().text() + " " + m.score() + "; ");
    System.out.println();
  }
}`, ['same 1.0; right angle 0.0;', 'right angle 0.0; same 1.0;', 'same 1.0; right angle 0.5;', 'same 1.0;'], 2, 'LangChain4j maps the cosine from −1…1 to a score from 0…1, so a right angle gives 0.5. Thresholds are therefore not transferable.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.document.Metadata;
import static dev.langchain4j.store.embedding.filter.MetadataFilterBuilder.metadataKey;

public class Main {
  public static void main(String[] args) {
    var filter = metadataKey("year").isGreaterThanOrEqualTo(2025).and(metadataKey("group").isIn("all", "hr"));
    System.out.println(filter.test(new Metadata().put("year", 2026).put("group", "hr")) + " " + filter.test(new Metadata().put("year", 2026).put("group", "board")) + " " + filter.test(new Metadata().put("year", 2026)));
  }
}`, ['true true false', 'true false true', 'false false false', 'true false false'], 3, 'A segment without the key does not match, a safe default for rights.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.content.aggregator.ReciprocalRankFuser;
import java.util.*;

public class Main {
  public static void main(String[] args) {
    Content a = Content.from("a"), b = Content.from("b"), c = Content.from("c");
    var fused = ReciprocalRankFuser.fuse(List.of(List.of(a, b), List.of(b, c)));
    System.out.println(fused.stream().map(x -> x.textSegment().text()).toList());
  }
}`, ['[a, b, c]', '[b, a, c]', '[b, c, a]', '[a, b, b, c]'], 1, 'b is in both lists and moves to the front.', { lib: 'LangChain4j 1.25' }],
  ['t', 'Describe the RAG building blocks of LangChain4j.', 'For loading: a DocumentLoader fetches the source, a DocumentParser extracts text, a DocumentSplitter makes TextSegments with metadata out of it, and the EmbeddingStoreIngestor calculates vectors with the EmbeddingModel and writes everything to the EmbeddingStore.\nFor asking: the RetrievalAugmentor is attached to the AI service. Its default implementation consists of a QueryTransformer that rewrites the question, a QueryRouter that chooses the sources, ContentRetrievers that search, a ContentAggregator that merges and sorts again, and a ContentInjector that writes the passages into the message. In the simple case a single ContentRetriever is enough. The answer as Result contains the sources. Each part can be replaced individually, so an improvement such as reranking changes one line and not the pipeline.'],
  ['t', 'How do you split documents well?', 'Along their structure. A recursive splitter tries paragraphs first, then lines, sentences and words, and combines small neighbours up to the limit. That avoids torn sentences and amounts. I start with 300 to 500 tokens and a small overlap, and measure in tokens if the embedding model has a tight limit.\nMore important than the size is that each segment can be understood alone. So I add the title of the document and the section to the text, convert table rows into sentences and keep lists together with their introduction. I read random segments before storing them. If precise search and enough context contradict each other, I search with small pieces and pass on the surrounding paragraph. Whether a change helps is shown by the recall on a list of real questions, not by the look of the segments.'],
  ['t', 'How do you implement access rights in LangChain4j RAG?', 'During loading each segment gets the permitted groups or the tenant as metadata from the source system. When searching, the retriever is given a dynamicFilter, that is, a function which builds a filter from the query. The query’s metadata contains the memory id and the parameters of the call, in which I pass the logged-in user, and from this the groups are determined.\nThus the store returns only what is permitted, before the ranking, and nothing forbidden reaches the prompt or the reranker. Segments without the key do not match, so forgotten metadata leads to too few hits and not to a leak. The filter is created with the builder and never from the text of the question. A test with two users asking the same question proves the separation, and a changed right in the source has to be transferred to the store promptly.'],
  ['t', 'What is a scoring model, and why does it improve the results?', 'In a vector search question and segment are converted into vectors separately; the comparison is fast but coarse, because the segment’s vector knows nothing about the question. A scoring model, also called cross-encoder or reranker, reads both together and returns a value for exactly this pair. So it recognises whether the passage really answers the question or only treats the same topic.\nThat is too slow for a whole collection, but good for some dozens of candidates. I therefore fetch about 30 with a generous threshold, let them be evaluated, and pass on the best five above a minimum value. In LangChain4j this is the ReRankingContentAggregator. It costs perhaps 100 milliseconds and often saves more by the shorter prompt. I measure recall@5 before and after it, since with very small collections the benefit can be low.'],
  ['t', 'What goes wrong if documents are loaded at every start of the application?', 'The ingestor always adds and assigns new ids. With a persistent store every segment is there twice after the second start, three times after the third. The search then returns the same passage several times, which push out other relevant ones; the prompt gets longer and no better. With several instances they also load in parallel.\nLoading also delays the start and costs embedding calls each time. I move it into a job of its own, which compares per document by hash whether something has changed. If so, the segments of this source are removed by a filter on the metadata, and the new ones added. Sources that have disappeared are removed as well. The job is repeatable and reports what it has done. With the in-memory store used in development the problem does not show, so there is a test with a real database.'],
  ['t', 'What should happen in LangChain4j RAG if no passage is found?', 'By default the question goes to the model unchanged when the retrievers return nothing, so it answers from its general knowledge. In a chat about company rules that is dangerous, because the user cannot recognise the difference. First a minimum score is needed, so that “nothing found” can occur at all.\nThen I decide: either the system message says that only the information supplied may be used and that otherwise the lack of an answer must be stated, or, more reliably, my code checks the sources in the Result and replaces an answer without sources with a fixed text and a contact. Such questions are recorded, since they show missing documents. The behaviour differs from Spring AI, where an empty context leads to a refusal by default. Precisely such defaults have to be checked when taking over a system.'],
  ['t', 'How do you combine vector search and keyword search?', 'I set up two retrievers, one for the EmbeddingStore and one for a full-text index, and hand both to the router. For each question both search in parallel, and the aggregator merges the lists with reciprocal rank fusion, that is, by the place in each list, because the scores are on different scales. If necessary a reranker then evaluates the merged candidates.\nThe vector search contributes paraphrases, the full-text search error codes, names and abbreviations. Some stores offer hybrid search in a single query, which saves a round trip. The filter for rights has to be set in both retrievers; it is easily forgotten in the second one. Whether the effort is worthwhile is shown by the list of questions: in collections with many technical terms the gain is large, in general texts often small.'],
  ['t', 'How do you prove to the user where an answer comes from?', 'The AI service returns a Result, and sources() contains the passages with their metadata, that is, file, page and section. From this I create links next to the answer. They come from my data, so an invented link is impossible. Best is a link that jumps to the passage and highlights it, because only then do people really check.\nThis list shows what was in the prompt, not what was used. For a precise assignment I number the passages in the injector, demand the number for each statement and check that it exists. Whether the passage really supports the statement, a judge model or a person checks on a sample. If an answer has no reference at all, I mark it or do not show it. The date of the document is shown as well, so that outdated sources are noticed.'],
  ['t', 'In which order do you improve a RAG system?', 'First I look at what is in the store: is the text extracted properly, are segments understandable, are headings and tables intact? Then I check the metadata, that is version, language and rights, since a wrong filter cannot be compensated by anything. After that comes the size of the segments. Only then follow additional parts: full-text search if codes and names are missing, reranking if the right passage is too far down, rewriting if follow-up questions fail.\nOther models and the wording of the prompt come last, unless the measurement shows that the passages are right and the answer is not. For each step I change one thing, let the list of 50 questions run and write down recall@5, time and cost. I sort the remaining mistakes by cause. In this way I know at the end which part brings what, and can remove those that bring nothing.'],
  ['t', 'Why can you not transfer a similarity threshold from one project to another?', 'The values depend on the embedding model: with one, unrelated texts are around 0.2, with another around 0.7. They also depend on the store and library. LangChain4j maps the cosine from minus one to one to a score from zero to one, so that two vectors at a right angle get 0.5; elsewhere the pure cosine or a distance is used, for which smaller is better.\nIn addition the length of the segments, the language and the kind of questions influence the values. I therefore determine the threshold with my own data: questions with a known answer and some without one, and I look for the value that separates the two groups best. After a change of model, splitter or library, this is repeated. If there is no clear separation, a reranker with its own threshold is the better solution, because its values say more about the actual relevance.'],
  ['c', 'A recursive splitter', 'Write class `Splitter` with `static List<String> split(String text, int max)`. Levels: paragraphs (`\\n\\n`), sentences (after `.`, `!` or `?` followed by a space), words (space), characters. If a text has at most `max` characters, it is one piece. Otherwise split at the current level; parts that are still too large are split at the next level. Neighbouring parts of the **same** split are joined again with the separator (`\\n\\n` or a space) as long as they fit; the pieces of a part that had to be split further are not joined with others. Sentences keep their punctuation. Empty parts are dropped.', `import java.util.*;
class Splitter {
  static List<String> split(String text, int max) {
    return List.of(text);
  }
}`, `checkEq(List.of("short"), Splitter.split("short", 10), "fits");
checkEq(List.of("One. Two.", "Three four."), Splitter.split("One. Two.\\n\\nThree four.", 12), "paragraphs");
checkEq(List.of("a\\n\\nb", "c"), Splitter.split("a\\n\\nb\\n\\nc", 5), "joined");
checkEq(List.of("Hi there.", "All good?", "Yes."), Splitter.split("Hi there. All good? Yes.", 11), "sentences");
checkEq(List.of("Hi there.", "Ok? Yes."), Splitter.split("Hi there. Ok? Yes.", 11), "sentences joined");
checkEq(List.of("costs", "3.50 for", "all"), Splitter.split("costs 3.50 for all", 8), "3.50 is no end of a sentence");
checkEq(List.of("abcd", "ef", "gh"), Splitter.split("abcdef gh", 4), "characters");
checkEq(List.of("x", "one two", "three.", "y"), Splitter.split("x\\n\\none two three.\\n\\ny", 8), "a split part is not joined");`, `import java.util.*;
class Splitter {
  private static final String[] CUT = {"\\n\\n+", "(?<=[.!?]) +", " +"};
  private static final String[] JOIN = {"\\n\\n", " ", " "};
  static List<String> split(String text, int max) { return split(text, max, 0); }
  private static List<String> split(String text, int max, int level) {
    if (text.length() <= max) return text.isEmpty() ? List.of() : List.of(text);
    var out = new ArrayList<String>();
    if (level == CUT.length) {
      for (int i = 0; i < text.length(); i += max) out.add(text.substring(i, Math.min(text.length(), i + max)));
      return out;
    }
    var cur = new StringBuilder();
    for (String part : text.split(CUT[level])) {
      if (part.isEmpty()) continue;
      if (part.length() > max) {
        if (!cur.isEmpty()) out.add(cur.toString());
        cur.setLength(0);
        out.addAll(split(part, max, level + 1));
        continue;
      }
      if (!cur.isEmpty() && cur.length() + JOIN[level].length() + part.length() > max) { out.add(cur.toString()); cur.setLength(0); }
      if (!cur.isEmpty()) cur.append(JOIN[level]);
      cur.append(part);
    }
    if (!cur.isEmpty()) out.add(cur.toString());
    return out;
  }
}`],
  ['c', 'An augmentor from parts', 'Write class `Augmentor` with the constructor `Augmentor(UnaryOperator<String> transformer, Function<String, List<Integer>> router, List<Function<String, List<String>>> retrievers, ToDoubleBiFunction<String, String> scorer, double minScore, int max)` and `List<String> retrieve(String question)`. Steps: transform the question; the router returns the indexes of the retrievers to be asked; collect their hits (duplicates once, first appearance); evaluate each with `scorer(transformedQuestion, hit)`; discard scores below `minScore`; sort by score descending (equal: order of appearance); at most `max`. If a retriever throws a `RuntimeException`, its hits are missing but the others count.', `import java.util.*;
import java.util.function.*;
class Augmentor {
  Augmentor(UnaryOperator<String> transformer, Function<String, List<Integer>> router, List<Function<String, List<String>>> retrievers,
      ToDoubleBiFunction<String, String> scorer, double minScore, int max) { }
  List<String> retrieve(String question) { return List.of(); }
}`, `var asked = new ArrayList<String>();
List<Function<String, List<String>>> rs = List.of(
    q -> { asked.add("0:" + q); return List.of("aa", "b", "cccc"); },
    q -> { asked.add("1:" + q); return List.of("b", "ddd", "xx"); },
    q -> { throw new IllegalStateException("down"); });
ToDoubleBiFunction<String, String> byLength = (q, h) -> h.length();
var all = new Augmentor(q -> q + "!", q -> List.of(0, 1, 2), rs, byLength, 2, 3);
checkEq(List.of("cccc", "ddd", "aa"), all.retrieve("q"), "merged, sorted, limited");
checkEq(List.of("0:q!", "1:q!"), asked, "transformed question");
asked.clear();
var one = new Augmentor(q -> q, q -> q.contains("ticket") ? List.of(1) : List.of(0), rs, byLength, 0, 10);
checkEq(List.of("ddd", "xx", "b"), one.retrieve("ticket 7"), "router");
checkEq(List.of("1:ticket 7"), asked, "only one asked");
checkEq(List.of("cccc", "aa", "b"), one.retrieve("x"), "other route");
checkEq(List.of(), new Augmentor(q -> q, q -> List.of(2), rs, byLength, 0, 5).retrieve("q"), "failing source");`, `import java.util.*;
import java.util.function.*;
class Augmentor {
  private record Hit(String text, double score) { }
  private final UnaryOperator<String> transformer;
  private final Function<String, List<Integer>> router;
  private final List<Function<String, List<String>>> retrievers;
  private final ToDoubleBiFunction<String, String> scorer;
  private final double minScore;
  private final int max;
  Augmentor(UnaryOperator<String> transformer, Function<String, List<Integer>> router, List<Function<String, List<String>>> retrievers,
      ToDoubleBiFunction<String, String> scorer, double minScore, int max) {
    this.transformer = transformer; this.router = router; this.retrievers = retrievers; this.scorer = scorer; this.minScore = minScore; this.max = max;
  }
  List<String> retrieve(String question) {
    String q = transformer.apply(question);
    var found = new LinkedHashSet<String>();
    for (int i : router.apply(q)) {
      try { found.addAll(retrievers.get(i).apply(q)); }
      catch (RuntimeException e) { /* a failing source must not block the others */ }
    }
    return found.stream().map(t -> new Hit(t, scorer.applyAsDouble(q, t))).filter(h -> h.score() >= minScore)
        .sorted(Comparator.comparingDouble(Hit::score).reversed()).limit(max).map(Hit::text).toList();
  }
}`],
  ['c', 'Small to big', 'Write class `Window` with `record Seg(String file, int index, String text)` (nested) and `static List<String> expand(List<Seg> all, List<Seg> hits, int around)`. For each hit take the segments of the same file from `index - around` to `index + around`. Overlapping or directly adjacent areas of the same file are merged. Each area becomes a text, its segments joined with a space in the order of the index. The areas are returned in the order in which their file and position first appeared among the hits. `all` is unsorted.', `import java.util.*;
class Window {
  record Seg(String file, int index, String text) { }
  static List<String> expand(List<Seg> all, List<Seg> hits, int around) {
    return hits.stream().map(Seg::text).toList();
  }
}`, `var all = new ArrayList<Window.Seg>();
for (int i = 9; i >= 0; i--) all.add(new Window.Seg("a", i, "a" + i));
for (int i = 0; i < 3; i++) all.add(new Window.Seg("b", i, "b" + i));
Function<String, Window.Seg> s = n -> all.stream().filter(x -> x.text().equals(n)).findFirst().get();
checkEq(List.of("a4 a5 a6"), Window.expand(all, List.of(s.apply("a5")), 1), "one hit");
checkEq(List.of("b0 b1", "a8 a9"), Window.expand(all, List.of(s.apply("b0"), s.apply("a9")), 1), "borders and order");
checkEq(List.of("a1 a2 a3 a4 a5"), Window.expand(all, List.of(s.apply("a4"), s.apply("a2")), 1), "overlapping");
checkEq(List.of("a6 a7 a8 a9", "a0 a1"), Window.expand(all, List.of(s.apply("a7"), s.apply("a0"), s.apply("a9")), 1), "order of the first appearance");
checkEq(List.of("a3 a4"), Window.expand(all, List.of(s.apply("a3"), s.apply("a4")), 0), "adjacent");
checkEq(List.of(), Window.expand(all, List.of(), 3), "none");`, `import java.util.*;
import java.util.stream.*;
class Window {
  record Seg(String file, int index, String text) { }
  static List<String> expand(List<Seg> all, List<Seg> hits, int around) {
    var byFile = new HashMap<String, TreeMap<Integer, String>>();
    for (Seg s : all) byFile.computeIfAbsent(s.file(), k -> new TreeMap<>()).put(s.index(), s.text());
    var wanted = new HashMap<String, TreeSet<Integer>>();
    for (Seg h : hits)
      for (int i = h.index() - around; i <= h.index() + around; i++)
        if (byFile.get(h.file()).containsKey(i)) wanted.computeIfAbsent(h.file(), k -> new TreeSet<>()).add(i);
    var out = new LinkedHashMap<String, String>();
    for (Seg h : hits) {
      var set = wanted.get(h.file());
      int from = h.index(), to = h.index();
      while (set.contains(from - 1)) from--;
      while (set.contains(to + 1)) to++;
      out.putIfAbsent(h.file() + "#" + from, String.join(" ", byFile.get(h.file()).subMap(from, true, to, true).values()));
    }
    return List.copyOf(out.values());
  }
}`],
],

'java-agents': [
  ['m', 'What distinguishes an agent from a workflow?', ['The model decides on the next step', 'The agent uses Java', 'The workflow uses no model', 'The agent has no tools'], 0, 'In a workflow the path is in the code.'],
  ['m', 'What does an agent consist of at least?', ['A model, tools, a loop and a goal', 'Three models', 'A graph database', 'A message broker'], 0, 'Plus a way of stopping.'],
  ['m', 'Why are long chains of steps unreliable?', ['Java limits recursion', 'Tokens expire', 'The success rates multiply', 'Models get tired'], 2, 'Ten steps with 95 % each succeed together in about 60 % of cases.'],
  ['m', 'Three independent model calls take 4 seconds each. How long do they take in parallel?', ['12 seconds', '1.3 seconds', '8 seconds', 'About 4 seconds'], 3, 'The slowest one determines the time.'],
  ['m', 'What does a router do in a workflow?', ['It chooses the suitable path for an input', 'It distributes HTTP requests', 'It stores the state', 'It evaluates the answer'], 0, 'With a rule or a small model.'],
  ['m', 'What does a generate-and-evaluate loop need?', ['Only a success condition', 'Neither', 'A success condition and a limit', 'Only a limit'], 2, 'Otherwise it may never end, or end without success being noticed.'],
  ['m', 'How do agents exchange results in `langchain4j-agentic`?', ['By HTTP', 'Through the AgenticScope with outputKey', 'Through static variables', 'By email'], 1, 'Each reads and writes named values.'],
  ['m', 'The planner model names an agent that does not exist. What does your code do?', ['Create it', 'Take the first one', 'Ignore it and continue endlessly', 'Check the name and end or correct the run clearly'], 3, 'The choice of the planner is untrusted input.'],
  ['m', 'Which limits belong to an agent run?', ['Steps, tokens, time and money', 'Only the number of characters', 'Only the CPU', 'None, the model stops by itself'], 0, 'Each catches a different kind of runaway.'],
  ['m', 'What should happen when a limit is reached?', ['The process is killed', 'The limit is doubled', 'Return the partial result with the reason', 'Start again from the beginning'], 2, 'And count how often it happens.'],
  ['m', 'Why must no thread wait for the approval of a person?', ['Threads are forbidden', 'It does not survive a restart and the wait can last days', 'The person sees the thread', 'The model waits as well'], 1, 'The waiting is stored as state.'],
  ['m', 'What does `@Tool(requiresApproval = true)` cause in LangChain4j?', ['A log entry', 'The tool runs twice', 'The model has to confirm', 'The call returns with a toolApprovalRequest instead of executing'], 3, 'It is continued later with a ToolApprovalResponse.'],
  ['m', 'The server crashes after the booking but before the storing. What prevents a second booking?', ['An idempotency key that the booking service recognises', 'A larger context window', 'Temperature 0', 'A second agent'], 0, 'For example run id plus step number.'],
  ['m', 'Which reason speaks for several agents?', ['It looks like a real team', 'It saves tokens', 'Truly independent parts can be worked on in parallel', 'It is easier to debug'], 2, 'Also an overflowing context or different rights.'],
  ['m', 'What do several agents typically cost?', ['Fewer tokens', 'A multiple of the tokens and lost information at handovers', 'Nothing', 'Only more memory'], 1, 'Each one reads the context again.'],
  ['m', 'Where do you put a check for a wrong intermediate result?', ['Only at the end', 'Into the system text', 'Nowhere, the critic is enough', 'Between the steps, in code'], 3, 'Otherwise the next step works correctly with a wrong number.'],
  ['m', 'What should agents pass to each other?', ['Structures with ids and sources', 'Long free texts', 'Stack traces', 'Only yes or no'], 0, 'They can be checked, free text hardly.'],
  ['m', 'How do you introduce an agent carefully?', ['At once with all rights', 'Only at night', 'First it proposes, then it acts with approval, later alone within limits', 'Only for managers'], 2, 'The rights grow with the measured reliability.'],
  ['m', 'What do you test with fake agents?', ['The quality of the texts', 'The control: limits, order, approval, resumption', 'The provider', 'The embedding'], 1, 'Deterministic and without cost.'],
  ['m', 'What does the evaluation of an agent measure in addition to the result?', ['The font', 'The number of classes', 'Nothing', 'Steps, cost and forbidden actions'], 3, 'A right result after 38 steps is no success.'],
  ['o', `System.out.printf(Locale.ROOT, "%.2f %.2f%n", Math.pow(0.95, 5), Math.pow(0.95, 10));`, ['0.75 0.50', '0.77 0.60', '0.95 0.90', '0.77 0.35'], 1, 'The probabilities multiply.'],
  ['o', `double score = 0.4;
int rounds = 0;
while (score < 0.8 && rounds < 5) { score += 0.1; rounds++; }
System.out.println(rounds + " " + (score >= 0.8));`, ['4 true', '5 true', '4 false', '5 false'], 1, 'With double, 0.4 plus four times 0.1 is 0.7999999999999999, so one more round runs. Compare scores with a tolerance or as whole numbers.'],
  ['o', `var state = new TreeMap<String, String>();
state.put("research", "3 offers");
Function<Map<String, String>, String> planner = s -> !s.containsKey("research") ? "research" : !s.containsKey("approved") ? "ask" : "book";
System.out.print(planner.apply(state) + " ");
state.put("approved", "yes");
System.out.println(planner.apply(state));`, ['research ask', 'ask ask', 'ask book', 'book book'], 2, 'After the approval it continues without repeating the research.'],
  ['o', `var log = new ArrayList<String>();
int budget = 1_000, used = 0;
for (int step = 1; ; step++) {
  if (used >= budget) { log.add("stop"); break; }
  used += 400;
  log.add("s" + step);
}
System.out.println(log + " " + used);`, ['[s1, s2, stop] 800', '[s1, s2, s3, s4, stop] 1600', '[s1, s2, stop] 1000', '[s1, s2, s3, stop] 1200'], 3, 'The check happens before the step, so the last one may exceed the budget.'],
  ['o', `var agents = Map.<String, Supplier<String>>of("research", () -> "ok");
for (String next : List.of("research", "bookFlight")) {
  var a = agents.get(next);
  System.out.print((a == null ? "unknown " + next : a.get()) + "; ");
}
System.out.println();`, ['ok; unknown bookFlight;', 'ok; ok;', 'unknown research; unknown bookFlight;', 'NullPointerException'], 0, 'An invented name is handled explicitly.'],
  ['o', `var booked = new HashSet<String>();
Function<String, String> book = key -> booked.add(key) ? "booked" : "already booked";
System.out.println(book.apply("run-7-step-3") + ", " + book.apply("run-7-step-3") + ", " + booked.size());`, ['booked, booked, 2', 'booked, already booked, 1', 'booked, booked, 1', 'already booked, already booked, 0'], 1, 'The key makes the repetition harmless.'],
  ['o', `var done = new ArrayList<>(List.of("a", "b"));
var plan = List.of("a", "b", "c", "d");
var executed = new ArrayList<String>();
for (String step : plan) {
  if (done.contains(step)) continue;
  executed.add(step);
  done.add(step);
}
System.out.println(executed);`, ['[a, b, c, d]', '[a, b]', '[c, d]', '[d]'], 2, 'After a restart only the missing steps are executed.'],
  ['o', `try (var pool = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
  var results = new ArrayList<java.util.concurrent.Future<String>>();
  for (String s : List.of("legal", "price", "style")) results.add(pool.submit(() -> s + " ok"));
  var out = new ArrayList<String>();
  for (var f : results) out.add(f.get());
  System.out.println(out);
}`, ['The order varies', '[style ok, price ok, legal ok]', '[legal ok]', '[legal ok, price ok, style ok]'], 3, 'The calls run in parallel, but the results are collected in the order of the list.'],
  ['o', `var calls = List.of("search(x)", "search(y)", "search(x)", "search(x)");
var count = new HashMap<String, Integer>();
int at = 0;
for (String c : calls) {
  at++;
  if (count.merge(c, 1, Integer::sum) == 3) break;
}
System.out.println("stopped at " + at);`, ['stopped at 4', 'stopped at 3', 'stopped at 2', 'stopped at 1'], 0, 'The third identical call is a sign of going in circles.'],
  ['o', `import dev.langchain4j.agentic.*;
import dev.langchain4j.data.message.*;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.V;
import java.util.*;

public class Main {
  public interface Upper { @Agent("a") @dev.langchain4j.service.UserMessage("up {{x}}") String run(@V("x") String x); }
  public interface Twice { @Agent("b") @dev.langchain4j.service.UserMessage("two {{y}}") String run(@V("y") String y); }
  public static void main(String[] args) {
    ChatModel m = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) {
        String p = ((UserMessage) r.messages().getLast()).singleText(), t = p.substring(p.indexOf(' ') + 1);
        return ChatResponse.builder().aiMessage(AiMessage.from(p.startsWith("up") ? t.toUpperCase() : t + t)).build();
      }
    };
    var a = AgenticServices.agentBuilder(Upper.class).chatModel(m).outputKey("y").build();
    var b = AgenticServices.agentBuilder(Twice.class).chatModel(m).outputKey("z").build();
    UntypedAgent s = AgenticServices.sequenceBuilder().subAgents(a, b).outputKey("z").build();
    System.out.println(s.invoke(Map.of("x", "ab")));
  }
}`, ['abab', 'ABAB', 'AB', 'ab'], 1, 'The first agent writes y, the second reads y and writes z.', { lib: 'LangChain4j 1.25' }],
  ['o', `import dev.langchain4j.agentic.*;
import dev.langchain4j.data.message.*;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.V;
import java.util.*;

public class Main {
  static int calls;
  public interface Add { @Agent("adds a letter") @dev.langchain4j.service.UserMessage("{{t}}") String run(@V("t") String t); }
  public static void main(String[] args) {
    ChatModel m = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) { calls++; return ChatResponse.builder().aiMessage(AiMessage.from(((UserMessage) r.messages().getLast()).singleText() + "x")).build(); }
    };
    var add = AgenticServices.agentBuilder(Add.class).chatModel(m).outputKey("t").build();
    UntypedAgent loop = AgenticServices.loopBuilder().subAgents(add).maxIterations(5).exitCondition(s -> s.readState("t", "").length() >= 4).outputKey("t").build();
    System.out.println(loop.invoke(Map.of("t", "a")) + " " + calls);
  }
}`, ['axxxxx 5', 'ax 1', 'axxx 3', 'axxx 5'], 2, 'After three rounds the text has four characters and the condition ends the loop before the limit.', { lib: 'LangChain4j 1.25' }],
  ['o', `sealed interface Next permits Run, Ask, Done { }
record Run(String agent) implements Next { }
record Ask(String question) implements Next { }
record Done(String result) implements Next { }
public class Main {
  static String show(Next n) {
    return switch (n) { case Run r -> "run " + r.agent(); case Ask a -> "wait: " + a.question(); case Done d -> "= " + d.result(); };
  }
  public static void main(String[] args) {
    System.out.println(show(new Ask("480 euros?")) + ", " + show(new Done("booked")));
  }
}`, ['run 480 euros?, = booked', 'wait: 480 euros?, run booked', 'A compile error: default is missing', 'wait: 480 euros?, = booked'], 3, 'A sealed type makes all possible decisions of the planner explicit.'],
  ['t', 'What is the difference between a workflow and an agent, and how do you choose?', 'In a workflow my code determines the order of the steps, and the model takes over individual tasks such as classifying or formulating. In an agent the model decides after each step what comes next, until the goal or a limit is reached. The workflow is predictable in cost and duration, every branch can be tested, and errors can be located. The agent is flexible when the path is not known in advance.\nI choose the simplest form that suffices: a single call, then a chain, a chain with a router or a loop, and an agent only for tasks such as research or troubleshooting, where the next step really depends on what was found. Success rates multiply: ten steps with 95 percent result in about 60. Often a mixture is best: fixed paths for the frequent cases, an agent with few reading tools for the rest.'],
  ['t', 'Which patterns do you know for combining several model calls?', 'Sequence: the output of one step is the input of the next, with a check between them. Parallel: independent partial tasks run at the same time and are merged, for example three aspects of a review. Router: a classification selects the specialised path and perhaps the cheaper model. Generate and evaluate: a loop in which a second step judges the result and gives hints, with a success condition and an upper limit.\nSupervisor: a planner model chooses the next agent from a list. In plain Java these are method calls, virtual threads, a switch and a loop. The module langchain4j-agentic offers builders for them with a common state and uniform monitoring. I start with plain Java and use the library when state, persistence or observation would otherwise have to be written by myself.'],
  ['t', 'How do you prevent an agent from running endlessly or becoming expensive?', 'With several limits at the same time: maximum number of steps, tokens, total time and an amount of money per run and per user. They are checked in the code before each step, not in the prompt. In addition I recognise repetition, that is, the same tool with the same arguments several times, and end the run or give the model a hint.\nWhen a limit is reached, the partial result is returned with the reason, and it is recorded. The share of such runs is an important metric, since a rise points to a missing tool, an unclear task or a changed model. To make runs shorter in general I give the agent few, powerful tools, a clear description of when it is finished, and small results. An alarm on consumption per hour and a switch that stops all runs complete it.'],
  ['t', 'How do you integrate a person into an agent run?', 'Before every irreversible or expensive step the run pauses. The state is stored: what is known so far, which action with which arguments is waiting, who is responsible. No thread waits. The person sees the real arguments, not only the description by the model, and can approve, reject with a reason, or change. Then a new call continues the run from the stored state.\nIn LangChain4j a tool with requiresApproval returns a request that can be stored as JSON; in Spring AI there is requiresConfirmation. Since hours may pass, the conditions are checked again on execution: is the price still valid, is the order still open? The approval applies only to exactly these arguments and expires after a time. Who decided is recorded. And I ask rarely enough that people really read.'],
  ['t', 'How do you make an agent run survive a crash?', 'I store the state after each step in the database: run id, step number, input, result, and what comes next. After a restart a job finds unfinished runs and continues with the next step instead of starting again. The paid calls are thereby preserved.\nThe delicate point is the effect to the outside. Between the execution of a booking and storing that it happened, the process can crash. So the call carries an idempotency key made of run and step, by which the other service recognises the repetition, or I ask beforehand whether the booking already exists. A lock or a version number prevents two instances from continuing the same run. For long processes with many steps a workflow engine such as Temporal is worthwhile, because it solves exactly this. An agent is, in this respect, an ordinary long-running distributed process.'],
  ['t', 'When are several agents worthwhile?', 'If the context of one agent becomes too full, because it needs too many tools or documents, a split helps: each has a small task with few tools. If partial tasks are really independent, they can run in parallel, for example research on five competitors. A critic with its own context judges less biased. And different rights are a good reason: the agent that reads web pages has no access to customer data.\nThe price is high. Each handover loses information, common context is paid for several times, the total consumption is several times that of a single agent, and errors are harder to trace. Therefore I begin with one agent and better tools, measure where it fails, and split only for a reason I can prove. A structure that imitates a company’s departments is not one.'],
  ['t', 'How do you prevent mistakes from spreading through several steps?', 'I do not let steps exchange free text but structures with ids, amounts and sources. Between the steps my code checks what can be checked: does the offer with this id exist, does the amount agree, is the date plausible, are all required parts there? If a check fails, the step is repeated with a hint or the run ends, instead of continuing with wrong data.\nWhat rules cannot judge is evaluated by a separate model with a clear question and without the reasoning of the author. Shortly before an irreversible step the facts are read again from the source system, not taken from the context. I keep the chain short, since every step adds an error rate. In the evaluation I look not only at the end result but at each step, so that I see where the mistake arises. The most frequent place is the reading in at the beginning.'],
  ['t', 'How do you test and evaluate agents?', 'The control is tested with fake models and tools: order, stopping at each limit, unknown tool, approval before effects, resumption after a crash without repetition, rejection by the person. These tests are deterministic and run with every build.\nThen I evaluate complete runs with the real model in a test environment in which the tools have no real effect. For perhaps 50 tasks there is a checkable end state, for example “the ticket is in this queue with this category”. I measure the success rate, number of steps, cost, time, and above all forbidden actions, for which the target is zero. Because runs vary, each task runs several times. Hostile cases are included, such as a document with hidden instructions. In operation the first phase consists only of proposals, and I compare them with what people did.'],
  ['t', 'Why is Java a good language for agents?', 'Because the model call is the smallest part. The rest is what Java applications have always done: processes with state, transactions, parallelism, integration of systems, permissions, monitoring. The state is a record with clear types, the decision of the planner a sealed interface, so the compiler checks whether every case is handled. Virtual threads make many waiting calls cheap.\nThe systems on which the agent is to act usually already exist in Java, with services, rules and permissions, so tools are thin methods. For models there are Spring AI and LangChain4j, and MCP connects to tools in other languages. Python has advantages in training and for the newest research libraries. For an agent in business operations, reliability matters more: idempotency, tests, observability. If something is available only in Python, I connect it as a service.'],
  ['t', 'Describe how you would build an agent for travel booking.', 'I begin with the question what is fixed. Checking the policy, calculating the budget, obtaining approval, booking and confirming are known steps; that is a workflow in Java. The search is open: which dates, which alternatives? Here a model with a few reading tools may choose freely, with at most eight steps, and it returns a list of offers as a structure with ids.\nMy code checks each offer against the source and policy and sorts it. The person sees the three best with price and conditions and approves one; the state is stored for this. Before the booking the price is checked again, the booking runs with an idempotency key, and the user comes from the login. All steps are recorded, limits for steps, tokens and time apply. First the system only makes proposals; booking follows when the proposals have been right for weeks.'],
  ['c', 'An orchestrator with budgets', 'Write class `Orchestrator` with `record Step(String result, int tokens)` (nested) and `static String run(Function<Map<String, String>, String> planner, Map<String, Function<Map<String, String>, Step>> agents, Map<String, String> state, int maxSteps, int maxTokens)`. The planner returns a name, or `done`. Before each planner call check the limits in this order: steps already executed ≥ `maxSteps` → `stopped: steps`; tokens used ≥ `maxTokens` → `stopped: tokens`. `done` → `done after N steps`. Unknown name → `failed: unknown NAME`. If an agent throws a `RuntimeException` → `failed: NAME MESSAGE`. If the planner chooses the **same agent as directly before and the state has not changed** by its last execution → `stopped: no progress` (before executing). The result is stored in `state` under the name.', `import java.util.*;
import java.util.function.*;
class Orchestrator {
  record Step(String result, int tokens) { }
  static String run(Function<Map<String, String>, String> planner, Map<String, Function<Map<String, String>, Step>> agents, Map<String, String> state, int maxSteps, int maxTokens) {
    while (true) {
      String next = planner.apply(state);
      if (next.equals("done")) return "done";
      state.put(next, agents.get(next).apply(state).result());
    }
  }
}`, `int[] n = {0};
Map<String, Function<Map<String, String>, Orchestrator.Step>> agents = Map.of(
    "a", s -> new Orchestrator.Step("A", 100), "count", s -> new Orchestrator.Step("" + ++n[0], 300), "boom", s -> { throw new IllegalStateException("503"); });
var st = new TreeMap<String, String>();
checkEq("done after 2 steps", Orchestrator.run(s -> !s.containsKey("a") ? "a" : !s.containsKey("count") ? "count" : "done", agents, st, 5, 1000), "two steps");
checkEq("{a=A, count=1}", st.toString(), "state");
checkEq("done after 0 steps", Orchestrator.run(s -> "done", agents, st, 5, 1000), "resumed");
checkEq("stopped: steps", Orchestrator.run(s -> "count", agents, new TreeMap<>(), 3, 10_000), "steps");
checkEq("stopped: tokens", Orchestrator.run(s -> "count", agents, new TreeMap<>(), 50, 1000), "tokens");
checkEq("stopped: no progress", Orchestrator.run(s -> "a", agents, new TreeMap<>(), 50, 100_000), "circle");
checkEq("failed: unknown fly", Orchestrator.run(s -> "fly", agents, new TreeMap<>(), 5, 1000), "unknown");
checkEq("failed: boom 503", Orchestrator.run(s -> "boom", agents, new TreeMap<>(), 5, 1000), "exception");`, `import java.util.*;
import java.util.function.*;
class Orchestrator {
  record Step(String result, int tokens) { }
  static String run(Function<Map<String, String>, String> planner, Map<String, Function<Map<String, String>, Step>> agents, Map<String, String> state, int maxSteps, int maxTokens) {
    int steps = 0, tokens = 0;
    String last = null;
    boolean changed = true;
    while (true) {
      if (steps >= maxSteps) return "stopped: steps";
      if (tokens >= maxTokens) return "stopped: tokens";
      String next = planner.apply(state);
      if (next.equals("done")) return "done after " + steps + " steps";
      var agent = agents.get(next);
      if (agent == null) return "failed: unknown " + next;
      if (next.equals(last) && !changed) return "stopped: no progress";
      Step s;
      try { s = agent.apply(state); }
      catch (RuntimeException e) { return "failed: " + next + " " + e.getMessage(); }
      steps++;
      tokens += s.tokens();
      changed = !Objects.equals(state.put(next, s.result()), s.result());
      last = next;
    }
  }
}`],
  ['c', 'Resume after a crash', 'Write class `Job` with `static List<String> resume(List<String> plan, Map<String, String> journal, BiFunction<String, String, String> execute)`. The journal is the persistent storage: step → result. Steps that are already in the journal are skipped. For each missing step first write `STARTED` into the journal under `step + "?"`, then call `execute(step, key)` with the key `"job-" + index` (index in the plan from 0), then store the result and remove the `?` entry. If `execute` throws, the exception propagates and the `?` entry **remains**. Return the results of all steps in the order of the plan.', `import java.util.*;
import java.util.function.*;
class Job {
  static List<String> resume(List<String> plan, Map<String, String> journal, BiFunction<String, String, String> execute) {
    var out = new ArrayList<String>();
    for (String s : plan) out.add(execute.apply(s, "job"));
    return out;
  }
}`, `var journal = new TreeMap<String, String>();
var keys = new ArrayList<String>();
boolean[] crash = {true};
BiFunction<String, String, String> ex = (s, k) -> {
  keys.add(k);
  check(journal.containsKey(s + "?"), "started entry before " + s);
  if (s.equals("book") && crash[0]) throw new IllegalStateException("crash");
  return s.toUpperCase();
};
var plan = List.of("search", "book", "mail");
boolean thrown = false;
try { Job.resume(plan, journal, ex); } catch (IllegalStateException e) { thrown = true; }
check(thrown, "exception propagates");
checkEq("{book?=STARTED, search=SEARCH}", journal.toString(), "journal after the crash");
crash[0] = false;
checkEq(List.of("SEARCH", "BOOK", "MAIL"), Job.resume(plan, journal, ex), "resumed");
checkEq(List.of("job-0", "job-1", "job-1", "job-2"), keys, "same key when repeating, search only once");
checkEq("{book=BOOK, mail=MAIL, search=SEARCH}", journal.toString(), "clean at the end");
checkEq(List.of("SEARCH", "BOOK", "MAIL"), Job.resume(plan, journal, (s, k) -> "x"), "nothing left to do");`, `import java.util.*;
import java.util.function.*;
class Job {
  static List<String> resume(List<String> plan, Map<String, String> journal, BiFunction<String, String, String> execute) {
    var out = new ArrayList<String>();
    for (int i = 0; i < plan.size(); i++) {
      String step = plan.get(i);
      if (!journal.containsKey(step)) {
        journal.put(step + "?", "STARTED");
        journal.put(step, execute.apply(step, "job-" + i));
        journal.remove(step + "?");
      }
      out.add(journal.get(step));
    }
    return out;
  }
}`],
  ['c', 'Parallel reviewers', 'Write class `Review` with `static String run(String text, Map<String, Function<String, Integer>> reviewers, long timeoutMs, int needed)`. All reviewers judge the text in parallel (0 to 10). A reviewer that throws or is not finished after `timeoutMs` (counted for all together from the start) is left out and must not hold up the return for much longer. If fewer than `needed` results are there: `not enough reviews: N`. Otherwise `average 7.5 from [legal, style]` with the names sorted and the average with one decimal place (`Locale.ROOT`).', `import java.util.*;
import java.util.function.*;
class Review {
  static String run(String text, Map<String, Function<String, Integer>> reviewers, long timeoutMs, int needed) {
    int sum = 0;
    for (var r : reviewers.values()) sum += r.apply(text);
    return "average " + sum / reviewers.size();
  }
}`, `Function<Integer, Function<String, Integer>> slow = ms -> t -> { try { Thread.sleep(ms); } catch (InterruptedException e) { throw new IllegalStateException(e); } return 8; };
Function<String, Integer> bad = t -> { throw new IllegalStateException("503"); };
checkEq("average 7.5 from [legal, style]", Review.run("x", Map.of("style", t -> 7, "legal", t -> 8), 1000, 2), "both");
checkEq("average 7.0 from [style]", Review.run("x", Map.of("style", t -> 7, "legal", bad), 1000, 1), "one fails");
checkEq("not enough reviews: 1", Review.run("x", Map.of("style", t -> 7, "legal", bad), 1000, 2), "too few");
long a = System.nanoTime();
checkEq("average 8.0 from [a, b, c, d]", Review.run("x", Map.of("a", slow.apply(200), "b", slow.apply(200), "c", slow.apply(200), "d", slow.apply(200)), 3000, 4), "parallel");
check((System.nanoTime() - a) / 1_000_000 < 650, "not one after the other");
a = System.nanoTime();
checkEq("average 7.0 from [style]", Review.run("x", Map.of("style", t -> 7, "slow", slow.apply(5000)), 300, 1), "timeout");
check((System.nanoTime() - a) / 1_000_000 < 2000, "does not wait for the slow one");`, `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class Review {
  static String run(String text, Map<String, Function<String, Integer>> reviewers, long timeoutMs, int needed) {
    var names = new TreeSet<>(reviewers.keySet());
    var done = new TreeMap<String, Integer>();
    long end = System.nanoTime() + timeoutMs * 1_000_000;
    var pool = Executors.newVirtualThreadPerTaskExecutor();
    try {
      var futures = new TreeMap<String, Future<Integer>>();
      for (String n : names) futures.put(n, pool.submit(() -> reviewers.get(n).apply(text)));
      for (var e : futures.entrySet()) {
        try { done.put(e.getKey(), e.getValue().get(Math.max(0, end - System.nanoTime()), TimeUnit.NANOSECONDS)); }
        catch (ExecutionException | TimeoutException x) { /* left out */ }
        catch (InterruptedException x) { Thread.currentThread().interrupt(); break; }
      }
    } finally { pool.shutdownNow(); }
    if (done.size() < needed) return "not enough reviews: " + done.size();
    double avg = done.values().stream().mapToInt(i -> i).average().orElse(0);
    return String.format(Locale.ROOT, "average %.1f from %s", avg, done.keySet());
  }
}`, { local: 'it needs real threads and time limits' }],
],

'ai-assisted-dev': [
  ['m', 'What becomes the bottleneck when code is generated in seconds?', ['The keyboard', 'Knowing what is needed and checking whether it is right', 'The compiler', 'The disk space'], 1, 'Writing becomes cheap, understanding does not.'],
  ['m', 'Who is responsible for merged code that an assistant wrote?', ['Whoever merges it', 'The provider of the model', 'Nobody', 'The author of the training data'], 0, 'A tool cannot bear responsibility.'],
  ['m', 'Which four parts does a good task have?', ['Name, date, size, colour', 'Class, method, variable, test', 'Goal, context, limits, proof', 'Prompt, answer, tokens, price'], 2, 'The proof is most often missing.'],
  ['m', 'What is the best proof that a task is finished?', ['The assistant says so', 'The code is long', 'It compiles', 'A test that was red before and is green now'], 3, 'Verifiable for both sides.'],
  ['m', 'What belongs into a file such as AGENTS.md?', ['Build commands, conventions and prohibitions of the project', 'The whole documentation of Java', 'Passwords', '“Write good code”'], 0, 'Short and concrete, since it is read with every task.'],
  ['m', 'What is better than the written rule “do not use package x”?', ['The same rule in capitals', 'A longer explanation', 'A build check that fails', 'A reminder every day'], 2, 'For example ArchUnit or Error Prone.'],
  ['m', 'Why do assistants suggest methods that do not exist?', ['They have a virus', 'They produce what is probable, not what has been looked up', 'The JDK hides methods', 'Because of the licence'], 1, '`list.findFirst()` sounds plausible.'],
  ['m', 'What happens to an invented property in application.yml?', ['A compile error', 'The application stops', 'It is reported as an error in the log', 'Usually it is silently ignored'], 3, 'So prove the effect with a test.'],
  ['m', 'What is slopsquatting?', ['Attackers register package names that models often invent', 'A slow build', 'Copying code without a licence', 'An overflow of the context'], 0, 'So look at a package before you add it.'],
  ['m', 'What is the problem with tests generated from existing code?', ['They are too slow', 'They do not compile', 'They confirm the behaviour, including mistakes', 'They have no names'], 2, 'Derive them from the requirement.'],
  ['m', 'How do you find out whether tests detect anything?', ['By the number of lines', 'Break the code deliberately, for example with mutation testing', 'By the coverage alone', 'By the runtime'], 1, 'If everything stays green, they check nothing.'],
  ['m', 'What do you read first in a generated diff?', ['The formatting', 'The imports', 'The comments', 'The tests'], 3, 'They are the contract; then the places with effects.'],
  ['m', 'Which mistake is typical of generated code?', ['`catch (Exception e)` with an empty result', 'Spelling mistakes in keywords', 'Missing semicolons', 'Tabs'], 0, 'It looks robust and hides faults.'],
  ['m', 'Why is a property test helpful with generated code?', ['It is shorter than any other test', 'It needs no code', 'It checks what must always hold, not only the example', 'It replaces the review'], 2, 'The example from the task was already known to the model.'],
  ['m', 'What do you do after two failed corrections?', ['Write the same again in capitals', 'Discard, improve the task and start afresh', 'Switch off the test', 'Merge and hope'], 1, 'The failed attempts in the context influence the next ones.'],
  ['m', 'What must not get into a prompt to an external provider?', ['The Java version', 'An interface', 'An error message without data', 'Keys and customer data'], 3, 'Neither directly nor in a dump or log.'],
  ['m', 'How should a coding agent with shell access work?', ['In a separate environment with few rights', 'With the production key', 'As administrator', 'On the main branch'], 0, 'It has your rights otherwise, and foreign text can influence it.'],
  ['m', 'Which task is least suitable for delegation?', ['Mapping 40 DTOs', 'Explaining an old class', 'The locking of an account transfer', 'Generating test data'], 2, 'Checking is harder here than writing.'],
  ['m', 'How do you use an assistant while learning?', ['It solves all tasks', 'It gives hints and asks questions, you solve', 'Not at all, that is forbidden', 'It writes the summary, you skip the lesson'], 1, 'Otherwise you practise accepting instead of solving.'],
  ['m', 'An agent changed the code and the expected value of a test in the same step. What do you do?', ['Merge, everything is green', 'Delete the test', 'Praise the agent', 'Demand an explanation and check it against the requirement'], 3, 'Perhaps the test was right.'],
  ['o', `int cents = 2, n = 3;
var parts = new ArrayList<>(Collections.nCopies(n, cents / n));
parts.set(0, parts.get(0) + cents % n);
System.out.println(parts);`, ['[1, 1, 0]', '[2, 0, 0]', '[0, 0, 2]', '[1, 0, 1]'], 1, 'The entire remainder is on the first part.'],
  ['o', `int cents = 11, n = 4;
var parts = new ArrayList<Integer>();
for (int i = 0; i < n; i++) parts.add(cents / n + (i < cents % n ? 1 : 0));
System.out.println(parts);`, ['[3, 3, 3, 2]', '[5, 2, 2, 2]', '[2, 3, 3, 3]', '[3, 3, 2, 2]'], 0, 'The remainder 3 is spread over the first three parts.'],
  ['o', `for (String name : List.of("getFirst", "findFirst", "reversed"))
  System.out.print(Arrays.stream(List.class.getMethods()).anyMatch(m -> m.getName().equals(name)) + " ");
System.out.println();`, ['true true true', 'false true true', 'true false false', 'true false true'], 3, '`findFirst` belongs to Stream, not to List.'],
  ['o', `// generated: average of the ratings
IntSummaryStatistics s = new ArrayList<Integer>().stream().mapToInt(i -> i).summaryStatistics();
System.out.println(s.getAverage() + " " + s.getMax());`, ['0.0 0', 'An exception', '0.0 -2147483648', 'NaN 0'], 2, 'The empty list is an edge case that generated code likes to forget: the maximum is Integer.MIN_VALUE.'],
  ['o', `var ids = new ArrayList<>(List.of(1000, 2000));
Integer a = ids.get(0), b = Integer.valueOf(1000);
System.out.println((a == b) + " " + a.equals(b));`, ['false true', 'true true', 'false false', 'true false'], 0, 'A classic mistake in reviews: compare wrappers with equals.'],
  ['o', `Supplier<List<String>> load = () -> { throw new IllegalStateException("db down"); };
List<String> result;
try { result = load.get(); } catch (Exception e) { result = List.of(); }
System.out.println(result.isEmpty() ? "no orders" : "orders");`, ['db down', 'orders', 'An exception', 'no orders'], 3, 'The failure is shown as “no orders”. That is how “robust” code hides faults.'],
  ['o', `BiFunction<Integer, Integer, Integer> max = (a, b) -> a > b ? a : a;
int failures = 0;
int[][] cases = {{3, 1}, {5, 5}, {1, 3}};
for (int[] c : cases) if (max.apply(c[0], c[1]) != Math.max(c[0], c[1])) failures++;
System.out.println(failures);`, ['0', '1', '2', '3'], 1, 'Two of three cases pass although the code is wrong. Only the third uncovers it.'],
  ['o', `double a = 0.1 + 0.2;
long cents = 10 + 20;
System.out.println((a == 0.3) + " " + (cents == 30));`, ['true true', 'true false', 'false true', 'false false'], 2, 'Never accept double for money in generated code.'],
  ['o', `String s = "Straße";
System.out.println(s.toUpperCase(Locale.ROOT) + " " + s.length() + " " + s.toUpperCase(Locale.ROOT).length());`, ['STRASSE 6 7', 'STRAßE 6 6', 'STRASSE 7 7', 'STRASSE 6 6'], 0, 'A property such as “the length stays the same” would be wrong. Check your assumptions as well.'],
  ['o', `List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4));
for (int i = 0; i < list.size(); i++) if (list.get(i) <= 2) list.remove(i);
System.out.println(list);`, ['[3, 4]', '[1, 3, 4]', '[1, 2, 3, 4]', '[2, 3, 4]'], 3, 'After the removal the next element moves up and is skipped. `removeIf` is right.'],
  ['o', `int mutantsKilled = 0;
List<IntPredicate> mutants = List.of(n -> n > 18, n -> n <= 18, n -> true);   // original: n >= 18
int[] testInputs = {10, 30};
for (IntPredicate m : mutants)
  for (int t : testInputs) if (m.test(t) != (t >= 18)) { mutantsKilled++; break; }
System.out.println(mutantsKilled + " of " + mutants.size());`, ['3 of 3', '2 of 3', '1 of 3', '0 of 3'], 1, 'The mutant `n > 18` survives because the limit 18 is not tested.'],
  ['o', `var seen = new HashSet<List<Integer>>();
for (int n = 1; n <= 3; n++) for (int c = 0; c <= 2; c++) seen.add(List.of(c, n));
System.out.println(seen.size() + " " + seen.contains(List.of(2, 3)));`, ['6 true', '9 false', '9 true', '12 true'], 2, 'Three times three combinations; a small complete grid already contains the failing case 2/3.'],
  ['t', 'How do you use AI assistants in your daily work?', 'I use them for clearly limited tasks: code following a pattern, test data, migrations, explaining unknown code, first drafts with a new library. I describe goal, context, limits and how we recognise that it is finished, preferably with a test. For larger changes I first have a plan made and correct it.\nI work in small steps with a green build and read each diff: first the tests, then the places with effects on data, money and rights. I check APIs and properties against the documentation of our version. What I cannot explain is not merged. For concurrency, domain rules with subtle cases and security I write the core myself and use the assistant as a critic. After two failed attempts I start afresh with a better task. In this way it saves time without the quality depending on it.'],
  ['t', 'Which mistakes do you typically find in generated code?', 'On the surface it is clean, so I look for what is missing. Edge cases: empty list, zero, negative values, null, duplicates. Error handling: catch Exception with an empty result, which turns a failure into “nothing found”. Rights: findById without a check of whether the record belongs to the user. Concurrency: first check, then write, without a lock or constraint.\nIn databases there are queries in loops and missing indexes, in APIs invented methods or outdated ones, in configurations invented properties that nobody reports. Often it duplicates something the project already has, or adds more than was asked for: options, layers, comments. And its tests like to confirm its own behaviour. I have a list of these patterns for the review, and what repeats is turned into a rule in the build or in the project file.'],
  ['t', 'How do you make sure that generated tests are worth something?', 'I derive the cases from the requirement and not from the code. If the assistant writes tests, it gets the description and the signature but not the implementation, and I read the list of cases before the code arises. Included are limits, invalid input and properties that must always hold, for example that the parts add up to the total.\nThen I check whether the tests can fail: I change the code deliberately or use mutation testing such as PIT. If a changed comparison survives, a case is missing. I look out for tests without assertions, tests that only check mocks, and exceptions that are swallowed. If an expectation is changed together with the code, I demand a reason. High coverage alone says only that lines were executed, not that anything was checked.'],
  ['t', 'What do you write into a rules file for coding agents, and what not?', 'In it goes what an experienced developer new to the project could not guess: the commands for building, testing and checking, the structure of the modules, decisions such as BigDecimal for money or no Lombok, and the things for which it has to ask first, such as dependencies, migrations and the public interface. And a few prohibitions with a reason, for example not adjusting expectations of tests to make them green.\nWhat does not belong in it: general advice such as “clean code”, whole manuals, outdated information, and secrets. The file is read with every task, so length costs attention and money. What a tool can enforce I put into the build, because a failing check works better than a sentence. If the assistant repeats a mistake, that is the occasion for a new line; if a line has had no effect for months, it is removed.'],
  ['t', 'What are the security risks when an agent works in your repository?', 'It runs commands with my rights: it can delete files, push, read keys and reach other systems. In addition it reads text that I did not write, such as issues, web pages and the documentation of dependencies, in which instructions may be hidden. And it can suggest packages that do not exist or that were registered by attackers.\nSo it runs in a container or its own working copy, with a token for this repository only, without production access and without secrets in the environment. Commands with an effect outside need confirmation, the main branch is protected, and every change goes through review and CI. New dependencies are a separate decision with a look at the source, licence and checksums. Which data may go to the provider is governed by a contract, and private accounts are not used for company code.'],
  ['t', 'An assistant suggests a library you do not know. What do you check?', 'First whether it exists and whether the coordinates come from the official page of the project, not only from the suggestion, because models invent names and attackers register them. Then whether we need it: often the JDK or an existing dependency can do it already, or it is twenty lines of our own.\nIf it makes sense, I look at maintenance, age, distribution, open vulnerabilities, licence and the transitive dependencies it brings. I check the version against our Java and Spring version, and whether the interface shown really exists there, best with a small test. The addition is a commit of its own with a reason, so that it is discussed in the review. In the build checksums and a scanner ensure that nothing changes afterwards. An agent may not add dependencies without asking.'],
  ['t', 'Does AI make developers more productive?', 'That depends on the task, and one should measure it instead of feeling it. For work that is easy to check, such as mappers, conversions or drafts, the gain is great. For difficult work in a well-known large system it can be negative, because describing, waiting and checking takes longer than writing. Studies show both, and in some developers believed they had been faster although they were slower.\nMore code is not a benefit in itself; it has to be read, operated and maintained. Therefore I look at the whole path: time from idea to production, rate of failed changes, time for reviews. If the review becomes the bottleneck, faster writing brings nothing. The gain is greatest in teams with good tests, small steps and clear structure, since they notice mistakes quickly. Those without them produce problems faster.'],
  ['t', 'How do you review a pull request that was largely generated?', 'As strictly as any other, only with a different focus. The size comes first: 1,500 lines are sent back and divided, because nobody checks them seriously. Then I read the description: does it say what and why, and can the author explain it? The person who submits is the author, not the tool.\nI begin with the tests and compare them with the requirement, not with the code. Then the critical places: transactions, rights, deletion, money, parallel access, error handling. After that duplicates of existing helpers and superfluous parts. I ask about lines whose purpose I cannot see. Style and formatting are checked by machines. An AI reviewer may run beforehand and finds simple things, but its approval does not count as one. If a pattern of mistakes repeats, we add a rule to the build.'],
  ['t', 'What do you do if the assistant keeps going round in circles with an error?', 'I stop after the second failed attempt. Its context is full of wrong assumptions, and each correction builds on them. I go back to the last green state, which exists because I commit in small steps, and look at the error myself: what is really in the stack trace, which assumption is wrong?\nOften the cause is a missing piece of information, for example a version, a proxy, a special feature of our build. Then I start a new session with a sharper task: the smallest example that shows the error, the expected and actual behaviour, and what has been excluded. Or I ask only for possible causes and how each can be checked, rather than for a solution. If I then understand the cause, I often write the correction faster myself. The time limit protects me from spending an hour on something I would have found in ten minutes with a debugger.'],
  ['t', 'How do you keep your skills when a tool writes much of the code?', 'I distinguish between producing and learning. If I have to deliver something I have mastered, I delegate it. If I want to learn something, I first solve it myself and then let my solution be criticised, or ask for a hint and not the solution. After a generated solution I explain it in my own words; where I hesitate, there is a gap.\nI also write the difficult parts regularly by hand, read code by others, and debug without help before I ask. Fundamentals such as collections, concurrency, transactions and SQL plans have become more important, because without them I cannot recognise wrong suggestions. For beginners in a team I make sure that they can explain what they submit. The tool enlarges what one can already do, but it does not replace the judgement needed to evaluate its results.'],
  ['c', 'Split fairly', 'Write class `Money` with `static List<Long> split(long cents, int n)`: n parts with exactly the sum `cents`, any two of which differ by at most 1, the larger ones first. Negative amounts are allowed (credit notes); there too the numerically larger ones come first, for example `split(-5, 2)` → `[-2, -3]`. `n <= 0` → `IllegalArgumentException`. And `static String violation(BiFunction<Long, Integer, List<Long>> split)`, which for cents from −20 to 20 (outer loop) and n from 1 to 6 checks the size, then the sum, then the difference, and returns the first violation as `size -20/1`, `sum …` or `difference …`, otherwise `none`.', `import java.util.*;
import java.util.function.*;
class Money {
  static List<Long> split(long cents, int n) {
    var parts = new ArrayList<>(Collections.nCopies(n, cents / n));
    parts.set(0, parts.get(0) + cents % n);
    return parts;
  }
  static String violation(BiFunction<Long, Integer, List<Long>> split) { return "none"; }
}`, `checkEq("[34, 33, 33]", Money.split(100, 3).toString(), "100/3");
checkEq("[1, 1, 0]", Money.split(2, 3).toString(), "2/3");
checkEq("[-2, -3]", Money.split(-5, 2).toString(), "negative");
checkEq("[0, 0]", Money.split(0, 2).toString(), "zero");
boolean thrown = false;
try { Money.split(5, 0); } catch (IllegalArgumentException e) { thrown = true; }
check(thrown, "n = 0");
checkEq("none", Money.violation(Money::split), "own solution");
checkEq("size -20/1", Money.violation((c, n) -> List.of()), "size");
checkEq("sum -20/3", Money.violation((c, n) -> Collections.nCopies(n, c / n)), "sum");
checkEq("difference -20/3", Money.violation((c, n) -> { var p = new ArrayList<>(Collections.nCopies(n, c / n)); p.set(0, p.get(0) + c % n); return p; }), "difference");`, `import java.util.*;
import java.util.function.*;
class Money {
  static List<Long> split(long cents, int n) {
    if (n <= 0) throw new IllegalArgumentException("n must be positive");
    long base = Math.floorDiv(cents, (long) n), rest = Math.floorMod(cents, (long) n);
    var parts = new ArrayList<Long>();
    for (int i = 0; i < n; i++) parts.add(base + (i < rest ? 1 : 0));
    return parts;
  }
  static String violation(BiFunction<Long, Integer, List<Long>> split) {
    for (long c = -20; c <= 20; c++) for (int n = 1; n <= 6; n++) {
      List<Long> p = split.apply(c, n);
      String at = " " + c + "/" + n;
      if (p.size() != n) return "size" + at;
      if (p.stream().mapToLong(x -> x).sum() != c) return "sum" + at;
      if (Collections.max(p) - Collections.min(p) > 1) return "difference" + at;
    }
    return "none";
  }
}`],
  ['c', 'Check API claims', 'Write class `ApiCheck` with `static String check(String claim)`. A claim looks like `java.util.List#reversed` or `java.lang.Thread#getId`. Results: `no such class`, `no such method`, `deprecated` (if **all** public methods of this name are deprecated) or `ok`. If the claim does not have exactly one `#` with something on both sides: `invalid`. `static Map<String, List<String>> report(List<String> claims)` groups the claims by result, results sorted alphabetically, claims in the given order. Do not run static initialisers of the class (`Class.forName(name, false, loader)`).', `import java.util.*;
class ApiCheck {
  static String check(String claim) {
    return "ok";
  }
  static Map<String, List<String>> report(List<String> claims) { return Map.of(); }
}`, `checkEq("ok", ApiCheck.check("java.util.List#reversed"), "reversed");
checkEq("no such method", ApiCheck.check("java.util.List#findFirst"), "findFirst");
checkEq("no such class", ApiCheck.check("java.util.StringUtils#capitalize"), "StringUtils");
checkEq("deprecated", ApiCheck.check("java.lang.Thread#getId"), "getId");
checkEq("ok", ApiCheck.check("java.lang.String#getBytes"), "only one overload is deprecated");
for (String s : List.of("java.util.List", "#x", "java.util.List#", "a#b#c", "")) checkEq("invalid", ApiCheck.check(s), "'" + s + "'");
checkEq("{no such method=[java.lang.String#reverse, java.lang.String#truncate], ok=[java.lang.String#isBlank]}",
    ApiCheck.report(List.of("java.lang.String#reverse", "java.lang.String#isBlank", "java.lang.String#truncate")).toString(), "report");`, `import java.lang.reflect.Method;
import java.util.*;
import java.util.stream.*;
class ApiCheck {
  static String check(String claim) {
    String[] p = claim.split("#", -1);
    if (p.length != 2 || p[0].isBlank() || p[1].isBlank()) return "invalid";
    Class<?> type;
    try { type = Class.forName(p[0], false, ApiCheck.class.getClassLoader()); }
    catch (ClassNotFoundException e) { return "no such class"; }
    List<Method> found = Arrays.stream(type.getMethods()).filter(m -> m.getName().equals(p[1])).toList();
    if (found.isEmpty()) return "no such method";
    return found.stream().allMatch(m -> m.isAnnotationPresent(Deprecated.class)) ? "deprecated" : "ok";
  }
  static Map<String, List<String>> report(List<String> claims) {
    return claims.stream().collect(Collectors.groupingBy(ApiCheck::check, TreeMap::new, Collectors.toList()));
  }
}`],
  ['c', 'A small mutation test', 'Write class `Mutation` with `static <T, R> List<String> survivors(Function<T, R> original, Map<String, Function<T, R>> mutants, List<T> inputs)`. A mutant is **killed** if for at least one input it returns something other than the original (`Objects.equals`) or throws a `RuntimeException` although the original does not, or the original throws and the mutant does not. If both throw, they count as the same. Return the names of the surviving mutants sorted. `static <T, R> List<T> needed(Function<T, R> original, Map<String, Function<T, R>> mutants, List<T> inputs)` returns the inputs that, going through the list in order, kill at least one mutant that was still alive.', `import java.util.*;
import java.util.function.*;
class Mutation {
  static <T, R> List<String> survivors(Function<T, R> original, Map<String, Function<T, R>> mutants, List<T> inputs) { return List.of(); }
  static <T, R> List<T> needed(Function<T, R> original, Map<String, Function<T, R>> mutants, List<T> inputs) { return inputs; }
}`, `Function<Integer, Boolean> adult = n -> { if (n < 0) throw new IllegalArgumentException(); return n >= 18; };
Map<String, Function<Integer, Boolean>> mutants = Map.of(
    ">", n -> { if (n < 0) throw new IllegalArgumentException(); return n > 18; },
    "<", n -> { if (n < 0) throw new IllegalArgumentException(); return n < 18; },
    "no check", n -> n >= 18,
    "always throws", n -> { throw new IllegalStateException(); });
checkEq(List.of(">", "no check"), Mutation.survivors(adult, mutants, List.of(10, 30)), "limits missing");
checkEq(List.of("no check"), Mutation.survivors(adult, mutants, List.of(10, 18)), "18");
checkEq(List.of(), Mutation.survivors(adult, mutants, List.of(18, -1)), "all killed");
checkEq(List.of("<", ">", "always throws", "no check"), Mutation.survivors(adult, mutants, List.of()), "no tests");
checkEq(List.of(10, 18, -1), Mutation.needed(adult, mutants, List.of(10, 30, 18, 40, -1, -2)), "needed");
Map<String, Function<String, String>> nulls = Map.of("null", s -> null);
checkEq(List.of("null"), Mutation.survivors(s -> null, nulls, List.of("a")), "null results");`, `import java.util.*;
import java.util.function.*;
class Mutation {
  private static <T, R> Object outcome(Function<T, R> f, T in) {
    try { return Optional.ofNullable(f.apply(in)); }
    catch (RuntimeException e) { return "threw"; }
  }
  private static <T, R> boolean kills(Function<T, R> original, Function<T, R> mutant, T in) {
    return !outcome(original, in).equals(outcome(mutant, in));
  }
  static <T, R> List<String> survivors(Function<T, R> original, Map<String, Function<T, R>> mutants, List<T> inputs) {
    return mutants.entrySet().stream().filter(m -> inputs.stream().noneMatch(i -> kills(original, m.getValue(), i)))
        .map(Map.Entry::getKey).sorted().toList();
  }
  static <T, R> List<T> needed(Function<T, R> original, Map<String, Function<T, R>> mutants, List<T> inputs) {
    var alive = new ArrayList<>(mutants.values());
    var out = new ArrayList<T>();
    for (T in : inputs) if (alive.removeIf(m -> kills(original, m, in))) out.add(in);
    return out;
  }
}`],
],
};

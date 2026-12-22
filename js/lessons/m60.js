import { lesson } from '../mk.js';

export default {
'langchain4j-basics': lesson({
  min: 25,
  learn: ['Define an AI service as a Java interface', 'Explain what the proxy behind it does', 'Return enums, booleans and records', 'Give each user their own memory', 'Connect tools and read Result', 'Decide between LangChain4j and Spring AI'],
  met: ['Interface', 'Proxy', 'Model'],
  boxes: [['iface', 'Your interface', 'code', 'methods + annotations'], ['proxy', 'AiServices', 'gear', 'proxy created at run time'], ['mem', 'Chat memory', 'db', 'per memory id'], ['llm', 'ChatModel', 'llm', 'any provider']],
  extra: { chips: { k: 'chips', x: 500, y: 320, w: 860, l: 'MESSAGES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The task', h: 'The same assistant, without Spring',
      p: ['Not every Java application is a Spring application. A command-line tool, a Quarkus service, a plugin or an old Jakarta EE system also wants to classify texts and answer questions. **LangChain4j** is a library for this that works anywhere. The name recalls the Python project LangChain, but it is an independent development with its own, very Java-like API.',
        'You already know the ideas from the module on Spring AI: messages, options, structured results, tools, memory, retrieval. What is new is the style. Instead of a fluent client you write an **interface**, and the library supplies the implementation. This lesson shows how far that carries and what happens underneath, so that you can find mistakes.'],
      c: ['key', 'Same ideas as Spring AI, a different form: you declare an interface.'], on: ['iface', 'llm'], o: { chips: { c: ['Spring AI: client.prompt()…', 'LangChain4j: interface'], hl: [1] } }, note: 'implementation "dev.langchain4j:langchain4j-open-ai"', m: ['—', '—', 'any'], v: 'LangChain4j 1.25', hub: [['ai', 'choosing-frameworks']] },
    { tag: 'CONCEPT', n: 'ChatModel', h: 'Two levels, as with JDBC and Spring Data',
      p: ['At the bottom there is `ChatModel`: `model.chat("Hi")` returns a text, `model.chat(ChatRequest)` a `ChatResponse` with message, token usage and finish reason. For each provider there is a module with a builder in which you set key, model name, temperature and timeout. For streaming there is a separate interface `StreamingChatModel`.',
        'At the top there are the **AI services**. You use the lower level for special cases and for tests: a fake is an implementation of `doChat(ChatRequest)`, as in all programs of this lesson. For everything else the upper level is more comfortable, since it handles templates, conversion, memory and tools. Both can be mixed, because the service receives the same `ChatModel`.'],
      c: ['tip', 'In a test implement doChat and return prepared AiMessages.'], on: ['llm'], o: { chips: { c: ['ChatRequest', '→ ChatResponse', 'tokenUsage'], hl: [1] } }, note: 'String answer = model.chat("Hi");', m: ['—', '—', '1 call'] },
    { tag: 'CONCEPT', n: 'AI service', h: 'An interface without an implementation',
      p: ['`@SystemMessage` and `@UserMessage` on the method contain the texts with placeholders `{{shop}}`, and `@V("shop")` binds a parameter to them. `AiServices.builder(Support.class).chatModel(model).build()` returns an object that implements the interface. The caller sees only `support.ask(customer, question, shop)`, an ordinary Java method.',
        'This has real advantages. The use case has a name and a type, tests replace the interface by a lambda or a small class, and prompts are in one place. With a single parameter no annotation is necessary; it is the user text, also available in the template as `{{it}}`. With two parameters without annotations the call fails with an `IllegalConfigurationException`, as it is unclear which one is the question.'],
      c: ['key', 'The interface is your contract. Everything about the model stays behind it.'], on: ['iface', 'proxy', 'llm'], f: [['iface', 'proxy', 'good', 'ask(…)'], ['proxy', 'llm', 'good', 'ChatRequest']], o: { chips: { c: ['SYSTEM You are the support of …', 'USER Where is A-17?'], hl: [0] } }, note: 'Support support = AiServices.builder(Support.class).chatModel(model).build();', m: ['3 parameters', 'implements it', '1 call'] },
    { tag: 'THEORY', n: 'The proxy', h: 'What AiServices does, in twenty lines',
      p: ['The third program builds it with the means of the JDK. `Proxy.newProxyInstance` creates an object for an interface at run time, and each call lands in an `InvocationHandler`. This reads the annotation, replaces the placeholders with the arguments, looks at the **return type**, adds a sentence such as “Answer with one of [ANGRY, HAPPY]”, calls the model and converts the text.',
        'You have seen this pattern: Spring Data repositories, Feign clients and Mockito work in the same way. Two consequences: mistakes in annotations appear at run time, not when compiling, so a test must call every method once. And the parameter names are only available if they are compiled with `-parameters`; `@V` makes you independent of that.'],
      c: ['key', 'No magic: reflection + template + conversion of the answer.'], on: ['proxy', 'iface'], f: [['iface', 'proxy', 'good', 'invoke(method, args)']], o: { chips: { c: ['annotation', 'fill in', 'return type → hint', 'convert'], hl: [2] } }, note: '-> Mood of: the lamp is broken Answer with one of [ANGRY, HAPPY]', m: ['return type', 'InvocationHandler', 'text'] },
    { tag: 'CONCEPT', n: 'Return types', h: 'The signature determines the format',
      p: ['The second program shows the prompts that arise. `Mood mood(String)` adds “You must answer strictly with one of these enums”. `boolean spam(String)` demands `true` or `false`. `Ticket ticket(String)` describes the record as JSON, including the text from `@Description`. Lists, numbers, dates and `Result<T>` are possible too.',
        'If the answer does not fit, you get an `OutputParsingException`, as with “very angry” for the enum. For providers that support it, LangChain4j can use a real JSON schema instead of the sentence in the prompt, which is more reliable. And as before: the right form says nothing about the right content. The checks from the lesson on structured output apply unchanged.'],
      c: ['tip', 'Use @Description on record components, and OTHER in enums.'], on: ['iface', 'proxy', 'llm'], f: [['proxy', 'llm', 'good', 'format in the prompt'], ['llm', 'proxy', 'good', '“ANGRY”']], o: { chips: { c: ['enum', 'boolean', 'record → JSON', '“very angry” ✗'], hl: [0] } }, note: '@UserMessage("Mood of the text: {{it}}") Mood mood(String text);', m: ['Mood, boolean, Ticket', 'converts', 'text'],
      table: [['Return type', 'What is requested'], ['String', 'nothing extra'], ['enum', 'one of the names'], ['boolean, int', 'the bare value'], ['record', 'JSON of this form'], ['Result<T>', 'T plus tokens, sources, tools']] },
    { tag: 'CONCEPT', n: 'Memory', h: '@MemoryId decides who sees what',
      p: ['Without a memory each call stands alone. With `chatMemory(…)` the service has **one** memory, shared by everyone who calls it. In a web application that would be a mistake with consequences: Ravi would read Asha’s questions. Therefore use `chatMemoryProvider(id -> …)` and a parameter with `@MemoryId`, which creates a separate memory for each id.',
        'The output of the first program proves it: Ravi’s model call sees two messages, Asha’s second one six. `MessageWindowChatMemory` keeps the last n messages, `TokenWindowChatMemory` a number of tokens. The system message is always retained when shortening, and a tool result is removed together with its call. By default everything lies in memory; for production you implement a `ChatMemoryStore` with a database.'],
      c: ['warn', 'chatMemory(…) in a singleton = one conversation for all users.'], on: ['proxy', 'mem'], f: [['proxy', 'mem', 'good', 'memory id']], o: { chips: { c: ['asha: 6 messages', 'ravi: 2 messages'], hl: [0] } }, note: '.chatMemoryProvider(id -> MessageWindowChatMemory.withMaxMessages(10))', m: ['@MemoryId', 'looks up', 'only their own'], hub: [['ai', 'agent-memory']] },
    { tag: 'CONCEPT', n: 'Tools', h: '@Tool, @P and @ToolMemoryId',
      p: ['Tools are objects with methods marked with `@Tool`, handed over with `.tools(new OrderTools())`. `@P` describes a parameter. The service runs the loop by itself: request, execute, call again. The first program shows two and four messages for a single question, exactly this loop.',
        'As in Spring AI the model must not choose the user. `@ToolMemoryId` passes the memory id into the tool without the model knowing about it; in the program the tool refuses access for anyone but Asha. If you need more, pass `InvocationParameters` with the call. A `RuntimeException` goes to the model as text. A tool that does not exist leads to an exception by default, and a loop ends after 100 rounds, which you should lower.'],
      c: ['key', 'Identity through the framework, not through a parameter of the model.'], on: ['proxy', 'llm', 'mem'], f: [['llm', 'proxy', 'good', 'orderStatus(A-17)'], ['proxy', 'llm', 'good', 'SHIPPED']], o: { chips: { c: ['USER', 'CALL orderStatus', 'RESULT SHIPPED', 'Status: SHIPPED'], hl: [2] } }, note: '@Tool("Status of an order") String orderStatus(@P("…") String orderId, @ToolMemoryId String customer)', m: ['—', 'runs the loop', '2 calls'], hub: [['ai', 'tool-calling']] },
    { tag: 'CONCEPT', n: 'Result', h: 'More than the text',
      p: ['If a method returns `String`, you lose tokens, finish reason and the tools used. `Result<String>` has them all: `content()`, `tokenUsage()` summed over all rounds, `finishReason()`, `toolExecutions()` with arguments and results, and `sources()` for retrieved passages. In the program the question with a tool costs 220 tokens, the one without 110.',
        'For production, `Result` should therefore be the normal case at the border to the model. You can hide it again behind your own service. For metrics across all calls there is `ChatModelListener`, which is informed before and after each call and on errors; for Micrometer and OpenTelemetry there are ready-made implementations. The names of the attributes follow the same `gen_ai` conventions.'],
      c: ['tip', 'Result<T> instead of T: tokens and tool calls belong into your metrics.'], on: ['iface', 'proxy'], f: [['proxy', 'iface', 'good', 'Result']], o: { chips: { c: ['content', 'tokenUsage 220', 'toolExecutions 1', 'sources'], hl: [1] } }, note: '= Status: SHIPPED | tools 1, tokens 220', m: ['Result<String>', 'sums up', '—'], hub: [['ai', 'observability']] },
    { tag: 'CONCEPT', n: 'Guardrails', h: 'Check input and output, and ask again',
      p: ['An `OutputGuardrail` receives the finished answer and decides: `success()`, `failure(…)`, `retry(…)` or `reprompt(…)` with a hint to the model. In the second program the first answer contains “We guarantee delivery tomorrow”. The guardrail reacts with “Do not guarantee anything.”, and the user sees only the second version. An `InputGuardrail` does the same before the call.',
        'That is the repair loop from the lesson on structured output, ready to use. The same rules apply: a limited number of attempts, each one costs a call, and with streaming the guardrail can only check when the text is complete. Checking with `contains` is only the simplest example. Good guardrails check facts: does the price in the answer exist in the database?'],
      c: ['tip', 'reprompt with a concrete reason; a mere retry often repeats the mistake.'], on: ['proxy', 'llm'], f: [['llm', 'proxy', 'bad', '“We guarantee …”'], ['proxy', 'llm', 'good', 'reprompt']], o: { chips: { c: ['“We guarantee …” ✗', 'reprompt', '“usually two days” ✓'], hl: [2] } }, note: 'return reprompt("promise", "Do not guarantee anything.");', m: ['—', 'checks', '2 calls'], hub: [['ai', 'guardrails']] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Four mistakes from real projects',
      p: ['**A shared memory** we have seen. **Unlimited memory**: the provider creates a memory for each id and never removes it by itself; after a month there are 200,000 in the heap. So evict them or use a store with an expiry. **Simultaneous calls** with the same id mix up the messages; the documentation expressly says that one id must not be used in parallel.',
        '**Hidden calls**: a harmless method such as `ticket.isSpam()` in a loop over 5,000 mails is 5,000 paid network calls, some of them repeated. The beauty of the interface conceals the price. Name such classes accordingly, for example `SpamModel`, set timeouts and limits, and have it process in batches. An interface makes a remote call look like a local one; that was already the weakness of RMI.'],
      c: ['warn', 'A method call that costs money and takes seconds should look like one.'], on: ['iface', 'mem'], bad: ['mem'], f: [['iface', 'proxy', 'bad', '5,000 ×']], o: { chips: { c: ['shared', 'unlimited', 'parallel', 'hidden cost'], hl: [3] } }, note: 'mails.stream().filter(m -> !ai.isSpam(m)).toList();   // 5,000 calls', m: ['looks local', 'remote', '200,000 ids'] },
    { tag: 'TRADE-OFF', n: 'Which library?', h: 'Spring AI or LangChain4j',
      p: ['In a Spring Boot application, Spring AI is the obvious choice: configuration, metrics, tests and release rhythm fit together. LangChain4j is the choice for Quarkus (with its own, very good extension), for Jakarta EE, Micronaut and applications without a framework. It also has a Spring Boot starter, so both are possible in Spring.',
        'In terms of content they are close: providers, tools with approval, vector stores, RAG, MCP. LangChain4j has the declarative interface at its centre and brings a module for agents, which comes in two lessons; parts of it are still marked as beta. Spring AI has the more adaptable chain of advisors. Do not mix them in one service. And hide both behind your own interfaces, then the decision stays reversible.'],
      c: ['key', 'Choose by the framework you already use, not by a list of features.'], on: ['iface', 'proxy', 'llm'], o: { chips: { c: ['Spring Boot → Spring AI', 'Quarkus → LangChain4j'], hl: [0, 1] } }, note: '@RegisterAiService   // Quarkus', m: ['your own', 'interchangeable', 'the same'],
      table: [['', 'Spring AI', 'LangChain4j'], ['Style', 'ChatClient, advisors', 'interface, annotations'], ['At home in', 'Spring Boot', 'Quarkus, plain Java, others'], ['Memory', 'Session API', 'ChatMemory, ChatMemoryStore'], ['Agents', 'tools + own code', 'langchain4j-agentic (beta)'], ['Placeholders', '{name}', '{{name}}']] },
    { tag: 'BRIDGE', n: 'In a project', h: 'From the example to the service',
      p: ['Build the AI service once as a singleton, with the configuration from outside: model name, limits, timeouts. Prompts longer than two lines go into files (`@SystemMessage(fromResource = "support.txt")`). The memory store lies in the database, with user, time and expiry. The memory id is composed of the logged-in user and the number of the chat, never of something sent by the browser alone.',
        'You test in the three known stages. The interface is replaced by a lambda in tests of the business logic. The service with a fake `ChatModel` checks prompts, tools and guardrails. The real model is evaluated with a list of cases. What you learned in the previous module about costs, injection and approval applies here without any change; only the names of the classes are different.'],
      c: ['tip', 'memoryId = userFromLogin + ":" + chatId'], on: ['iface', 'proxy', 'mem', 'llm'], o: { chips: { c: ['prompt files', 'store in the DB', 'own id', '3 kinds of tests'], hl: [2] } }, note: '@SystemMessage(fromResource = "prompts/support.txt")', m: ['lambda in tests', 'singleton', 'with expiry'] },
    { tag: 'INTERVIEW', n: 'In an interview', h: '“How does an AiService work without an implementation?”',
      p: ['“`AiServices` creates a dynamic proxy for the interface. For each call the handler reads the annotations, fills in the template, adds a description of the format derived from the return type, loads the messages for the memory id, calls the model, executes tools if necessary and converts the answer.” Then the comparison with Spring Data or Feign, which shows that you recognise the pattern.',
        'Follow-up questions usually concern the risks: “What happens with two users?” Separate ids through `@MemoryId`, not one shared memory. “What does the call cost?” `Result` with `tokenUsage`. “Spring AI or LangChain4j?” The framework in use decides, the concepts are the same. Whoever explains the concepts independently of a library convinces more than someone who knows only one by heart.'],
      c: ['tip', 'Name the parallel to Spring Data; it saves five minutes of explanation.'], on: ['iface', 'proxy', 'mem', 'llm'], o: { chips: { c: ['proxy', 'template', 'format', 'convert'], hl: [0] } }, note: '“Like a Spring Data repository, only that the query goes to a model.”', m: ['declares', 'implements', 'answers'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['In the third program add a return type `List<String>` that asks for an answer separated by commas. In the first, use `chatMemory(…)` instead of the provider and look at what Ravi gets to see. In the second, write a guardrail that permits only prices from a list.',
        'The next lesson adds documents: loading, splitting, retrieving and sorting again with LangChain4j. You know the ideas, so we can concentrate on the differences and the fine points.'],
      c: ['key', 'Interface in front, proxy behind, one memory per user, Result for the numbers.'], on: ['iface', 'proxy', 'mem', 'llm'], o: { chips: { c: ['declare', 'separate', 'measure', 'check'], hl: [1] } }, note: 'next: RAG with LangChain4j', m: ['clear', 'understood', 'separated'],
      table: [['Task', 'Tool'], ['Prompt', '@SystemMessage, @UserMessage, @V'], ['Typed answer', 'return type enum, record, …'], ['Conversation', '@MemoryId + chatMemoryProvider'], ['Functions', '@Tool, @P, @ToolMemoryId'], ['Numbers', 'Result<T>'], ['Checks', 'input and output guardrails']] },
  ],
  code: { title: 'JAVA', name: 'AiServiceDemo.java', note: 'An AI service with memory per customer and a tool.', lib: 'LangChain4j 1.25',
    src: `import java.util.*;
import dev.langchain4j.agent.tool.*;
import dev.langchain4j.data.message.*;
import dev.langchain4j.memory.chat.MessageWindowChatMemory;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.output.TokenUsage;
import dev.langchain4j.service.*;

interface Support {
  @dev.langchain4j.service.SystemMessage("You are the support of {{shop}}. Answer briefly.")
  Result<String> ask(@MemoryId String customer, @dev.langchain4j.service.UserMessage String question, @V("shop") String shop);
}

class OrderTools {
  @Tool("Status of an order")
  String orderStatus(@P("for example A-17") String orderId, @ToolMemoryId String customer) { return customer.equals("asha") ? "SHIPPED" : "no such order"; }
}

class ScriptModel implements ChatModel {
  @Override public ChatResponse doChat(ChatRequest request) {
    var m = request.messages();
    System.out.println("  model sees " + m.size() + " messages, last " + m.getLast().type() + ", tools " + request.toolSpecifications().stream().map(ToolSpecification::name).toList());
    AiMessage answer;
    if (m.getLast() instanceof ToolExecutionResultMessage t) answer = AiMessage.from("Status: " + t.text());
    else if (((dev.langchain4j.data.message.UserMessage) m.getLast()).singleText().contains("A-17"))
      answer = AiMessage.from(ToolExecutionRequest.builder().id("1").name("orderStatus").arguments("{\\"orderId\\":\\"A-17\\"}").build());
    else answer = AiMessage.from("You asked before: " + m.stream().anyMatch(x -> x.toString().contains("A-17")));
    return ChatResponse.builder().aiMessage(answer).tokenUsage(new TokenUsage(100, 10)).build();
  }
}

public class Main {
  public static void main(String[] args) {
    Support support = AiServices.builder(Support.class).chatModel(new ScriptModel()).tools(new OrderTools())
        .chatMemoryProvider(id -> MessageWindowChatMemory.withMaxMessages(10)).build();
    for (String[] q : new String[][] {{"asha", "Where is A-17?"}, {"ravi", "Did I ask something?"}, {"asha", "Did I ask something?"}}) {
      System.out.println(q[0] + ": " + q[1]);
      Result<String> r = support.ask(q[0], q[1], "Bytecode Books");
      System.out.println("  = " + r.content() + " | tools " + r.toolExecutions().size() + ", tokens " + r.tokenUsage().totalTokenCount());
    }
  }
}`,
    out: `asha: Where is A-17?
  model sees 2 messages, last USER, tools [orderStatus]
  model sees 4 messages, last TOOL_EXECUTION_RESULT, tools [orderStatus]
  = Status: SHIPPED | tools 1, tokens 220
ravi: Did I ask something?
  model sees 2 messages, last USER, tools [orderStatus]
  = You asked before: false | tools 0, tokens 110
asha: Did I ask something?
  model sees 6 messages, last USER, tools [orderStatus]
  = You asked before: true | tools 0, tokens 110` },
  codes: [
    { title: 'JAVA', name: 'TypedServices.java', note: 'Enum, boolean and record as return types, and a guardrail that asks again.', lib: 'LangChain4j 1.25',
    src: `import java.util.*;
import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.guardrail.*;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.output.structured.Description;
import dev.langchain4j.service.*;

enum Mood { ANGRY, NEUTRAL, HAPPY }
record Ticket(@Description("one sentence") String summary, int stars, List<String> products) { }

interface Extractor {
  @UserMessage("Mood of the text: {{it}}") Mood mood(String text);
  @UserMessage("Is this spam? {{it}}") boolean spam(String text);
  @UserMessage("Extract: {{it}}") Ticket ticket(String text);
}
interface Writer { String reply(String question); }

public class Main {
  static ChatModel scripted(boolean show, String... answers) {
    var queue = new ArrayDeque<>(List.of(answers));
    return new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) {
        if (show) System.out.println("  prompt: " + r.messages().getLast().toString().replaceAll("(?s).*text = \\"(.*?)\\".*", "$1").replace("\\n", " / "));
        return ChatResponse.builder().aiMessage(AiMessage.from(queue.pop())).build();
      }
    };
  }
  public static void main(String[] args) {
    var e = AiServices.create(Extractor.class, scripted(true, "ANGRY", "false", "{\\"summary\\": \\"Lamp broken\\", \\"stars\\": 1, \\"products\\": [\\"lamp\\"]}", "very angry"));
    System.out.println(e.mood("My lamp is broken!!"));
    System.out.println(e.spam("My lamp is broken!!"));
    System.out.println(e.ticket("My lamp is broken!!"));
    try { e.mood("..."); }
    catch (RuntimeException x) { System.out.println(x.getClass().getSimpleName()); }

    OutputGuardrail noPromise = new OutputGuardrail() {
      @Override public OutputGuardrailResult validate(AiMessage m) {
        return m.text().contains("guarantee") ? reprompt("promise", "Do not guarantee anything.") : success();
      }
    };
    Writer w = AiServices.builder(Writer.class).chatModel(scripted(false, "We guarantee delivery tomorrow.", "Delivery usually takes two days.")).outputGuardrails(noPromise).build();
    System.out.println(w.reply("When?"));
  }
}`,
    out: `  prompt: Mood of the text: My lamp is broken!! / You must answer strictly with one of these enums: / ANGRY / NEUTRAL / HAPPY
ANGRY
  prompt: Is this spam? My lamp is broken!! / You must answer strictly in the following format: one of [true, false]
false
  prompt: Extract: My lamp is broken!! / You must answer strictly in the following JSON format: { / 
Ticket[summary=Lamp broken, stars=1, products=[lamp]]
  prompt: Mood of the text: ... / You must answer strictly with one of these enums: / ANGRY / NEUTRAL / HAPPY
OutputParsingException
Delivery usually takes two days.` },
    { title: 'JAVA', name: 'MiniAiService.java', note: 'What AiServices does: a dynamic proxy in plain Java.',
    src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;

@Retention(RetentionPolicy.RUNTIME) @interface Prompt { String value(); }
@Retention(RetentionPolicy.RUNTIME) @interface Var { String value(); }

enum Mood { ANGRY, HAPPY }
interface Reviews {
  @Prompt("Mood of: {text}") Mood mood(@Var("text") String text);
  @Prompt("Stars from 1 to 5 for: {text}") int stars(@Var("text") String text);
  @Prompt("Translate to {language}: {text}") String translate(@Var("language") String language, @Var("text") String text);
}

public class Main {
  static <T> T create(Class<T> type, UnaryOperator<String> model) {    // what AiServices does, in 20 lines
    InvocationHandler handler = (proxy, method, args) -> {
      if (method.getDeclaringClass() == Object.class) return method.invoke(model, args);
      String prompt = method.getAnnotation(Prompt.class).value();
      Parameter[] parameters = method.getParameters();
      for (int i = 0; i < parameters.length; i++) prompt = prompt.replace("{" + parameters[i].getAnnotation(Var.class).value() + "}", String.valueOf(args[i]));
      Class<?> result = method.getReturnType();
      if (result.isEnum()) prompt += " Answer with one of " + Arrays.toString(result.getEnumConstants());
      if (result == int.class) prompt += " Answer with a whole number only";
      System.out.println("  -> " + prompt);
      String answer = model.apply(prompt).strip();
      if (result == int.class) return Integer.parseInt(answer);
      if (result.isEnum()) return Arrays.stream(result.getEnumConstants()).filter(c -> c.toString().equalsIgnoreCase(answer)).findFirst()
          .orElseThrow(() -> new IllegalStateException("not a " + result.getSimpleName() + ": " + answer));
      return answer;
    };
    return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, handler));
  }

  public static void main(String[] args) {
    Reviews reviews = create(Reviews.class, p -> p.startsWith("Mood") ? (p.contains("lamp") ? "angry\\n" : "bored") : p.startsWith("Stars") ? "1" : "La lampe est cassée");
    System.out.println(reviews.mood("the lamp is broken"));
    System.out.println(reviews.stars("the lamp is broken") + 1);
    System.out.println(reviews.translate("French", "the lamp is broken"));
    try { reviews.mood("hm"); }
    catch (IllegalStateException e) { System.out.println(e.getMessage()); }
  }
}`,
    out: `  -> Mood of: the lamp is broken Answer with one of [ANGRY, HAPPY]
ANGRY
  -> Stars from 1 to 5 for: the lamp is broken Answer with a whole number only
2
  -> Translate to French: the lamp is broken
La lampe est cassée
  -> Mood of: hm Answer with one of [ANGRY, HAPPY]
not a Mood: bored` },
  ],
  quiz: [
    ['Who implements the interface of an AI service?', ['A code generator in the IDE', 'You, in a second class', 'A dynamic proxy at run time', 'The provider of the model'], 2, 'AiServices.builder(…).build() returns it.'],
    ['What does `chatMemory(…)` without `@MemoryId` mean in a singleton?', ['One conversation shared by all users', 'No memory', 'One memory per thread', 'An exception'], 0, 'Use chatMemoryProvider and @MemoryId.'],
    ['Where do you get the token usage from?', ['From the String', 'From @V', 'It is not available', 'From Result<T>'], 3, 'tokenUsage() is summed over all rounds.'],
  ],
  cheat: ['ChatModel below, AiServices above (interface + annotations).', '@SystemMessage, @UserMessage, {{x}} with @V("x"), {{it}}.', 'Return type = format: enum, boolean, record, List, Result<T>.', '@MemoryId + chatMemoryProvider; never one memory for all.', '@Tool, @P; identity through @ToolMemoryId.', 'Result: content, tokenUsage, toolExecutions, sources.', 'OutputGuardrail: success, failure, retry, reprompt.', 'Spring Boot → Spring AI; Quarkus and others → LangChain4j.'],
}),

'langchain4j-rag': lesson({
  min: 25,
  learn: ['Load documents with an EmbeddingStoreIngestor', 'Choose a splitter and judge its result', 'Search with maxResults, minScore and filter', 'Assemble a RetrievalAugmentor from its parts', 'Sort hits again with a scoring model', 'Read the sources from the Result'],
  met: ['Ingestion', 'Retrieval', 'Sources'],
  boxes: [['ing', 'Ingestor', 'folder', 'split, embed, store'], ['store', 'EmbeddingStore', 'db', 'vectors + segments'], ['aug', 'RetrievalAugmentor', 'filter', 'retrieve, rerank, inject'], ['svc', 'AI service', 'chat', 'Result with sources']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SEGMENTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The task', h: 'The travel policy again, this time with LangChain4j',
      p: ['Employees ask: “What may a hotel cost on a trip?” The answer is in a policy, and an older version of it is lying around as well. You know the principle from the lesson on RAG: split the documents, embed them, search, hand the passages to the model, name the sources. This lesson builds it with LangChain4j and spends its time on what decides between good and bad results.',
        'Three such places are in the first program: a filter excludes the policy from 2019, a scoring model sorts the hits again, and `Result` returns the sources. The embedding model and the scoring model are small stand-ins, so that you can follow every number. In a project a provider’s model takes their place; the rest of the code remains.'],
      c: ['key', 'The library assembles the parts. The quality comes from splitting, filtering and sorting.'], on: ['ing', 'store', 'aug', 'svc'], o: { mem: { c: ['travel.md 2026', 'holiday.md 2026', 'old.md 2019'], hl: [2] } }, note: 'What may a hotel cost on travel?', m: ['3 documents', '?', '?'], v: 'LangChain4j 1.25', hub: [['ai', 'rag-pipeline']] },
    { tag: 'CONCEPT', n: 'Ingestion', h: 'Document → segment → vector',
      p: ['A `Document` is text plus `Metadata`. Loaders fetch it from files, URLs or S3, parsers turn PDF, Office or HTML into text. The `EmbeddingStoreIngestor` then does everything in one call: it splits with a `DocumentSplitter`, calculates vectors with the `EmbeddingModel` and stores both in the `EmbeddingStore`. `Metadata` such as `file` and `year` is copied to every segment, and `index` is added.',
        'In the program three documents become four segments. For quick experiments there is the module `langchain4j-easy-rag`, which chooses all parts by itself. It is good for a first evening. For everything after that, name the parts explicitly, because the most important decisions, how to split and with what metadata, are exactly those that Easy RAG hides.'],
      c: ['tip', 'Print the segments before you store them. Bad ones are visible to the naked eye.'], on: ['ing', 'store'], f: [['ing', 'store', 'good', '4 segments']], o: { mem: { c: ['file', 'year', 'index'], hl: [2] } }, note: 'segments: 4', m: ['3 → 4', '—', '—'], hub: [['ai', 'ingestion']] },
    { tag: 'THEORY', n: 'Recursive splitting', h: 'Large boundaries first, small ones only if necessary',
      p: ['`DocumentSplitters.recursive(maxSize, overlap)` first tries paragraphs. If a paragraph is too large, it splits it by lines, then sentences, then words, and in the worst case characters. Neighbouring small pieces are combined as long as they fit. This yields pieces with natural borders that are not needlessly small. Size is measured in characters, or in tokens if you pass a `TokenCountEstimator`.',
        'The second program compares this in plain Java. Cutting every 40 characters breaks off in the middle of a word: “Unused days expire o” and “A hotel may cost 1”, with the amount torn apart. The recursive variant with 60 yields the two paragraphs. With 30 it becomes tight: “Unused days expire on 31” and “March.” are separated. The method cannot repair a limit that is too small.'],
      c: ['key', 'Split along the structure of the text, not by counting characters.'], on: ['ing'], o: { mem: { c: ['paragraph', 'line', 'sentence', 'word', 'character'], hl: [0] } }, note: '|Holiday is 30 days. Unused days expire on 31 March.|', m: ['2 whole paragraphs', '—', '—'], hub: [['ai', 'chunking']] },
    { tag: 'PROBLEM', n: 'Lost context', h: '“The limit is 120 euros.” For what?',
      p: ['A segment stands alone in the search and in the prompt. If the heading “Hotels in Germany” ends up in one piece and the sentence with the amount in another, the search finds the heading without an amount, or the amount without a country. The model then combines something from both, sometimes wrongly. Tables are the worst case: a row without its header is a series of numbers.',
        'What helps: put the heading into each segment, with a `TextSegmentTransformer` in the ingestor, for example “Travel policy › Hotels: …”. Turn a table row into a sentence. Search small and read large: embed single sentences, but pass on the surrounding paragraph (“small to big”). With `index` and `file` in the metadata you can fetch the neighbours of a hit.'],
      c: ['warn', 'Read ten random segments aloud. Whoever does not understand them alone cannot expect it of the model.'], on: ['ing', 'store'], bad: ['ing'], f: [['ing', 'store', 'bad', 'without a heading']], o: { mem: { c: ['“Hotels in Germany”', '✂', '“The limit is 120 euros.”'], hl: [1] } }, note: '.textSegmentTransformer(s -> TextSegment.from(title(s) + "\\n" + s.text(), s.metadata()))', m: ['torn apart', '—', 'guesses'], hub: [['ai', 'smarter-chunks']] },
    { tag: 'CONCEPT', n: 'Retriever', h: 'maxResults, minScore, filter',
      p: ['`EmbeddingStoreContentRetriever` implements the interface `ContentRetriever` with the vector search. `maxResults` limits the number, `minScore` the minimum value, and `filter(metadataKey("year").isGreaterThanOrEqualTo(2025))` excludes the old policy before sorting. In the program two of four segments remain: the hotel segment and the one with the other travel rules.',
        'All three also exist as functions of the question: `dynamicFilter(query -> …)`. The query carries metadata such as the memory id and the invocation parameters, so that is the place for the **rights** of the logged-in user. Other retrievers search the web, a SQL database or a full-text index. You can write your own in one method: `List<Content> retrieve(Query query)`.'],
      c: ['key', 'dynamicFilter with the user from the login; never a filter from the text of the question.'], on: ['store', 'aug'], f: [['store', 'aug', 'good', 'year ≥ 2025']], o: { mem: { c: ['hotel 120 ✓', 'travel rules ✓', 'holiday ✗ score', 'old 80 ✗ filter'], hl: [0, 1] } }, note: 'found by the vector search: 2', m: ['—', '2 of 4', '—'], hub: [['ai', 'metadata-filtering']],
      table: [['Setting', 'Question it answers'], ['maxResults', 'how many at most?'], ['minScore', 'how similar at least?'], ['filter', 'which ones at all?'], ['dynamicFilter', 'which ones for this user?']] },
    { tag: 'CONCEPT', n: 'Augmentor', h: 'Five interchangeable parts',
      p: ['`DefaultRetrievalAugmentor` describes the way from the question to the finished prompt. A `QueryTransformer` rewrites the question, for example completing it from the history. A `QueryRouter` decides which retrievers are asked. The `ContentRetriever`s search, in parallel if there are several. The `ContentAggregator` merges and sorts, and the `ContentInjector` writes the result into the message.',
        'The simple case needs only `.contentRetriever(retriever)` on the AI service. You use the augmentor as soon as you replace a part. The program shows what the injector makes of it: the question, then “Answer using the following information:” and the passage. Unlike Spring AI, this does **not** forbid the model to answer from general knowledge. So write that into the system message or use your own template for the injector.'],
      c: ['warn', 'By default the model may add knowledge of its own. Say explicitly what applies when nothing is found.'], on: ['aug', 'store', 'svc'], f: [['store', 'aug', 'good', 'contents'], ['aug', 'svc', 'good', 'prompt']], o: { mem: { c: ['transform', 'route', 'retrieve', 'aggregate', 'inject'], hl: [2] } }, note: 'Answer using the following information:', m: ['—', '5 parts', '1 prompt'], hub: [['ai', 'query-transformation']] },
    { tag: 'SOLUTION', n: 'Reranking', h: 'A second look at the candidates',
      p: ['A `ScoringModel` gets the question and each segment together and returns a value per pair. `ReRankingContentAggregator` sorts by it, cuts below `minScore` and limits with `maxResults`. In the program the vector search finds two travel segments; after reranking only the one with the hotel remains, because it shares more of the words that matter.',
        'Real scoring models come from providers such as Cohere, Jina or Voyage, or run locally as an ONNX model in the same JVM. They cost 50 to 300 milliseconds for 30 candidates. The gain is usually larger than from a more expensive embedding model, and the prompt gets shorter. Set the first search wide, `maxResults(30)` with a low `minScore`, and let the reranker be strict.'],
      c: ['key', 'Wide search, strict sorting. This order makes recall and precision good.'], on: ['aug'], f: [['store', 'aug', 'good', '2 candidates']], o: { mem: { c: ['hotel segment: 1.0', 'other travel rules: 0.33 ✗'], hl: [0] } }, note: 'ReRankingContentAggregator.builder().scoringModel(reranker).minScore(0.5).maxResults(2)', m: ['—', '2 → 1', 'shorter prompt'], hub: [['ai', 'reranking']] },
    { tag: 'CONCEPT', n: 'Several sources', h: 'Router and rank fusion',
      p: ['Often there is more than one place to look: the handbook, the ticket system, the web. `DefaultQueryRouter` always asks all retrievers. `LanguageModelQueryRouter` lets a model choose, based on a description per source, which saves searches but costs a call. A router of your own with simple rules is often sufficient: if the question contains an order number, ask the ticket system.',
        'The results of several retrievers are merged by `DefaultContentAggregator` with reciprocal rank fusion, the method you know from the previous module. This is also how **hybrid search** arises: one retriever for vectors, one for full text, both in the same augmentor. Several stores, such as Elasticsearch or pgvector, also offer it themselves in a single query, which is faster.'],
      c: ['tip', 'Vector retriever + full-text retriever in one augmentor = hybrid search.'], on: ['aug', 'store'], o: { mem: { c: ['handbook', 'tickets', 'full text', '→ fused'], hl: [3] } }, note: 'new DefaultQueryRouter(vectorRetriever, fullTextRetriever)', m: ['—', '2 retrievers', '—'], hub: [['ai', 'hybrid-search']] },
    { tag: 'CONCEPT', n: 'Sources', h: 'Result.sources() is the proof',
      p: ['With `Result<String>` as the return type you get not only “120 euros.” but also `sources()`: exactly the contents that were in the prompt, with all metadata. The program prints `travel.md segment 1`. From this you build the links under the answer. They come from your data and not from the model, so they cannot be invented.',
        'Note the limit of this statement: `sources()` shows what was **available**, not what the model **used**. If five passages were in the prompt, four may be irrelevant to the answer. If you need the exact assignment, add the name of the file to the prompt with `metadataKeysToInclude` in the injector and request references in the answer, which you then check against `sources()`.'],
      c: ['key', 'Available is not the same as used. Check references against sources().'], on: ['aug', 'svc'], f: [['aug', 'svc', 'good', 'sources']], o: { mem: { c: ['120 euros.', 'travel.md, segment 1'], hl: [1] } }, note: 'source: travel.md segment 1', m: ['—', '1 passage', '1 source'], hub: [['ai', 'grounded-answers']] },
    { tag: 'CASE', n: 'Loading twice', h: 'After the third deployment every hit is there three times',
      p: ['A service loads its documents at the start with the ingestor. After the third deployment all five hits are the same passage. The ingestor assigns a **new random id** to each segment and never deletes anything, so each start adds everything again. With the in-memory store nobody had noticed it, because it was empty after every restart; with pgvector it appeared.',
        'The solution consists of two parts. Loading does not belong into the start of the application but into a job of its own. And before adding, the old segments of the source are removed: `store.removeAll(metadataKey("file").isEqualTo("travel.md"))`. Whoever loads often stores a hash of the document in the metadata and skips what has not changed. The coding task of this lesson builds a small version of it.'],
      c: ['warn', 'ingest() is an addition, not an update.'], on: ['ing', 'store'], bad: ['store'], f: [['ing', 'store', 'bad', '3 × the same']], o: { mem: { c: ['travel#1', 'travel#1', 'travel#1'], hl: [1, 2] } }, note: 'store.removeAll(metadataKey("file").isEqualTo("travel.md"));', m: ['at each start', '5 equal hits', '—'], hub: [['ai', 'vector-db-ops']] },
    { tag: 'TRADE-OFF', n: 'Which screw?', h: 'Turn the right one, one at a time',
      p: ['There are many adjustments: size, overlap, embedding model, `maxResults`, `minScore`, rewriting, reranking, hybrid. If you turn three at once and it gets better, you do not know why. Therefore the order: first check the extracted text and the segments, then the metadata and filters, then the size, then hybrid search or reranking, and only at the end other models.',
        'For each step the list with 50 questions and their right segments runs, and you write down recall@5 and time. That takes an hour to set up and a minute for each run, because only the search and no chat model is involved. Many teams work for weeks on the wording of the prompt while the right passage is missing in a third of the cases. The list would have shown it on the first day.'],
      c: ['tip', 'One change, one run, one number. Then the next one.'], on: ['ing', 'store', 'aug'], o: { mem: { c: ['1 text', '2 metadata', '3 size', '4 hybrid / rerank', '5 models'], hl: [0] } }, note: 'recall@5: 0.68 → 0.79 (headings) → 0.91 (reranking)', m: ['1st', '2nd', 'measured'], hub: [['ai', 'retrieval-metrics']],
      table: [['Symptom', 'First screw'], ['garbled segments', 'parser, splitter'], ['wrong year or tenant', 'metadata + filter'], ['codes not found', 'full text (hybrid)'], ['right one at rank 8', 'reranker'], ['hits good, answer bad', 'prompt, chat model']] },
    { tag: 'BRIDGE', n: 'Compared', h: 'Spring AI and LangChain4j side by side',
      p: ['Both have the same building blocks under other names, and whoever knows one can read the other. The differences lie in the defaults: with empty hits Spring AI makes the model refuse, LangChain4j sends the question on without passages. In Spring AI the documents found are in the context of the response, here in `Result`. The unit of the splitter is tokens there and characters here, unless you pass an estimator.',
        'Such defaults explain why “the same” pipeline behaves differently in two projects. When you take over a system, look first at four things: what happens when nothing is found, in which unit is it split, which threshold applies, and where the filter for rights is. The answers are rarely in the documentation of the project, but always in the finished prompt.'],
      c: ['key', 'Names differ, concepts do not. Check the defaults.'], on: ['ing', 'store', 'aug', 'svc'], o: { mem: { c: ['nothing found?', 'unit?', 'threshold?', 'rights?'], hl: [0] } }, note: 'log.debug(prompt)   // the truth is in the finished prompt', m: ['the same', 'the same', 'other defaults'],
      table: [['Spring AI', 'LangChain4j'], ['Document', 'Document, TextSegment'], ['VectorStore', 'EmbeddingStore'], ['TokenTextSplitter', 'DocumentSplitters.recursive'], ['RetrievalAugmentationAdvisor', 'DefaultRetrievalAugmentor'], ['DocumentPostProcessor', 'ReRankingContentAggregator'], ['context DOCUMENT_CONTEXT', 'Result.sources()']] },
    { tag: 'INTERVIEW', n: 'In an interview', h: '“Your RAG finds the right document only in 60 percent of cases. What do you do?”',
      p: ['Do not begin with a larger model. “I look at the 40 percent and sort them by cause. Text extracted badly or torn apart: parser and splitter. Wrong version or tenant: metadata. Exact terms: full-text search in addition. Right passage found but too far down: reranking. Question incomprehensible without the history: rewriting.” For each cause there is a separate measure.',
        '“After each change the same list runs, and I note recall@5.” With this answer you show method, not knowledge of products. If asked about LangChain4j, name the parts of the augmentor and where each measure belongs: splitter in the ingestor, filter in the retriever, reranker in the aggregator, rewriting in the transformer.'],
      c: ['tip', 'Sort the errors by cause first; the measures then follow by themselves.'], on: ['ing', 'store', 'aug'], o: { mem: { c: ['extraction 15', 'version 8', 'codes 10', 'rank 7'], hl: [0] } }, note: '“I sort the 40 failures by cause.”', m: ['splitter', 'filter', 'reranker'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['In the first program remove the filter and see which passage the reranker prefers. Then set the size of the splitter to 200 and count the segments: is the hotel rule still found? In the second program add “! ” and “? ” as separators and test a text with abbreviations such as “e.g. ”.',
        'You now have tools, memory and knowledge in two libraries. In the next lesson they come together: a program that chooses its own steps, an agent, and the question of when that is a good idea at all.'],
      c: ['key', 'Readable segments, exact filters, strict sorting, sources from the Result.'], on: ['ing', 'store', 'aug', 'svc'], o: { mem: { c: ['split', 'filter', 'rerank', 'prove'], hl: [2] } }, note: 'next: agents in Java', m: ['clean', 'measured', 'supported'],
      table: [['Part', 'Class'], ['Split', 'DocumentSplitters.recursive'], ['Load', 'EmbeddingStoreIngestor'], ['Search', 'EmbeddingStoreContentRetriever'], ['Rights', 'dynamicFilter'], ['Sort again', 'ReRankingContentAggregator'], ['Sources', 'Result.sources()']] },
  ],
  code: { title: 'JAVA', name: 'Lc4jRag.java', note: 'Ingest, filter, rerank, answer with source. The embedding and the scoring model are simple stand-ins.', lib: 'LangChain4j 1.25',
    src: `import java.util.*;
import dev.langchain4j.data.document.*;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.message.*;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.output.Response;
import dev.langchain4j.model.scoring.ScoringModel;
import dev.langchain4j.rag.DefaultRetrievalAugmentor;
import dev.langchain4j.rag.content.aggregator.ReRankingContentAggregator;
import dev.langchain4j.rag.content.retriever.EmbeddingStoreContentRetriever;
import dev.langchain4j.service.*;
import dev.langchain4j.store.embedding.EmbeddingStoreIngestor;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import static dev.langchain4j.store.embedding.filter.MetadataFilterBuilder.metadataKey;

interface Handbook { Result<String> ask(String question); }

class WordEmbedding implements EmbeddingModel {                       // counts topic words, as a stand-in
  static final List<String> TOPICS = List.of("holiday", "travel", "hotel");
  public Response<List<Embedding>> embedAll(List<TextSegment> segments) {
    return Response.from(segments.stream().map(s -> {
      float[] v = {0.1f, 0.1f, 0.1f};
      for (int i = 0; i < 3; i++) v[i] += s.text().toLowerCase().split(TOPICS.get(i), -1).length - 1;
      return Embedding.from(v);
    }).toList());
  }
}

public class Main {
  public static void main(String[] args) {
    var store = new InMemoryEmbeddingStore<TextSegment>();
    var model = new WordEmbedding();
    var ingestor = EmbeddingStoreIngestor.builder().documentSplitter(DocumentSplitters.recursive(60, 0)).embeddingModel(model).embeddingStore(store).build();
    ingestor.ingest(
        Document.from("Travel must be approved.\\n\\nTravel by train is second class.\\n\\nTravel: a hotel may cost 120 euros.", Metadata.from("file", "travel.md").put("year", 2026)),
        Document.from("Holiday: 30 days a year.", Metadata.from("file", "holiday.md").put("year", 2026)),
        Document.from("Travel: a hotel may cost 80 euros.", Metadata.from("file", "old.md").put("year", 2019)));
    System.out.println("segments: " + store.size());

    var retriever = EmbeddingStoreContentRetriever.builder().embeddingStore(store).embeddingModel(model)
        .maxResults(10).minScore(0.8).filter(metadataKey("year").isGreaterThanOrEqualTo(2025)).build();
    ScoringModel reranker = (segments, query) -> Response.from(segments.stream().map(s -> {
      long shared = Arrays.stream(query.toLowerCase().split("\\\\W+")).filter(w -> w.length() > 3 && s.text().toLowerCase().contains(w)).count();
      return shared / 3.0;
    }).toList());

    ChatModel chat = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) {
        System.out.println(((dev.langchain4j.data.message.UserMessage) r.messages().getLast()).singleText().indent(2).stripTrailing());
        return ChatResponse.builder().aiMessage(AiMessage.from("120 euros.")).build();
      }
    };
    String question = "What may a hotel cost on travel?";
    System.out.println("found by the vector search: " + retriever.retrieve(dev.langchain4j.rag.query.Query.from(question)).size());
    var augmentor = DefaultRetrievalAugmentor.builder().contentRetriever(retriever)
        .contentAggregator(ReRankingContentAggregator.builder().scoringModel(reranker).minScore(0.5).maxResults(2).build()).build();
    Result<String> answer = AiServices.builder(Handbook.class).chatModel(chat).retrievalAugmentor(augmentor).build().ask(question);
    System.out.println(answer.content());
    answer.sources().forEach(c -> System.out.println("source: " + c.textSegment().metadata().getString("file") + " segment " + c.textSegment().metadata().getString("index")));
  }
}`,
    out: `segments: 4
found by the vector search: 2
  What may a hotel cost on travel?
  
  Answer using the following information:
  Travel: a hotel may cost 120 euros.
120 euros.
source: travel.md segment 1` },
  codes: [
    { title: 'JAVA', name: 'Splitter.java', note: 'Cutting by characters and recursively, side by side.',
    src: `import java.util.*;

public class Main {
  record Chunk(int index, String heading, String text) { }

  static List<String> split(String text, int max, String... separators) {   // recursive: large units first
    if (text.length() <= max) return List.of(text);
    if (separators.length == 0) {
      var hard = new ArrayList<String>();
      for (int i = 0; i < text.length(); i += max) hard.add(text.substring(i, Math.min(text.length(), i + max)));
      return hard;
    }
    var result = new ArrayList<String>();
    var current = new StringBuilder();
    String sep = separators[0];
    for (String part : text.split(java.util.regex.Pattern.quote(sep))) {
      if (current.length() + sep.length() + part.length() <= max) {
        if (!current.isEmpty()) current.append(sep);
        current.append(part);
        continue;
      }
      if (!current.isEmpty()) { result.add(current.toString()); current.setLength(0); }
      if (part.length() <= max) current.append(part);
      else result.addAll(split(part, max, Arrays.copyOfRange(separators, 1, separators.length)));
    }
    if (!current.isEmpty()) result.add(current.toString());
    return result;
  }

  static List<String> fixed(String text, int size, int overlap) {
    var result = new ArrayList<String>();
    for (int start = 0; ; start += size - overlap) {
      result.add(text.substring(start, Math.min(text.length(), start + size)));
      if (start + size >= text.length()) return result;
    }
  }

  public static void main(String[] args) {
    String text = "Holiday is 30 days. Unused days expire on 31 March.\\n\\nA hotel may cost 120 euros. Breakfast is included.";
    System.out.println("fixed 40, overlap 10:");
    fixed(text.replace("\\n\\n", " "), 40, 10).forEach(c -> System.out.println("  |" + c + "|"));
    System.out.println("recursive, 60:");
    split(text, 60, "\\n\\n", ". ", " ").forEach(c -> System.out.println("  |" + c + "|"));
    System.out.println("recursive, 30:");
    split(text, 30, "\\n\\n", ". ", " ").forEach(c -> System.out.println("  |" + c + "|"));
  }
}`,
    out: `fixed 40, overlap 10:
  |Holiday is 30 days. Unused days expire o|
  |s expire on 31 March. A hotel may cost 1|
  |may cost 120 euros. Breakfast is include|
  |is included.|
recursive, 60:
  |Holiday is 30 days. Unused days expire on 31 March.|
  |A hotel may cost 120 euros. Breakfast is included.|
recursive, 30:
  |Holiday is 30 days|
  |Unused days expire on 31|
  |March.|
  |A hotel may cost 120 euros|
  |Breakfast is included.|` },
  ],
  quiz: [
    ['What does the ingestor do if you load the same document twice?', ['It replaces the old segments', 'It stores everything twice', 'It throws an exception', 'It ignores the second one'], 1, 'New random ids each time. Remove the old segments first.'],
    ['Where does a reranker fit in LangChain4j?', ['Into the ContentAggregator', 'Into the DocumentSplitter', 'Into the ChatMemory', 'Into the EmbeddingModel'], 0, 'ReRankingContentAggregator with a ScoringModel.'],
    ['What does the recursive splitter try first?', ['Characters', 'Words', 'Paragraphs', 'Random places'], 2, 'Only if a unit is too large does it go one level down.'],
  ],
  cheat: ['Ingestor: splitter + embedding model + store; ingest() adds only.', 'recursive(max, overlap): paragraph → line → sentence → word → character.', 'Heading into every segment; metadata is copied.', 'Retriever: maxResults, minScore, filter/dynamicFilter (rights).', 'Augmentor: transformer, router, retriever, aggregator, injector.', 'Search 30, rerank to 5 with a ScoringModel.', 'Result.sources() = what was available, not what was used.', 'Nothing found: say in the system text what applies.'],
}),

'java-agents': lesson({
  min: 28,
  learn: ['Distinguish workflows from agents', 'Build sequence, loop, parallel and router in Java', 'Limit an agent with budgets and a planner check', 'Pause for a person and continue after a restart', 'Judge when several agents are worthwhile', 'Test and observe agents'],
  met: ['Control', 'Steps', 'Budget'],
  boxes: [['plan', 'Planner', 'brain', 'code or model decides'], ['agent', 'Agents', 'llm', 'model + tools + task'], ['state', 'State', 'db', 'everything known so far'], ['human', 'Person', 'user', 'approves, corrects']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RUN', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The task', h: '“Book me the cheapest trip to Pune”',
      p: ['One model call is not enough for this. Someone has to look up dates, compare offers, check the policy, ask for approval, book, and write a confirmation. The order depends on what is found. In classic code you write this as a process with branches. With a language model there is a second possibility: the model decides after each step what comes next.',
        'An **agent** is exactly that: a model in a loop with tools, a goal and a way to stop. You already built the loop in the lesson on tools. New here are the questions around it: who decides on the next step, where is the intermediate state, what happens in a crash after step three, and how do you prevent forty steps for a question that needs four?'],
      c: ['key', 'Agent = model + tools + loop + goal. The difficulty lies in the control.'], on: ['plan', 'agent'], f: [['plan', 'agent', 'good', 'next step']], o: { mem: { c: ['search', 'compare', 'approve?', 'book', 'confirm'], hl: [2] } }, note: 'while (!done) { step = decide(state); state = execute(step); }', m: ['?', '4 or 40', '?'], v: 'LangChain4j 1.25', hub: [['ai', 'agent-loop']] },
    { tag: 'THEORY', n: 'Workflow or agent', h: 'Who holds the steering wheel?',
      p: ['In a **workflow** your code determines the steps, and the model fills in individual ones: classify, extract, formulate. The path is visible in the program, testable, and costs the same every time. In an **agent** the model determines the path. That is flexible with tasks whose steps you do not know in advance, but duration and cost vary, and mistakes add up.',
        'A small calculation: if each step succeeds in 95 percent of cases, ten steps in a row succeed in only 60. That is why most successful “agents” in companies are workflows with one or two free places. Take the simplest solution that suffices: one call, then a chain, then a chain with a loop, and only then an agent that is free to choose.'],
      c: ['key', 'If you can draw the flowchart, write it as code.'], on: ['plan', 'agent'], o: { mem: { c: ['1 step: 95 %', '5 steps: 77 %', '10 steps: 60 %'], hl: [2] } }, note: 'Math.pow(0.95, 10) = 0.599', m: ['code or model', '—', 'fixed or open'], hub: [['ai', 'planning-patterns']],
      table: [['', 'Workflow', 'Agent'], ['Path', 'in the code', 'chosen by the model'], ['Cost', 'predictable', 'varies'], ['Test', 'per branch', 'evaluation of whole runs'], ['Suits', 'known processes', 'open search, research, repair']] },
    { tag: 'CONCEPT', n: 'Patterns', h: 'Sequence, parallel, router, loop',
      p: ['Four patterns cover most cases. **Sequence**: the output of one step is the input of the next. **Parallel**: independent steps at the same time, for example three reviewers of a contract; the results are combined. **Router**: a small model or a rule chooses the specialised path. **Loop**: generate and evaluate until it is good enough or the limit is reached.',
        'In plain Java these are a few lines: method calls, a `StructuredTaskScope` or an `ExecutorService`, a `switch`, a `for`. The module `langchain4j-agentic` offers them as builders: `sequenceBuilder`, `parallelBuilder`, `conditionalBuilder`, `loopBuilder`. The advantage is a common state and uniform observation, not a new ability. Start with plain Java; you understand it even at three in the morning.'],
      c: ['tip', 'Run independent steps in parallel: three calls of four seconds then take four, not twelve.'], on: ['plan', 'agent', 'state'], f: [['agent', 'state', 'good', 'result'], ['state', 'agent', 'good', 'input']], o: { mem: { c: ['A → B → C', 'A ‖ B ‖ C', 'if → A | B', 'A ↻ B'], hl: [3] } }, note: 'AgenticServices.loopBuilder().subAgents(critic, editor).maxIterations(5)', m: ['4 patterns', '—', 'fixed limit'], hub: [['ai', 'lg-workflows']] },
    { tag: 'CONCEPT', n: 'State', h: 'What the steps know about each other',
      p: ['The first program connects three agents: the author writes, the critic scores, the editor improves. They do not call one another. Each reads from the common state and writes its result under a name: `outputKey("text")`. In LangChain4j this state is called `AgenticScope`; in your own code it is a map or, better, a record with named fields.',
        'The output shows the run. The text “A lamp.” receives 0.4, is improved to “A lamp. It glows.” and receives 0.9, which fulfils the exit condition 0.8. Without it, `maxIterations(5)` would end the loop. Both belong together: a condition for success and a limit for failure. And ask what the user gets if the limit is reached without success: the best version, or an honest message.'],
      c: ['key', 'Every loop needs a success condition and a limit.'], on: ['agent', 'state'], f: [['agent', 'state', 'good', 'text, score']], o: { mem: { c: ['text = “A lamp.”', 'score = 0.4', 'text = “… It glows.”', 'score = 0.9'], hl: [3] } }, note: '.exitCondition(scope -> scope.readState("score", 0.0) >= 0.8)', m: ['fixed', '2 rounds', '≤ 5'], hub: [['ai', 'reflection']] },
    { tag: 'CONCEPT', n: 'Supervisor', h: 'The model chooses the next agent',
      p: ['If the order is open, a planner decides. The third program contains the core of it in 15 lines: `supervise` asks the planner for the next name, executes this agent, stores the result and starts again. The planner here is a Java function; with a model it would be a prompt with the list of agents, their descriptions and the state so far.',
        'The answer of the planner is **untrusted input**, as with every model. If it names `bookFlight`, which does not exist, the run ends with a clear error rather than a `NullPointerException`. In LangChain4j this is the `supervisorBuilder`. It is convincing in demonstrations and expensive in operation: every decision is a model call of its own in which no work is done.'],
      c: ['warn', 'Check the planner’s choice against the list of permitted agents.'], on: ['plan', 'agent', 'state'], f: [['state', 'plan', 'good', 'known so far'], ['plan', 'agent', 'good', 'research']], o: { mem: { c: ['research ✓', 'answer ✓', 'bookFlight ✗'], hl: [2] } }, note: 'failed: unknown agent bookFlight', m: ['a model', 'open', '+1 call each'], hub: [['ai', 'multi-agent']] },
    { tag: 'PROBLEM', n: 'Going in circles', h: 'Research, research, research …',
      p: ['A planner that always says “research” never stops. In the program the budget catches it, once after 5 steps and once with the token limit. In reality it looks less obvious: the agent searches with slightly different words, finds the same thing, is not satisfied and searches again. Every step is technically successful, no error appears in the log, and the invoice grows.',
        'So several limits apply at the same time: steps, tokens, time and money. In addition you can recognise repetition: the same tool with the same arguments for the third time is a reason to stop. When stopping, do not throw away what has been achieved, but return the state so far. And record **why** a run ended; the share of runs that hit a limit is one of the most important metrics.'],
      c: ['key', 'Four limits: steps, tokens, seconds, money. And an exit that saves partial results.'], on: ['plan', 'agent'], bad: ['plan'], f: [['plan', 'agent', 'bad', 'research ×5']], o: { mem: { c: ['research', 'research', 'research', 'research', 'research', '■'], hl: [5] } }, note: 'stopped: 5 steps   |   stopped: token budget', m: ['repeats', '5', 'used up'], hub: [['ai', 'agent-loop']] },
    { tag: 'SOLUTION', n: 'A person decides', h: 'Pause, store, continue',
      p: ['Before the booking a person should approve. In the third program the first run ends with “waiting for a person: may I book for 480 euros?”. The `Run` object contains everything that is known. Later `approved=yes` is entered, the same method is called again, and it goes on **where it had stopped**: the research is not repeated, in total there are 2 steps and 1,300 tokens.',
        'The second program shows the same thing with a tool in LangChain4j: `@Tool(requiresApproval = true)`. The call returns with `content null` and a `toolApprovalRequest`, which can be stored as JSON. Hours later, perhaps on another instance, `resume` continues with approval or rejection. No thread may wait for a person; a waiting thread does not survive the next deployment.'],
      c: ['key', 'Waiting is a state in the database, not a blocked thread.'], on: ['plan', 'human', 'state'], f: [['plan', 'human', 'good', '480 euros?'], ['human', 'state', 'good', 'approved=yes']], o: { mem: { c: ['research ✓', '⏸ approved?', 'answer ✓'], hl: [1] } }, note: 'String stored = r.toolApprovalRequest().toJson();', m: ['pauses', '2 in total', '1,300 tokens'], v: 'LangChain4j 1.25', hub: [['ai', 'lg-hitl']] },
    { tag: 'THEORY', n: 'Crash', h: 'The server restarts after step three',
      p: ['An agent run lasts minutes, sometimes days. During that time there are deployments, timeouts, crashes. If the state lies only in memory, everything starts from the beginning, including the paid calls, and, worse, **including the actions**: the flight is booked a second time. So the state is stored after each step, and a restart continues with the next one.',
        'Between “booked” and “stored that it was booked” there remains a gap. It is closed by an idempotency key, for example run id plus step number, which the booking service recognises. You know all this from sagas and job processing. For long processes, use proven tools: a job table, a workflow engine such as Temporal or a state machine. An agent is a distributed process with a very moody participant.'],
      c: ['warn', 'Repeating a step must not repeat its effect.'], on: ['state', 'agent'], bad: ['agent'], f: [['agent', 'state', 'good', 'after each step']], o: { mem: { c: ['1 ✓', '2 ✓', '3 ✓ booked', '💥', '4 …'], hl: [3] } }, note: 'Idempotency-Key: run-4711-step-3', m: ['continues', '4 of 6', 'not twice'] },
    { tag: 'TRADE-OFF', n: 'Several agents?', h: 'A team costs coordination',
      p: ['Splitting a task between a researcher, an author and a critic sounds sensible because it resembles a team of people. Real advantages are: smaller contexts with fewer tools per agent, parallel work on independent parts, and a critic that does not know the author’s reasoning. The costs: each handover loses information, the same text is read several times, and mistakes are harder to trace.',
        'Measurements by providers mention several times the tokens of a single chat for multi-agent systems, sometimes over ten times. That pays off for broad research, hardly for a support chat. Begin with one agent and good tools. Split when its context overflows or when parts are truly independent. Agents of other teams are connected through a protocol such as A2A, or simply as a tool.'],
      c: ['tip', 'First one agent with better tools. A second one only with a measured reason.'], on: ['agent', 'state'], o: { mem: { c: ['1 agent: ×1', '4 agents: several times the tokens'], hl: [1] } }, note: 'author → critic → editor: each reads the whole text again', m: ['—', 'more handovers', 'multiplied'], hub: [['ai', 'multi-agent']],
      table: [['Reason to split', 'Good?'], ['context is overflowing', 'yes'], ['independent parts, in parallel', 'yes'], ['critic without bias', 'often'], ['other rights or models', 'yes'], ['“like a real team”', 'no']] },
    { tag: 'PROBLEM', n: 'Mistakes pass on', h: 'A wrong number in step two',
      p: ['The research agent reads 480 euros instead of 840. The comparison agent calculates correctly with the wrong number, the author formulates it convincingly, the critic praises the style. Everybody did their work, the result is wrong. In a chain nobody checks what came from in front, and a fluent text looks more trustworthy than a table.',
        'So put checks **between** the steps, best in Java: is the amount in the offer with this id? Does the sum fit? Is the date in the future? Pass on structures with references instead of free text, that is `Offer(id, cents, source)`. Only what your code cannot check goes to a model as critic. And a check directly before the irreversible step reads the facts freshly from the source system.'],
      c: ['key', 'Between two model steps belongs a check in code.'], on: ['agent', 'state'], bad: ['state'], f: [['agent', 'state', 'bad', '480 instead of 840']], o: { mem: { c: ['read 480 ✗', 'compared', 'formulated', 'praised'], hl: [0] } }, note: 'if (offers.byId(o.id()).cents() != o.cents()) throw new StaleOffer(o);', m: ['—', '3 correct, 1 wrong', '—'], hub: [['ai', 'agent-evals']] },
    { tag: 'CASE', n: 'Ticket triage', h: 'From a free agent to a workflow',
      p: ['A team builds a support agent with 14 tools and the instruction “solve the ticket”. In the demo it is impressive. In the test with 200 real tickets it solves 61 percent, needs between 3 and 38 steps, costs 40 cents on average, and in four cases it writes to the wrong customer. Nobody can explain why, since each run is different.',
        'The second version is a workflow. A small model classifies into six kinds. Five of them have a fixed path of two to four steps in Java. Only the sixth, “unclear technical problem”, goes to an agent with four reading tools and at most eight steps, whose result is a **suggestion** for a person. The result: 78 percent solved, 6 cents, and no wrong recipient, because the recipient comes from the ticket.'],
      c: ['key', 'Fixed paths for the known, an agent for the rest, a person for the effect.'], on: ['plan', 'agent', 'human'], f: [['plan', 'agent', 'good', 'only the unclear ones'], ['agent', 'human', 'good', 'suggestion']], o: { mem: { c: ['free: 61 %, 40 ct', 'workflow: 78 %, 6 ct'], hl: [1] } }, note: 'switch (kind) { case INVOICE -> …; case UNCLEAR -> agent.suggest(ticket); }', m: ['router', '2–4, rarely 8', '6 cents'], hub: [['ai', 'cost-routing']] },
    { tag: 'BRIDGE', n: 'Test and operate', h: 'Evaluate the way as well as the goal',
      p: ['The control is ordinary Java and gets ordinary tests with fake agents: does the loop stop at the limit, is the approval obtained before the booking, does a run continue after a restart without repeating a step? In this lesson all three programs are such tests. You then evaluate complete runs with the real model: goal reached, number of steps, cost, forbidden actions.',
        'In operation each run has an id, under which every step with input, result, tokens and duration is stored. That is the trace, the audit trail and the basis for continuing at the same time. Offer a stop button that works between two steps, and a switch that turns off all agents. Start with reading rights, and let the agent propose for weeks before it may act.'],
      c: ['tip', 'First propose, then act with approval, then act alone within limits.'], on: ['plan', 'agent', 'state', 'human'], o: { mem: { c: ['proposes', 'acts with approval', 'acts within limits'], hl: [0] } }, note: 'run-4711 step 3 answer 400 tokens 2.1 s', m: ['fake in tests', 'recorded', 'alarm'], hub: [['ai', 'observability']] },
    { tag: 'INTERVIEW', n: 'In an interview', h: '“When do you use an agent, and when not?”',
      p: ['“If I can draw the steps, I write a workflow; the model only fills in single ones. I use an agent when the path depends on what is found, such as research or searching for errors, and when a wrong step is cheap or reversible.” Support this with the calculation: ten steps with 95 percent each yield 60 percent. Then name the limits: steps, tokens, time, approval before effects.',
        'If asked about Java in particular, it is an advantage and not a disadvantage: “State as a record, persistence with the database, parallel steps with virtual threads, idempotency as in every distributed system. The model call is the smallest part.” And whoever is asked about multi-agent systems should be able to say when **one** is enough. That shows more experience than an impressive drawing with seven boxes.'],
      c: ['tip', 'The sentence “I would start with a workflow” is almost always right.'], on: ['plan', 'agent', 'state', 'human'], o: { mem: { c: ['workflow first', 'limits', 'state', 'approval'], hl: [0] } }, note: '“If I can draw it, I write it as code.”', m: ['code first', '0.95¹⁰ = 0.6', 'limited'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['In the third program, build in a detection for repetition: the same agent twice in a row with an unchanged state ends the run. In the first, set the exit condition to 0.95 and decide what should happen after five rounds. In the second, change the amount in the stored JSON and consider how you would notice that (a signature).',
        'One use of agents concerns you every day: assistants that write code. The last lesson of the module is about how to use them so that you become faster **and** remain responsible for the result.'],
      c: ['key', 'Workflow first, limits always, state stored, a person before the effect.'], on: ['plan', 'agent', 'state', 'human'], o: { mem: { c: ['simple', 'limited', 'resumable', 'approved'], hl: [2] } }, note: 'next: AI-assisted development', m: ['clear', 'few', 'limited'],
      table: [['Question', 'Answer'], ['Steps known?', 'workflow'], ['Path open?', 'agent with a budget'], ['Irreversible?', 'approval + idempotency key'], ['Lasts long?', 'store the state after each step'], ['Several agents?', 'only for context, parallelism or rights'], ['Wrong intermediate results?', 'check in code between the steps']] },
  ],
  code: { title: 'JAVA', name: 'WorkflowAgents.java', note: 'Sequence, loop with evaluation, and a person at the end, with langchain4j-agentic.', lib: 'LangChain4j 1.25',
    src: `import java.util.*;
import dev.langchain4j.agentic.*;
import dev.langchain4j.agentic.workflow.HumanInTheLoop;
import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.*;

public class Main {
  public interface Author { @Agent("writes a product text") @UserMessage("Write about {{topic}}") String write(@V("topic") String topic); }
  public interface Critic { @Agent("scores a text from 0 to 1") @UserMessage("Score this text: {{text}}") double score(@V("text") String text); }
  public interface Editor { @Agent("improves a text") @UserMessage("Improve: {{text}}") String improve(@V("text") String text); }          // public: the framework calls them by reflection

  public static void main(String[] args) {
    ChatModel model = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) {
        String p = ((dev.langchain4j.data.message.UserMessage) r.messages().getLast()).singleText().lines().findFirst().get();
        String a = p.startsWith("Write") ? "A lamp." : p.startsWith("Improve") ? p.substring(9) + " It glows." : p.contains("It glows") ? "0.9" : "0.4";
        System.out.println("  " + p + " -> " + a);
        return ChatResponse.builder().aiMessage(AiMessage.from(a)).build();
      }
    };
    var author = AgenticServices.agentBuilder(Author.class).chatModel(model).outputKey("text").build();
    var critic = AgenticServices.agentBuilder(Critic.class).chatModel(model).outputKey("score").build();
    var editor = AgenticServices.agentBuilder(Editor.class).chatModel(model).outputKey("text").build();

    UntypedAgent improve = AgenticServices.loopBuilder().subAgents(critic, editor)
        .maxIterations(5).exitCondition(scope -> scope.readState("score", 0.0) >= 0.8).build();
    HumanInTheLoop approval = AgenticServices.humanInTheLoopBuilder().description("asks the shop owner")
        .responseProvider(scope -> { System.out.println("  person reads: " + scope.readState("text")); return "yes"; }).outputKey("approved").build();

    UntypedAgent workflow = AgenticServices.sequenceBuilder().subAgents(author, improve, approval)
        .output(scope -> scope.readState("approved", "no").equals("yes") ? "published: " + scope.readState("text") : "rejected").build();
    System.out.println(workflow.invoke(Map.of("topic", "a lamp")));
  }
}`,
    out: `  Write about a lamp -> A lamp.
  Score this text: A lamp. -> 0.4
  Improve: A lamp. -> A lamp. It glows.
  Score this text: A lamp. It glows. -> 0.9
  person reads: A lamp. It glows.
published: A lamp. It glows.` },
  codes: [
    { title: 'JAVA', name: 'ApprovalDemo.java', note: 'A tool with approval: pause, store as JSON, continue or reject.', lib: 'LangChain4j 1.25',
    src: `import java.util.*;
import dev.langchain4j.agent.tool.*;
import dev.langchain4j.data.message.*;
import dev.langchain4j.memory.chat.MessageWindowChatMemory;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.*;
import dev.langchain4j.service.tool.policy.*;

interface Assistant {
  Result<String> chat(String message);
  Result<String> resume(ToolApprovalResponse decisions);
}

class Shop {
  int refunded;
  @Tool("reads an order") String order(String id) { return "paid 1999"; }
  @Tool(value = "pays money back", requiresApproval = true) String refund(String id, int cents) { refunded += cents; return "ok"; }
}

public class Main {
  public static void main(String[] args) {
    ChatModel model = new ChatModel() {
      @Override public ChatResponse doChat(ChatRequest r) {
        long results = r.messages().stream().filter(m -> m instanceof ToolExecutionResultMessage).count();
        AiMessage a = results == 0 ? AiMessage.from(ToolExecutionRequest.builder().id("1").name("order").arguments("{\\"id\\":\\"A-17\\"}").build())
            : results == 1 ? AiMessage.from(ToolExecutionRequest.builder().id("2").name("refund").arguments("{\\"id\\":\\"A-17\\",\\"cents\\":1999}").build())
            : AiMessage.from("Tool said: " + ((ToolExecutionResultMessage) r.messages().getLast()).text());
        return ChatResponse.builder().aiMessage(a).build();
      }
    };
    for (boolean approve : new boolean[] {true, false}) {
      var shop = new Shop();
      var assistant = AiServices.builder(Assistant.class).chatModel(model).tools(shop).chatMemory(MessageWindowChatMemory.withMaxMessages(20)).build();
      Result<String> r = assistant.chat("Refund A-17");
      System.out.println("content " + r.content() + ", refunded " + shop.refunded);
      String stored = r.toolApprovalRequest().toJson();                // into a table; the server may restart now
      var request = ToolApprovalRequest.fromJson(stored);
      request.pendingToolCalls().forEach(c -> System.out.println("  waiting: " + c.toolExecutionRequest().name() + " " + c.toolExecutionRequest().arguments()));
      Result<String> done = assistant.resume(approve ? request.approveAll() : request.rejectAll("Too expensive."));
      System.out.println("  " + done.content() + ", refunded " + shop.refunded);
    }
  }
}`,
    out: `content null, refunded 0
  waiting: refund {"id":"A-17","cents":1999}
  Tool said: ok, refunded 1999
content null, refunded 0
  waiting: refund {"id":"A-17","cents":1999}
  Tool said: Too expensive., refunded 0` },
    { title: 'JAVA', name: 'MiniOrchestrator.java', note: 'A supervisor in plain Java with budgets, pause and resumption.', noviz: true,
    src: `import java.util.*;
import java.util.function.*;

public class Main {
  record Budget(int maxSteps, int maxTokens) { }
  record Step(String agent, String result, int tokens) { }

  static class Run {                                                   // everything needed to continue after a restart
    final Map<String, String> state = new TreeMap<>();
    final List<Step> log = new ArrayList<>();
    int tokens() { return log.stream().mapToInt(Step::tokens).sum(); }
  }
  interface Agent { Step act(Map<String, String> state); }

  static String supervise(Run run, Map<String, Agent> agents, Function<Map<String, String>, String> planner, Budget budget) {
    while (true) {
      if (run.log.size() >= budget.maxSteps()) return "stopped: " + budget.maxSteps() + " steps";
      if (run.tokens() >= budget.maxTokens()) return "stopped: token budget";
      String next = planner.apply(run.state);
      if (next.equals("done")) return "done: " + run.state.get("answer");
      if (next.startsWith("ask ")) return "waiting for a person: " + next.substring(4);
      Agent agent = agents.get(next);
      if (agent == null) return "failed: unknown agent " + next;
      Step s = agent.act(run.state);
      run.log.add(s);
      run.state.put(s.agent(), s.result());
    }
  }

  public static void main(String[] args) {
    Map<String, Agent> agents = Map.of(
        "research", s -> new Step("research", "3 offers", 900),
        "answer", s -> new Step("answer", "book offer 2 (" + s.get("research") + " compared)", 400));
    Function<Map<String, String>, String> planner = s -> !s.containsKey("research") ? "research"
        : !s.containsKey("approved") ? "ask may I book for 480 euros?" : !s.containsKey("answer") ? "answer" : "done";

    var run = new Run();
    System.out.println(supervise(run, agents, planner, new Budget(5, 5_000)));
    run.state.put("approved", "yes");                                  // the person has answered
    System.out.println(supervise(run, agents, planner, new Budget(5, 5_000)));
    System.out.println(run.log.size() + " steps, " + run.tokens() + " tokens");

    System.out.println(supervise(new Run(), agents, s -> "research", new Budget(5, 5_000)));
    System.out.println(supervise(new Run(), agents, s -> "research", new Budget(50, 5_000)));
    System.out.println(supervise(new Run(), agents, s -> "bookFlight", new Budget(5, 5_000)));
  }
}`,
    out: `waiting for a person: may I book for 480 euros?
done: book offer 2 (3 offers compared)
2 steps, 1300 tokens
stopped: 5 steps
stopped: token budget
failed: unknown agent bookFlight` },
  ],
  quiz: [
    ['You can draw the steps of the task as a flowchart. What do you build?', ['A multi-agent system', 'A workflow in code', 'A supervisor', 'An agent with 20 tools'], 1, 'Predictable, testable and cheaper.'],
    ['Each step succeeds with 95 %. How likely are ten in a row without a mistake?', ['95 %', '85 %', '50 %', 'About 60 %'], 3, '0.95 to the power of 10 is 0.599.'],
    ['An agent waits for approval by a person. Where is it meanwhile?', ['In a sleeping thread', 'In the context of the model', 'As stored state in the database', 'In the browser'], 2, 'A thread does not survive a deployment.'],
  ],
  cheat: ['Workflow: code steers. Agent: the model steers.', '0.95¹⁰ ≈ 0.6: fewer steps are more reliable.', 'Patterns: sequence, parallel, router, loop, supervisor.', 'Loop = success condition + limit.', 'Budgets: steps, tokens, time, money; return partial results.', 'Store the state after each step; idempotency key for effects.', 'Approval: pause and resume, no waiting thread.', 'Checks in code between model steps; one agent first.'],
}),

'ai-assisted-dev': lesson({
  min: 24,
  learn: ['Describe tasks so that an assistant can solve them', 'Check suggested APIs instead of believing them', 'Review generated code for typical mistakes', 'Write tests that do not merely repeat the code', 'Keep secrets, data and licences under control', 'Remain able to explain every line'],
  met: ['Task', 'Check', 'Merge'],
  boxes: [['dev', 'You', 'user', 'goal, judgement, responsibility'], ['ai', 'Assistant', 'llm', 'suggests, edits, runs'], ['chk', 'Checks', 'check', 'compiler, tests, review'], ['repo', 'Repository', 'folder', 'code, rules, history']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'NOW', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The change', h: 'Writing is cheap now, checking is not',
      p: ['An assistant writes a controller with tests in half a minute. It reads your repository, runs the build and corrects its own compile errors. That shifts the bottleneck: no longer the typing, but the questions of **what** should be built and **whether** the result is right. Both remain with you, and the second becomes harder the more code arrives.',
        'This lesson shows how to work with such tools without losing quality: precise tasks, verifiable steps, tests as a boundary, review with a trained eye. The two programs show the checking itself. One tests whether suggested methods exist at all, the other finds a mistake in generated code that the example from the task did not reveal.'],
      c: ['key', 'The assistant suggests. You are responsible for what gets merged.'], on: ['dev', 'ai'], f: [['dev', 'ai', 'good', 'task'], ['ai', 'dev', 'good', 'suggestion']], o: { mem: { c: ['typing: seconds', 'understanding: still minutes'], hl: [1] } }, note: '“Split an amount in cents into n parts that differ by at most one cent.”', m: ['?', '?', '?'], hub: [['ai', 'coding-assistant']] },
    { tag: 'CONCEPT', n: 'Three modes', h: 'Completion, chat, agent',
      p: ['**Completion** in the editor finishes the line or method; you see each suggestion and accept it with a key. **Chat** answers questions about code: explain, compare, search for causes. An **agent** receives a goal, reads files, changes several of them, runs tests and repeats until it is finished. You know its construction from the last lesson: a model, tools, a loop.',
        'The larger the independence, the more important the boundary conditions. With completion you check three lines at a time. An agent delivers 400 lines in twelve files, and skimming them is tempting. So choose the mode by risk: agents for well-tested areas and mechanical work, chat for understanding, your own hands for the ten lines on which the money depends.'],
      c: ['tip', 'The more the tool does alone, the better tests and task must be.'], on: ['dev', 'ai', 'repo'], f: [['ai', 'repo', 'good', 'reads, edits']], o: { mem: { c: ['3 lines', 'an answer', '12 files'], hl: [2] } }, note: './gradlew test   // the agent runs it itself', m: ['by risk', '3 to 400 lines', '—'] },
    { tag: 'CONCEPT', n: 'The task', h: 'Goal, context, limits, proof',
      p: ['“Make the import faster” gets you something at random. A good task has four parts. **Goal**: 100,000 rows in under a minute. **Context**: the class, the table, what has already been tried. **Limits**: no new dependency, the public API stays, Java 25. **Proof**: how do we both recognise that it is finished? Best is a test that is red now and green afterwards.',
        'For larger changes, have a plan made first and read it before any code is written. A wrong direction costs one minute there and an afternoon later. Cut the work into steps that each leave the build green and can be committed. That is the same skill as writing a good ticket for a colleague who is new to the project. Whoever could not do it before notices it now.'],
      c: ['key', 'Without a proof of completion, “finished” is only the opinion of the model.'], on: ['dev', 'ai'], f: [['dev', 'ai', 'good', 'goal + proof']], o: { mem: { c: ['goal', 'context', 'limits', 'proof'], hl: [3] } }, note: 'ImportTest.imports100kRowsInUnderAMinute()  // red', m: ['4 parts', 'a red test', 'small steps'], hub: [['ai', 'prompt-anatomy']],
      table: [['Vague', 'Better'], ['make it faster', '100,000 rows < 60 s, measured by ImportTest'], ['add validation', 'reject negative amounts with 400 and this body'], ['write tests', 'cover zero, limits, invalid input'], ['refactor this', 'extract the price rule, behaviour unchanged']] },
    { tag: 'CONCEPT', n: 'Project rules', h: 'What everyone needs to know, in one file',
      p: ['Assistants know Java, but not your project. They do not know that you use `BigDecimal` for money, no Lombok, and that `./gradlew verify` is the right command. Without this they take the average of the internet. A file in the repository, depending on the tool `CLAUDE.md` or `AGENTS.md`, for example, is read with every task: build commands, structure, conventions, prohibitions.',
        'Keep it short and concrete, because it takes up context in every request. “Write clean code” is useless, “Tests with JUnit 6 and AssertJ, no Mockito for records” helps. Better than any sentence is a rule that a machine enforces: formatter, ArchUnit, Error Prone, the compiler with `-Werror`. A sentence is a request, a failing build is a fact, for people as well as for models.'],
      c: ['tip', 'What a tool can check does not belong into a text but into the build.'], on: ['ai', 'repo', 'chk'], f: [['repo', 'ai', 'good', 'rules'], ['ai', 'chk', 'good', 'build']], o: { mem: { c: ['commands', 'conventions', 'prohibitions', 'build rules'], hl: [3] } }, note: 'Money: BigDecimal, never double. Build: ./gradlew verify', m: ['known rules', 'enforced', '—'], hub: [['ai', 'context-engineering']] },
    { tag: 'PROBLEM', n: 'Invented APIs', h: 'List.findFirst() sounds right, but does not exist',
      p: ['Models produce the probable, and `list.findFirst()` is probable: streams have it, other languages have it. In Java the method is called `getFirst()`. The first program checks nine such claims by reflection. `List.reversed` exists, `String.reverse` and `String.truncate` do not, `java.util.StringUtils` is not a class of the JDK, and `Thread.getId` exists but is deprecated; the replacement is `threadId()`.',
        'With the JDK the compiler finds this at once. It becomes nastier where nobody checks: a configuration property that does not exist is silently ignored by Spring, an annotation from the wrong package does nothing, an option in YAML with a spelling mistake takes the default. There, only a look into the documentation of **your** version and a test that proves the effect will help.'],
      c: ['warn', 'The compiler finds invented methods. Nobody finds invented properties.'], on: ['ai', 'chk'], bad: ['ai'], f: [['ai', 'chk', 'bad', 'findFirst()']], o: { mem: { c: ['List.reversed ✓', 'List.findFirst ✗', 'Thread.getId (old)', 'StringUtils ✗'], hl: [1, 3] } }, note: 'java.util.List.findFirst: no such method', m: ['9 claims', '5 of 9 fail', 'stopped'], hub: [['ai', 'hallucinations']] },
    { tag: 'PROBLEM', n: 'Invented packages', h: 'A dependency nobody ever wrote',
      p: ['Assistants also suggest libraries, with plausible coordinates that do not exist. Attackers know this: they register frequently invented names and wait. The term for it is **slopsquatting**. In npm and PyPI it is easy; on Maven Central the group has to be proven through a domain, which helps, but does not protect against a similar-looking group.',
        'So treat a new dependency as a decision and not as part of a suggestion. Does the page of the project link to exactly these coordinates? How old is it, who maintains it, which licence does it have? Does the JDK have it already? An agent should not add any without asking. In the build, dependency verification with checksums, a lock file and a scanner for vulnerabilities help.'],
      c: ['warn', 'Never run the install command of an assistant without looking at the package first.'], on: ['ai', 'repo'], bad: ['repo'], f: [['ai', 'repo', 'bad', 'new dependency?']], o: { mem: { c: ['exists?', 'who?', 'licence?', 'needed?'], hl: [0] } }, note: 'implementation("com.example:json-fast-utils:2.3.1")   // really?', m: ['—', 'your decision', 'locked'] },
    { tag: 'CASE', n: 'Looks right', h: 'The example passes, the property does not',
      p: ['The task: split an amount into n parts that differ by at most one cent. The generated solution divides and puts the remainder on the first part. For 100 cents and three parts this gives `[34, 33, 33]`, exactly like the example. It is short, readable and wrong: 2 cents in 3 parts yield `[2, 0, 0]`. With a remainder of two or more the rule is violated.',
        'The second program does not find this through another example but through **properties**: the number is right, the sum is right, the difference is at most one, for all amounts up to 60 and all n up to 12. Such statements come from the task, not from the code. That is what makes them valuable, since they do not share the assumptions of whoever wrote the code, human or model.'],
      c: ['key', 'Write down what must always hold. Then no example has to be lucky.'], on: ['ai', 'chk'], bad: ['ai'], f: [['ai', 'chk', 'bad', '[2, 0, 0]']], o: { mem: { c: ['100/3 ✓', '2/3 → [2, 0, 0] ✗'], hl: [1] } }, note: 'generated: difference for 2/3: [2, 0, 0]', m: ['≤ 1 cent', '732 cases', 'rejected'] },
    { tag: 'PROBLEM', n: 'Tests as a mirror', h: 'Tests generated from the code confirm the code',
      p: ['If you ask for tests for existing code, the model reads the code and writes down what it **does**. If the code is wrong, the test then says `assertEquals(List.of(2, 0, 0), split(2, 3))`, green, with a coverage of 100 percent. Other patterns: a test that only checks mocks, one without an assertion, one that catches the exception, or a changed expectation because the test was red.',
        'So the order matters. First derive the cases from the requirement, by yourself or with the assistant but **without** showing it the implementation. Then read the tests, more carefully than the code, for they are the contract. Then generate the code. And make the counter-check: break the code deliberately, for example with a mutation testing tool such as PIT. If everything stays green, the tests test nothing.'],
      c: ['warn', 'A diff that changes code and expectation together needs an explanation.'], on: ['ai', 'chk'], bad: ['chk'], f: [['ai', 'chk', 'bad', 'copies the behaviour']], o: { mem: { c: ['requirement → test → code ✓', 'code → test ✗'], hl: [1] } }, note: 'assertEquals(List.of(2, 0, 0), split(2, 3));   // green and wrong', m: ['tests first', 'break it once', '100 % says nothing'] },
    { tag: 'CONCEPT', n: 'Review', h: 'What to look for in generated code',
      p: ['Generated code has no spelling mistakes and good names, therefore it looks better than it is. Its weaknesses lie elsewhere: missing edge cases, swallowed exceptions, missing transaction or permission check, race conditions, N+1 queries, an old way of writing, and duplicates of something your project already has. Nobody tells you that it was unsure.',
        'Read in a fixed order: first the tests, then the places with effects to the outside, that is, database, money, rights, deletion, then the rest. Ask about every line “why is this here?”; superfluous code is a frequent mistake. Large diffs are sent back and divided. A second model as reviewer finds some things and is a cheap first filter, but it shares many blind spots with the first.'],
      c: ['tip', 'Tests first, then effects, then style. The other way round you are tired when it counts.'], on: ['dev', 'chk'], f: [['chk', 'dev', 'good', 'diff']], o: { mem: { c: ['1 tests', '2 effects', '3 the rest'], hl: [1] } }, note: 'catch (Exception e) { return List.of(); }   // “robust”', m: ['—', '3 passes', 'small diffs'], hub: [['ai', 'pr-review-bot']],
      table: [['Look for', 'Typical of generated code'], ['error handling', 'catch (Exception) and an empty result'], ['rights', 'findById without checking the owner'], ['parallelism', 'check, then act without a lock'], ['database', 'query in a loop'], ['duplicates', 'a third DateUtils'], ['age', 'patterns of Java 8']] },
    { tag: 'PROBLEM', n: 'Data and rights', h: 'What leaves the computer, and what the agent may do',
      p: ['Code, error messages and open files are sent to a provider. That may be permitted, if a contract covers it, but a private account is not covered by it. Keys, customer data and dumps never belong into a prompt. Licences are the second topic: if a suggestion reproduces a longer passage of known code, its licence applies. Many tools have a filter for this; switch it on.',
        'An agent with a shell can do whatever you can: delete, push, read secrets. Text from issues, web pages and dependencies gets into its context and may contain instructions, as with every prompt injection. So let it work in a container or a separate working copy, with a token of low rights, without access to production, with confirmation for commands that have an effect outside.'],
      c: ['warn', 'An agent has your rights and believes foreign texts. Give it fewer rights.'], on: ['ai', 'repo'], bad: ['ai'], o: { mem: { c: ['.env', 'customer dump', 'prod token'], hl: [0, 1, 2] } }, note: 'git push --force   // ask first', m: ['separate copy', 'low rights', 'protected branch'], hub: [['ai', 'licensing-ip']] },
    { tag: 'SOLUTION', n: 'The working method', h: 'Small loop, many exits',
      p: ['It works like this: you describe the goal and proof. The assistant makes a plan, you correct it. It writes the test, you read it. It writes the code, the build decides. You read the diff, commit, and take the next step. After each step there is a green state to which you can return. If it goes wrong twice, do not discuss further: discard, improve the task, start afresh.',
        'The last point saves the most time. In a long conversation the failed attempts are still in the context and pull the model back towards them. A new start with what you have learned is often faster than the fifth correction. And if you could write the change yourself in five minutes, do it. The tool is an option, not an obligation.'],
      c: ['key', 'After two failed attempts: discard, sharpen the task, start again.'], on: ['dev', 'ai', 'chk', 'repo'], f: [['dev', 'ai', 'good', 'plan'], ['ai', 'chk', 'good', 'test, code'], ['chk', 'repo', 'good', 'green commit']], o: { mem: { c: ['plan', 'test', 'code', 'build', 'review', 'commit'], hl: [1, 4] } }, note: 'git restore .   // cheaper than the fifth correction', m: ['one step', 'build + eyes', 'commit'] },
    { tag: 'TRADE-OFF', n: 'Where it helps', h: 'Large gains, small gains, losses',
      p: ['The gain is large with work that is easy to check: migrations following a pattern, mapping code, test data, explanations of foreign code, regular expressions with tests, a first draft in an unknown library. It is small or negative where checking takes longer than writing: concurrency, subtle domain rules, performance, architecture. Studies come to contradictory results, and developers tend to overestimate their own gain.',
        'There is one more item: **your knowledge**. Whoever only accepts solutions while learning does not learn to find them. Use the assistant there as a teacher: “give me a hint, not the solution”, “ask me questions about this code”, “what is wrong with my solution?”. In this course that means: solve the coding task yourself first, then compare. In interviews and at three in the morning you are alone with what you know.'],
      c: ['tip', 'Rule of thumb: delegate what you can check faster than write.'], on: ['dev', 'ai'], o: { mem: { c: ['mappers ++', 'migration ++', 'concurrency −', 'learning: hints only'], hl: [3] } }, note: '“Do not show me the solution. Ask me a question that helps.”', m: ['easy to check?', 'cost of review', '—'],
      table: [['Task', 'Delegate?'], ['50 DTOs, mappers', 'yes'], ['explain old code', 'yes, then verify'], ['write test cases', 'yes, from the requirement'], ['locking, transactions', 'suggestion only'], ['architecture', 'as a sparring partner'], ['learning', 'hints, no solutions']] },
    { tag: 'INTERVIEW', n: 'In an interview', h: '“Do you use AI when programming?”',
      p: ['An honest and good answer: “Yes, daily, for clearly limited tasks. I describe goal, limits and proof, read the tests first, and merge only what I can explain. For concurrency and money I write the core myself.” Then a concrete example in which the assistant was wrong and how you noticed. This example is more convincing than any percentage about productivity.',
        'Ask in advance whether tools are allowed in the coding interview. If so, show your process: think aloud, define the cases, check suggestions critically. If not, you have to be able to do it without, and that is why this course has coding tasks without assistance. Whoever hands in generated code and cannot explain a line fails at the first follow-up question.'],
      c: ['tip', 'Have a story ready: what was suggested, why it was wrong, which test showed it.'], on: ['dev', 'ai', 'chk'], o: { mem: { c: ['goal', 'tests', 'explain', 'an example'], hl: [3] } }, note: '“It put the whole remainder on the first part. A property test found 2/3.”', m: ['honest', 'concrete', 'explainable'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules on one page',
      p: ['Extend the first program with claims that an assistant makes to you this week. In the second, write a third variant with a mistake of your own, and see whether the properties find it. Then remove one of the three properties and look for a wrong solution that gets through.',
        'This completes the module and the part about AI: you can call models, give them data and tools, control and evaluate them, and work with them. The next module goes back to architecture: how do you cut a large application so that people, and assistants too, can understand its parts?'],
      c: ['key', 'Precise task, tests from the requirement, small diffs, explain every line.'], on: ['dev', 'ai', 'chk', 'repo'], o: { mem: { c: ['describe', 'check', 'explain', 'commit'], hl: [1, 2] } }, note: 'next: software architecture', m: ['clear', 'proven', 'explained'],
      table: [['Risk', 'Countermeasure'], ['invented API', 'compiler, documentation of your version'], ['invented property or package', 'test of the effect, look at the source'], ['wrong logic', 'properties from the requirement'], ['mirror tests', 'tests first, mutation test'], ['unread diffs', 'small steps'], ['leaks', 'approved account, separate environment']] },
  ],
  code: { title: 'JAVA', name: 'VerifyApi.java', note: 'Checks by reflection whether suggested methods exist in your JDK.', local: 'the result depends on the JDK it runs on',
    src: `import java.lang.reflect.*;
import java.util.*;
import java.util.stream.*;

public class Main {
  record Claim(String type, String method, Class<?>... parameters) { }

  static String check(Claim c) {
    Class<?> type;
    try { type = Class.forName(c.type()); }
    catch (ClassNotFoundException e) { return "no such class"; }
    try {
      Method m = type.getMethod(c.method(), c.parameters());
      return "ok" + (Modifier.isStatic(m.getModifiers()) ? ", static" : "") + (m.isAnnotationPresent(Deprecated.class) ? ", deprecated" : "") + ", returns " + m.getReturnType().getSimpleName();
    } catch (NoSuchMethodException e) {
      var same = Arrays.stream(type.getMethods()).filter(m -> m.getName().equals(c.method()))
          .map(m -> Arrays.stream(m.getParameterTypes()).map(Class::getSimpleName).collect(Collectors.joining(", ", "(", ")"))).sorted().distinct().toList();
      return same.isEmpty() ? "no such method" : "exists only with " + same;
    }
  }

  public static void main(String[] args) {
    var claims = List.of(                                              // what an assistant suggested
        new Claim("java.util.List", "reversed"),
        new Claim("java.util.List", "findFirst"),
        new Claim("java.lang.String", "isBlank"),
        new Claim("java.lang.String", "reverse"),
        new Claim("java.lang.String", "truncate", int.class),
        new Claim("java.util.Map", "of", Map.class),
        new Claim("java.lang.Thread", "ofVirtual"),
        new Claim("java.lang.Thread", "getId"),
        new Claim("java.util.StringUtils", "capitalize", String.class));
    for (Claim c : claims) {
      String result = check(c);
      System.out.println(c.type() + "." + c.method() + ": " + (result.length() > 90 ? result.substring(0, 60) + " …" : result));
    }
  }
}`,
    out: `java.util.List.reversed: ok, returns List
java.util.List.findFirst: no such method
java.lang.String.isBlank: ok, returns boolean
java.lang.String.reverse: no such method
java.lang.String.truncate: no such method
java.util.Map.of: exists only with [(), (Object, Object), (Object, Object, Obj …
java.lang.Thread.ofVirtual: ok, static, returns OfVirtual
java.lang.Thread.getId: ok, deprecated, returns long
java.util.StringUtils.capitalize: no such class` },
  codes: [
    { title: 'JAVA', name: 'ReviewTests.java', note: 'A plausible generated solution, and properties that expose it.', local: 'exception messages differ in the browser JVM',
    src: `import java.math.*;
import java.util.*;
import java.util.function.*;

public class Main {
  // The task: “Split an amount in cents into n parts that differ by at most one cent.”
  static List<Integer> generated(int cents, int n) {                   // looks right, compiles, passes the example
    var parts = new ArrayList<>(Collections.nCopies(n, cents / n));
    parts.set(0, parts.get(0) + cents % n);
    return parts;
  }
  static List<Integer> corrected(int cents, int n) {
    if (n <= 0) throw new IllegalArgumentException("n must be positive");
    if (cents < 0) throw new IllegalArgumentException("cents must not be negative");
    var parts = new ArrayList<Integer>();
    for (int i = 0; i < n; i++) parts.add(cents / n + (i < cents % n ? 1 : 0));
    return parts;
  }

  static String firstViolation(BiFunction<Integer, Integer, List<Integer>> split) {   // properties instead of examples
    for (int cents = 0; cents <= 60; cents++) for (int n = 1; n <= 12; n++) {
      var parts = split.apply(cents, n);
      if (parts.size() != n) return "size for " + cents + "/" + n;
      if (parts.stream().mapToInt(i -> i).sum() != cents) return "sum for " + cents + "/" + n;
      if (Collections.max(parts) - Collections.min(parts) > 1) return "difference for " + cents + "/" + n + ": " + parts;
    }
    return "none";
  }

  static String outcome(Supplier<Object> s) {
    try { return s.get().toString(); } catch (RuntimeException e) { return e.getClass().getSimpleName() + ": " + e.getMessage(); }
  }

  public static void main(String[] args) {
    System.out.println("example 100/3:  " + generated(100, 3) + " and " + corrected(100, 3));
    System.out.println("generated: " + firstViolation(Main::generated));
    System.out.println("corrected: " + firstViolation(Main::corrected));
    System.out.println("generated, n = 0: " + outcome(() -> generated(100, 0)));
    System.out.println("corrected, n = 0: " + outcome(() -> corrected(100, 0)));
  }
}`,
    out: `example 100/3:  [34, 33, 33] and [34, 33, 33]
generated: difference for 2/3: [2, 0, 0]
corrected: none
generated, n = 0: ArithmeticException: / by zero
corrected, n = 0: IllegalArgumentException: n must be positive` },
    { title: 'AGENTS.md', name: 'AGENTS.md', note: 'Example of project rules: short, concrete, verifiable.', src: `# Shop service

Build and test: ./gradlew verify   (must be green before every commit)
One test:       ./gradlew test --tests OrderServiceTest

Conventions
- Java 25, records for DTOs, no Lombok
- Money: BigDecimal or long cents, never double
- Tests: JUnit 6 + AssertJ; Testcontainers instead of H2
- Every query on orders filters by the logged-in customer

Ask first
- new dependencies, changes to db/migration, public API
- anything that pushes, deploys or deletes

Never
- change the expected value of a test to make it green
- read or print .env files` },
  ],
  quiz: [
    ['What does the compiler NOT find?', ['A missing return', 'An invented method', 'A wrong type', 'An invented Spring property in the YAML'], 3, 'It is silently ignored. A test of the effect helps.'],
    ['From what should tests be derived?', ['From the generated code', 'From the requirement', 'From the coverage report', 'From the commit message'], 1, 'Otherwise they only confirm what the code does.'],
    ['Two corrections by the assistant have failed. What now?', ['Discard, sharpen the task, start afresh', 'Continue for ten more rounds', 'Accept the result', 'Delete the test'], 0, 'The failed attempts in the context hold it back.'],
  ],
  cheat: ['Task = goal + context + limits + proof.', 'Plan first, small steps, green commits.', 'Project rules short in a file; enforceable ones in the build.', 'Invented: methods (compiler), properties and packages (nobody).', 'Tests from the requirement, not from the code; properties instead of single examples.', 'Review: tests, effects, rest.', 'Agent: separate environment, few rights, approval for external effects.', 'Merge only what you can explain.'],
}),
};

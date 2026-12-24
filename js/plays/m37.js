import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules', I = 'In the interview';

const entities = [
  sc(`o %Customer;name=Ana;city=Bern;level=GOLD /v || m mapper /h || t database /g
      _ || _ || r Ana|Bern|GOLD`, [
    ['An object in Java, a table in the database. Who carries the values across?', '-r'],
    ['By hand: nine setString, nine getString, and count the positions correctly.', 'o>t! 1, o>t! 2'],
    ['With a mapper you say only once: this class belongs to that table.', '^m'],
    ['It writes the INSERT itself.', 'o>m persist, m>t insert, +r, r:g'],
    ['And back: it builds the object again.', 't>m select, m>o find, ^o'],
  ], 'em.persist(ana);   // insert into customers (…) values (…)'),
  sc(`a your code /v || b JPA: only rules /h || c Hibernate /g || d JDBC || e database /g`, [
    ['JPA is a book of rules: interfaces and annotations. It can do nothing itself.', '^b'],
    ['Hibernate follows the rules. It is the machine.', 'b>c carried out by'],
    ['Your call goes through all of them.', 'a>b em.persist, b>c, c>d SQL, d>e'],
    ['Exchange Hibernate for EclipseLink? Your code stays, as long as it only uses JPA.', 'c=EclipseLink:h, ^a'],
    ['Look at the import: jakarta.persistence is the standard, org.hibernate is special.', 'c=Hibernate:g, L0'],
  ], 'import jakarta.persistence.*;         // standard\nimport org.hibernate.annotations.*;   // Hibernate only'),
  sc(`a @Entity || b @Id || c Customer() { } || d not final
      box x class Customer : a b c d`, [
    ['Four things make a class an entity.'],
    ['“I belong to a table.”', 'a:g'], ['“This field tells me apart from the others.”', 'b:g'],
    ['An empty constructor: Hibernate first builds an empty object, then fills it.', 'c:g, L0'],
    ['Not final: Hibernate derives stand-ins from it.', 'd:g'],
    ['Without the empty constructor it cannot build anything when loading.', 'c=missing!:b'],
  ], 'protected Customer() { }   // for Hibernate, not for you'),
  sc(`a memberSince /v || b naming rule /h || c member_since /g
      d email /v || e @Column /h || f varchar(120) not null /g`, [
    ['Field name in Java, column name in the table. By default it is taken from the field.'],
    ['Spring Boot turns capital letters into underscores.', 'a>b, b>c'],
    ['Do you want it differently? @Column says so.', 'd>e, e>f, L0'],
    ['Without a length you get 255 characters. Better say what you mean.', '^f'],
    ['nullable = false checks in the table, not in Java. @NotNull checks earlier.', '^e'],
  ], '@Column(nullable = false, length = 120) private String email;'),
  sc(`a BASIC = 0 /v || b GOLD = 1 /h || s SILVER
      -
      r ana|1 || q ben|0`, [
    ['The enum is stored as a NUMBER by default: the position.', '-s'],
    ['Ana has 1: gold. Ben has 0: basic.', 'r>b, q>a'],
    ['Somebody inserts SILVER in between.', '+s, s=SILVER = 1:b, b=GOLD = 2'],
    ['Nobody touched the table. But Ana is suddenly silver!', 'r>s!, r:b'],
    ['Store the NAME instead: the order no longer matters.', 'r1=GOLD, q1=BASIC, r:g, q:g, r>b, L0'],
  ], '@Enumerated(EnumType.STRING) private Level level;'),
  sc(`c %Customer;name=Ana;home=→ /v || a %Address;street=Main St 4;city=Bern /h
      r id|name|street|city /d
      t 1|Ana|Main St 4|Bern /g`, [
    ['An address has no number of its own. It belongs to the customer.', 'c~a'],
    ['In Java two objects …', '^c,a'],
    ['… in the table ONE row. The address moves in.', 'a>t2 embedded, ^t2,t3'],
    ['No join needed to read it.', 't>c'],
    ['Two addresses in one class? Then the second needs other column names.', 'L1'],
  ], '@Embeddable record Address(String street, String city) { }\n@AttributeOverride(name = "city", column = @Column(name = "billing_city"))'),
  sc(`a Currency INR /v || k converter /h || c "INR" /g`, [
    ['The database does not know the type Currency.', 'a>c! ?'],
    ['A converter knows both directions.', '^k'],
    ['Saving: object to text.', 'a>k, k>c getCurrencyCode()'],
    ['Loading: text to object.', 'c>k, k>a getInstance("INR")'],
    ['autoApply: valid for every Currency field, without writing anything.', 'L0'],
  ], '@Converter(autoApply = true)\nclass CurrencyConverter implements AttributeConverter<Currency, String> { … }'),
  sc(`j Hibernate /v || _ || d database /g
      a 1st /v || b 2nd /v || c 3rd /v || n $asked=0`, [
    ['Three new rows. Who gives them numbers?', ''],
    ['IDENTITY: the number only exists after the INSERT. So each is sent alone, at once.', 'a>d insert, b>d insert, c>d insert, n=3:b'],
    ['Collecting into a packet is impossible that way.', '^n'],
    ['SEQUENCE: fetch numbers beforehand.', 'j>d next?, d>j 1 … 50, n=1:g'],
    ['Now all have a number, and the INSERTs leave together.', 'a=id 1:g, b=id 2:g, c=id 3:g, j>d 3 rows'],
    ['On PostgreSQL and Oracle always SEQUENCE.', 'L0'],
  ], '@GeneratedValue(strategy = GenerationType.SEQUENCE)'),
  sc(`s $sequence=1 || n $questions=0
      -
      a id 1 || b id 2 || c id 3 || d id 4 || e id 5`, [
    ['allocationSize = 3. Five invoices need numbers.', '-a,b,c,d,e'],
    ['First question: 1.', 'n=1, s>>a 1'],
    ['Second question: 4. That is the END of a block: 2, 3 and 4 are free.', 'n=2, s=4, s>>b 4, +c,d, b,c,d:g'],
    ['3 and 4: no question needed.', '^c,d'],
    ['5: block empty, third question.', 'n=3, s=7, s>>e 7'],
    ['Three questions for five rows. With 50 it hardly matters any more.', 'n=3:g, L0'],
    ['Sequence and program must agree: INCREMENT BY 3. Otherwise numbers collide!', 'L0!'],
  ], 'create sequence invoice_seq increment by 3'),
  sc(`h hall|number|taken /d
      a A|6|no
      b A|7|yes
      c B|7|no
      -
      k SeatId("A" 7) /v`, [
    ['Which seat is 7? There are two of them.', 'b1:b, c1:b'],
    ['Only hall AND number together are unique.', 'b0:g, b1:g, c1:n'],
    ['So the key becomes an object of its own.', '^k, k>b find'],
    ['A record fits exactly: equals and hashCode compare all parts.', 'L0'],
    ['Without equals the same seat would not be recognised as the same.', 'L0!'],
  ], '@Embeddable record SeatId(String hall, int number) { }'),
  sc(`a drawer 0 || b drawer 1 || c drawer 2 || d drawer 3
      x Device id = null /v`, [
    ['A HashSet sorts into drawers, according to hashCode.', ''],
    ['id is null: hash 0, into drawer 0.', 'x>a hash 0, x@a, a:h'],
    ['Now persist. The id becomes 1.', 'x=Device id = 1:h'],
    ['contains? It looks in drawer 1. Empty!', 'b:b, x>b! hash 1'],
    ['The element is in the set, and nobody finds it.', 'x:b'],
    ['So: the same hash for ever. Slightly slower, but correct.', 'L0, x:g, a:g, b:n'],
  ], 'public int hashCode() { return Device.class.hashCode(); }'),
  sc(`a validate /g || b update /h || c create-drop /b
      d checks: does it fit? /g || e changes a little /h || f throws all away /b
      g Flyway /v || h V1 || i V2 || k V3`, [
    ['Hibernate can create tables. Should it?', '-d,e,f,g,h,i,k'],
    ['create-drop: good for a test. In production everything would be gone.', 'c>>f'],
    ['update: adds columns, but never renames, never moves data.', 'b>>e'],
    ['validate: only checks at start-up. This one belongs in production.', 'a>>d, L0'],
    ['Changes are made by scripts, one after the other, stored in Git.', '+g,h,i,k, g>h, h>i, i>k, h,i,k:g'],
  ], 'spring.jpa.hibernate.ddl-auto: validate'),
  qa('What gets asked about entities.', [['JPA or Hibernate?', 'rules / machine', 'The one describes, the other does it.'], ['Why an empty constructor?', 'build first, then fill', 'By reflection.'], ['Which id strategy?', 'SEQUENCE', 'Because then inserts can be collected.'], ['Enum?', 'STRING', 'Never the position.']], 'Spring Data JPA → JPA → Hibernate → JDBC → database.'),
  qa('What stays.', [['enum', 'STRING', 'Order may change.'], ['key', 'SEQUENCE, 50', 'Batching possible.'], ['value object', '@Embeddable record', 'Same row.'], ['equals', 'constant hash', 'Survives persist.'], ['tables', 'Flyway + validate', 'Not Hibernate.']], 'Next: the context in which all this lives.'),
];

const context = [
  sc(`a %Account 1;owner=Ana;cents=150 /v || d database: 150 /g`, [
    ['A method loads an account …', 'd>a find'],
    ['… changes a field, and ends. No save, no update.', 'a.cents=175:h, L1'],
    ['Nevertheless the database suddenly says 175!', 'a>d update, d=database: 175:h'],
    ['Who wrote this UPDATE?', '^d'],
    ['Somebody has been watching all the time: the persistence context.', '^a'],
  ], 'var a = em.find(Account.class, 1L);\na.cents = 175;   // nothing else'),
  sc(`k key (Account 1) /v || o %Account;cents=150 /g || p %photo;cents=150 /d || d database
      box x persistence context : k o p`, [
    ['The context is a notebook with two entries per row.', '-k,o,p'],
    ['find: load once.', 'd>>o select, +k, k~o'],
    ['And at once a photo of the first state.', '+p, ^p'],
    ['find again: the notebook says “already there”. Same object, no SQL.', 'k>o, ^o'],
    ['So one row is always exactly one object here.', 'L0'],
  ], 'em.find(Account.class, 1L) == em.find(Account.class, 1L)   // true'),
  sc(`a new Account()~170 /d || b managed~170 || c detached~170 || e removed~170
      s Ana /v`, [
    ['An object has four phases of life.', '-s'],
    ['new: Hibernate knows nothing about it.', '+s, s@a'],
    ['persist or find: now it is being watched.', 's@b, b:g'],
    ['The context ends: detached. Changes are no longer noticed!', 's@c, c:b, b:n'],
    ['merge brings back a watched copy.', 'c>b merge, b:g'],
    ['remove: deleted at the next flush.', 's@e, e:h, L0'],
  ], 'em.contains(ana)   // true only while managed'),
  sc(`a %Ana;cents=100 /v || l >to do:2:250 || d database /g`, [
    ['persist does NOT mean “save now”.', 'L0'],
    ['It means: remember her.', 'a>l, l+=insert Ana 100'],
    ['Change something afterwards.', 'a.cents=150:h, L1'],
    ['Only at commit do things leave, …', 'l>d insert 100'],
    ['… and even two of them: INSERT with 100, then UPDATE to 150.', 'l+=update Ana 150, l>d update 150'],
    ['So first fill the object, then persist. Then one is enough.', '^a'],
  ], 'em.persist(ana);\nana.cents = 150;'),
  sc(`p %photo;owner=Ana;cents=150 /d || o %object now;owner=Ana;cents=150 /v || u UPDATE || d database /g`, [
    ['At the flush each object is laid next to its photo.', '-u'],
    ['Field by field: owner the same.', 'p~o, ^p'],
    ['cents: 150 and 175. Different!', 'o.cents=175:b, p.cents=150:b'],
    ['So an UPDATE is written, by itself.', 'o>>u, u:h, u>d'],
    ['With 10,000 loaded objects: 10,000 comparisons at EVERY flush.', '^o'],
    ['If you only read: readOnly = true. No photos.', 'p:d, L0'],
  ], '@Transactional(readOnly = true)'),
  sc(`o $changed=3 || f FLUSH /h || d database /g
      a commit /v || b before a query /v || c em.flush() /v`, [
    ['When does what has been noted down go to the database?'],
    ['Before the commit.', 'a>f, f>d SQL'],
    ['Before a query: otherwise it would miss the new rows.', 'b>f, f>d SQL'],
    ['Or when you ask for it.', 'c>f, f>d SQL'],
    ['find by key does not need one: it looks in the notebook first.', 'd:n'],
  ], 'em.persist(m);\nem.createQuery("select count(m) …")   // INSERT is sent first'),
  sc(`a you /v || t transaction: draft /h || d everybody sees it /g
      m new row /v`, [
    ['Flush and commit are not the same.', '-m'],
    ['flush: written into the draft.', 'a>t flush, +m, m@t'],
    ['The others see nothing of it yet.', 'd>t! nothing there'],
    ['rollback: the draft is torn up.', 'm:b, t:b'],
    ['commit: the draft becomes valid. Now everybody sees it.', 't:h, m:g, t>d commit'],
    ['Flush is useful to get an error early, in your try.', 'L0'],
  ], 'try { em.persist(m); em.flush(); } catch (PersistenceException e) { … }'),
  sc(`a %ana (detached);cents=999 /d || b %managed;cents=150 /g || d database`, [
    ['Ana comes back from the form. Nobody is watching this object.', '-b'],
    ['merge first loads the real one …', 'd>>b select'],
    ['… and copies the values over.', 'a>b copy, b.cents=999:h'],
    ['It returns the managed one. Yours stays detached!', '^b, L0'],
    ['Change yours further? Nobody notices.', 'a.cents=-1:b, a>d! ✗'],
    ['And if a field was missing in the form, null is copied too.', 'L0!'],
  ], 'Account managed = em.merge(ana);   // go on with managed'),
  sc(`a 1. remove(old) /b || b 2. persist(new) /g
      q INSERT new~220 || w DELETE old~220
      e unique e-mail violated! /b`, [
    ['Replace a member by a new one with the same e-mail.', '-q,w,e'],
    ['You say: first delete, then insert.', '^a,b'],
    ['But a flush has an order of its own: inserts first, deletes last!', '+q,w, q:g, w:d'],
    ['So for a moment both would be there. Error.', '+e, q:b'],
    ['Between them say flush(): now the DELETE goes out first.', '-e, w:g, q:g, L1'],
  ], 'em.remove(old);\nem.flush();\nem.persist(replacement);'),
  sc(`a Ana /v || b Ben /v || c Cleo /v || _ || d database /g
      box x persistence context : a b c`, [
    ['Three objects are being watched.'],
    ['detach(b): one out. Its changes are lost.', 'b:d'],
    ['refresh(a): read again from the database, own changes are thrown away.', 'd>a, a:g'],
    ['clear(): all out, even what has not been sent yet.', 'a,b,c:d'],
    ['With many rows: every 50 send, then empty. The notebook stays thin.', 'L0'],
  ], 'if (i % 50 == 49) { em.flush(); em.clear(); }'),
  sc(`f factory: once /g
      a request: controller~860 /d
      b transaction 1~260 /v || c view is built~260 || e transaction 2~260 /v`, [
    ['How long is the notebook open?', '-c'],
    ['The factory lives as long as the program. Expensive, thread-safe.', '^f'],
    ['The EntityManager: one per transaction. Never share it.', '^b,e'],
    ['open-in-view stretches it over the whole request.', 'a:h, +c'],
    ['Then the page can still load something, and SQL is sent from the view. Unnoticed!', 'c:b'],
    ['Better switch it off: then you see what is missing.', 'a:d, c:d, L0'],
  ], 'spring.jpa.open-in-view=false'),
  qa('Short questions, short answers.', [['persist or merge?', 'new / detached', 'merge returns another object.'], ['find or getReference?', 'loads / stand-in', 'The stand-in only fails at first use.'], ['Is save() needed?', 'no, if managed', 'The change is noticed.'], ['EntityManager in two threads?', 'no', 'One notebook, one writer.']], 'Always ask yourself: managed? flushed? committed?'),
  sc(`a %Customer;name=ana /v || v screen || d database: ana /g`, [
    ['For a pretty list a method writes the name in capitals.', 'L0'],
    ['The screen looks good.', 'a.name=ANA:h, a>v ANA, v=ANA:g'],
    ['But the object is managed. And the transaction ends …', '^a'],
    ['… UPDATE! From now on Ana is called ANA for good.', 'a>d! update, d=database: ANA:b'],
    ['So never change the entity for display: a record of its own.', 'C1, L0, a.name=ana, d=database: ana:g'],
  ], ['c.setName(c.getName().toUpperCase());', 'record CustomerView(String name) { }']),
  qa('What to do when?', [['save something new', 'fill, then persist', 'One INSERT.'], ['change something', 'load, set, done', 'No save needed.'], ['detached one', 'x = em.merge(x)', 'Go on with x.'], ['only read', 'readOnly = true', 'No photos.'], ['very many', 'flush + clear', 'Thin notebook.']], 'Next: relationships.'),
];

const relations = [
  sc(`o %Order;lines=[ ] /v || l %Line tea;order=null /h
      r line|order_id /d
      t tea|NULL`, [
    ['Put tea into the order and save.', '-t'],
    ['The list knows the tea.', 'o.lines=[tea], o~l'],
    ['Saved. Both are in the database.', '+t'],
    ['But order_id is NULL! On the next load the order is empty.', 't1:b, L0!'],
    ['The tea was never told whom it belongs to.', 'l.order=null:b'],
    ['Only this field is looked at.', 'l.order=Order 1:g, l~o, t1=1, t:g'],
  ], 'order.lines.add(new Line("tea"));'),
  sc(`a Order || b Line /g
      m mappedBy: mirror /d || f order_id: the owner /g`, [
    ['Two sides, one relationship. Which one counts?', '-m,f'],
    ['The foreign key stands in the line table.', '+f, b~f'],
    ['So Line is the owner. What it says is written.', 'b>f writes'],
    ['The list in Order is only a mirror.', '+m, a~m'],
    ['Whoever paints on the mirror changes nothing.', 'a>f! ignored, m:b'],
    ['mappedBy says it: “look at the field order over there”.', 'L0'],
  ], '@OneToMany(mappedBy = "order") List<Line> lines;\n@ManyToOne @JoinColumn(name = "order_id") Order order;'),
  sc(`o %Order 2;lines=[ ] /v || l %Line cup;order=null /h
      m add(line) /g`, [
    ['Two sides must agree. Easily forgotten.', '-m'],
    ['So one method does both.', '+m, L0'],
    ['First the list …', 'm>o, o.lines=[cup]'],
    ['… then the back reference.', 'm>l, l.order=Order 2, o~l'],
    ['Nobody can forget half of it any more.', 'm:g'],
  ], 'void add(Line l) { lines.add(l); l.order = this; }'),
  sc(`l Line /v || o Order || c Customer || a Address
      n $loaded=1`, [
    ['Load one line of an order.', 'o,c,a:d'],
    ['@ManyToOne is EAGER by default: the order comes along.', 'l>o!, o:b, n=2'],
    ['It has a customer: comes along. That has an address …', 'o>c!, c>a!, c,a:b, n=4:b'],
    ['Half the database for one line.', '^n'],
    ['LAZY: only a stand-in, until you need it.', 'o,c,a:d, n=1:g, L0'],
    ['Write it at EVERY @ManyToOne.', 'L0'],
  ], '@ManyToOne(fetch = FetchType.LAZY, optional = false)'),
  sc(`l %Line pot;order=? /v || p stand-in: Order #2 /h || d database /g
      n $statements=0`, [
    ['The new line belongs to order 2. Must I load the order for this?', '-p'],
    ['With find: one SELECT just to know the number I already have.', 'd>l! select, n=1:b'],
    ['getReference: a stand-in that knows only the number.', 'n=0, +p'],
    ['That is enough for the foreign key.', 'p>l 2, l.order=#2'],
    ['A single INSERT.', 'l>d insert, n=1:g, L0'],
  ], 'l.order = em.getReference(Order.class, 2L);'),
  sc(`a orders /v || j orders_line /b || b line /g`, [
    ['A list without a back reference. Convenient?', '-j'],
    ['Hibernate invents a third table!', '+j, a~j, j~b'],
    ['Each line now costs two INSERTs.', 'a>j!, j>b!'],
    ['With @JoinColumn the table disappears, but there is an extra UPDATE.', '-j, a>b! update'],
    ['Better: only @ManyToOne on the line, and a query when you want the list.', 'b>a, L0'],
  ], 'select l from Line l where l.order.id = :id'),
  sc(`p post 1 /v || r 1|java /h || t tag java /g
      _ || q 1|jpa /h || u tag jpa /g
      -
      _ || w # post_tag || _`, [
    ['A post has several tags, a tag several posts.', '-r,q,w'],
    ['A foreign key can only point to ONE. So a table in between.', '+r,w, p~r, r~t'],
    ['One row per connection.', '+q, p~q, q~u'],
    ['@ManyToMany hides this table. You see only a Set.', 'w:g, L0'],
    ['Here too only one side writes: the one with @JoinTable.', '^p'],
  ], '@ManyToMany @JoinTable(name = "post_tag") Set<Tag> tags = new HashSet<>();'),
  sc(`a java /g || b jpa /g || c sql /g
      l >SQL:3:360 || n $statements=0`, [
    ['Three tags. Remove one: jpa.', '^b'],
    ['With a List, Hibernate cannot say which row it is: duplicates would be allowed.', 'b:b'],
    ['So it deletes ALL …', 'a,b,c:b, l+=delete … where post_id=?, n=1'],
    ['… and writes the remaining ones again.', 'a,c:g, l+=insert java, l+=insert sql, n=3:b, b:d'],
    ['With a Set: exactly one DELETE.', 'n=1:g, L0'],
    ['With 100 tags that is 1 instead of 100 statements.', '^n'],
  ], 'Set<Tag> tags = new HashSet<>();'),
  sc(`s Student 7 /v || e %Enrolment;grade=?;since=? /h || c Course 3 /g`, [
    ['A student attends a course.', '-e, s~c'],
    ['Where does the grade go? Not to the student, not to the course.', 's:b, c:b'],
    ['To the CONNECTION. So it becomes a class of its own.', 's:v, c:g, s/c, +e, s~e, e~c'],
    ['Now it can have fields.', 'e.grade=1.7, e.since=Oct 2026'],
    ['Many-to-many turns into twice many-to-one.', '^e'],
    ['Sooner or later nearly every connection gets a property.', 'L0'],
  ], '@ManyToOne(fetch = FetchType.LAZY) @MapsId("studentId") Student student;'),
  sc(`s Student 7 /v || p Profile 7 /g
      n $extra queries=0`, [
    ['One student, exactly one profile.', ''],
    ['The profile needs no number of its own: it takes the student’s.', 's>p 7, L0'],
    ['Primary key and foreign key in one column.', '^p'],
    ['The trap: from the student’s side, is there a profile at all? null or stand-in?', 's>p! ?'],
    ['Hibernate must look: a query for each student, despite LAZY.', 'n=1:b'],
    ['So leave out this side: with the number 7 you can find the profile anyway.', 'n=0:g'],
  ], '@Id Long id;\n@OneToOne(fetch = FetchType.LAZY) @MapsId Student student;'),
  sc(`a 10|tea || b 20|cup || c 30|pot`, [
    ['A table has no order. The list comes back any way it likes.', 'a:d, b:d, c:d'],
    ['@OrderBy: sort when loading, by a column.', 'a:g, b:g, c:g, L0'],
    ['The pot should go between tea and cup.', '^c'],
    ['Numbers with gaps: 15 fits in. ONE row changed.', 'c0=15, c:h'],
    ['@OrderColumn numbers 0, 1, 2: then all behind it have to be rewritten.', 'b:b, C1, L0!'],
  ], ['@OneToMany(mappedBy = "order") @OrderBy("position") List<Line> lines;', '@OrderColumn   // 0, 1, 2, …']),
  sc(`o Order /v || l Line /h
      s >toString:4:420`, [
    ['The order knows its lines, the line its order.', 'o~l, l~o'],
    ['Print the order: it prints its lines …', 'o>l, s+=Order[lines=[Line[order='],
    ['… which prints its order …', 'l>o, s+=Order[lines=[Line[order='],
    ['… which prints its lines …', 'o>l!, s+=Order[lines=[Line[order=…'],
    ['StackOverflowError. The same with JSON and with Lombok’s @Data.', 's+=StackOverflowError, o,l:b'],
    ['Outwards always a flat record: no way back.', 'L0, o:g, l:d'],
  ], 'record OrderView(Long id, List<String> items) { }'),
  qa('“What does mappedBy mean?”', [['Who has the column?', 'the owner', 'That side is written.'], ['And mappedBy?', 'mirror', 'Only for reading.'], ['How do both stay right?', 'one add method', 'Sets both.'], ['List or Set for N:M?', 'Set', 'One DELETE instead of all.']], 'Whoever can draw the foreign key can answer everything.'),
  qa('Relationship → mapping.', [['N : 1', '@ManyToOne LAZY', 'The basis of everything.'], ['1 : N, handled together', 'mappedBy + add()', 'Order and lines.'], ['1 : N, very many', 'no list, a query', 'Customer and orders.'], ['1 : 1', '@MapsId', 'Shared number.'], ['N : M with property', 'entity of its own', 'Enrolment.']], 'Next: how far does saving and deleting reach?'),
];

const cascade = [
  sc(`c Cart /v || i tea /g || k cup /g || u Customer /h`, [
    ['Objects hang together.', 'c~i, c~k, c~u'],
    ['Question 1: I delete the cart. What happens to the others?', 'c:b'],
    ['The items should go with it, the customer certainly not!', 'c>i!, c>k!, i,k:b, u:g'],
    ['That is cascade.', '^i,k'],
    ['Question 2: I load the cart. What comes along?', 'c,i,k:g'],
    ['That is fetch. Two questions, two settings, nothing to do with each other.', 'L0'],
  ], '@OneToMany(mappedBy = "cart", cascade = ALL, orphanRemoval = true, fetch = LAZY)'),
  sc(`c Cart /v || a tea || b cup || d pot
      p PERSIST || m MERGE || r REMOVE || e REFRESH / DETACH`, [
    ['Cascade: what I do to the parent is also done to the children.', ''],
    ['PERSIST: save the cart, …', '^p, c>a, c>b, c>d'],
    ['… and three items are saved as well.', 'a,b,d:g, L0'],
    ['REMOVE: deleted along.', '^r, c>a!, c>b!, c>d!, a,b,d:b'],
    ['ALL is all of them. Good if the children exist only with the parent.', 'p,m,r,e:g'],
    ['Never upwards: deleting an item must not delete the cart!', 'a>c!, L1!'],
  ], 'em.persist(cart);   // 1 cart + 3 items\n@ManyToOne(cascade = ALL)   // never'),
  sc(`n %Note;cart=→ /v || c new Cart() /d || d database /g
      r note|cart_id=? /b`, [
    ['A note points to a brand-new cart.', 'n~c, -r'],
    ['Save the note. Which number goes into cart_id?', '+r, n>d!'],
    ['The cart has no row, so no number either.', 'c:b'],
    ['TransientPropertyValueException: “save the cart first”.', '^r, L0!'],
    ['So persist the cart beforehand. Then there is a number.', 'c=Cart 5:g, r1=cart_id=5, r0=note, r:g, L1'],
  ], 'note.cart = new Cart();  em.persist(note);   // ✗\nem.persist(cart);        em.persist(note);   // ✓'),
  sc(`t tea /g || c cup /g || p pot /g
      box x cart.items /v : t c p
      -
      d $rows in the table=3`, [
    ['The cup is taken out of the cart.', '^c'],
    ['Out of the list. And in the table?', 'c:d'],
    ['Without anything further: still there, an orphan.', 'c:b, d=3:b'],
    ['orphanRemoval = true: whoever is no longer in the list is deleted.', '-c, d=2:g, L0'],
    ['REMOVE applies when the PARENT dies. orphanRemoval when the child leaves.', '^x'],
  ], 'cart.items.removeIf(i -> i.name.equals("cup"));   // delete from Item where id=?'),
  sc(`c %Cart;items=[tea cup] /v || t tea /g || d database /g`, [
    ['Delete the tea directly.', 'L0, t:b, c~t'],
    ['No error. Commit.', 't>d!'],
    ['But the tea is still there!', 't:g'],
    ['Why? The cart still has it in its list …', '^c'],
    ['… and at the flush PERSIST runs from the cart to all of them: raised from the dead.', 'c>t persist, t:h'],
    ['So take it out of the list. Then it really goes.', 'c.items=[cup], c/t, -t, L1'],
  ], 'em.remove(cart.items.get(0));   // no effect\ncart.items.remove(0);          // with orphanRemoval'),
  sc(`a SELECT cart || b SELECT items || c DELETE tea /b || e DELETE pot /b || f DELETE cart /b
      -
      d DELETE cart /g || k on delete cascade /h || w all children gone /g`, [
    ['em.remove(cart) by JPA:', '-d,k,w,a,b,c,e,f'],
    ['First load, so that the callbacks can run …', '+a,b'],
    ['… then delete one by one. Five statements.', '+c,e,f'],
    ['With 10,000 children: 10,000 DELETEs.', 'a,b,c,e,f:b'],
    ['The database can do it alone, in one go.', '+d,k, d>k, k>>w'],
    ['But it does not tell Hibernate anything: no @PreRemove, and the notebook is out of date.', '^w'],
  ], 'alter table item add … references cart on delete cascade'),
  sc(`b Book /v || p stand-in: id 1 /d || d database /g
      n $statements=0`, [
    ['The book has an author, LAZY.', 'b~p'],
    ['In the field there is a stand-in. It knows only the number.', '^p'],
    ['getId(): it knows this.', 'p>b 1'],
    ['getName(): now it has to fetch.', 'p>d select, d>p Ana, p=Author Ana:g, n=1:h'],
    ['From then on it has everything. Once is enough.', '^p'],
    ['It is a subclass! getClass() says something different.', 'L0'],
  ], 'author.getClass()  →  Author$HibernateProxy'),
  sc(`a @ManyToOne /b || b @OneToOne /b || c @OneToMany /g || e @ManyToMany /g
      f EAGER /b || g EAGER /b || h LAZY /g || i LAZY /g`, [
    ['The defaults. To one: at once. To many: later.', 'a~f, b~g, c~h, e~i'],
    ['EAGER applies to EVERY use of the entity.', '^f,g'],
    ['Even where you only need the title.', 'f,g:b'],
    ['With JPQL there is even a query of its own per row: N + 1.', 'L0!'],
    ['So: everything LAZY. And say in the query what you need.', 'f=LAZY:g, g=LAZY:g, a,b:g'],
  ], 'select b from Book b   // then one more SELECT per author'),
  sc(`s service /v || c controller /h || a %Author;books=not loaded /g
      box x transaction : s a`, [
    ['The service loads an author. The books: not yet.', '^a'],
    ['The transaction ends. The notebook is closed.', '-x'],
    ['The controller asks for the books …', 'c>a books?'],
    ['… and nobody can fetch them any more.', 'a.books=✗ no session:b, a:b'],
    ['LazyInitializationException. Not a bug of Hibernate: you asked too late.', 'L0!'],
  ], "Cannot lazily initialize collection of role 'Author.books' (no session)"),
  sc(`a join fetch /g || b entity graph /g || c DTO /g
      x EAGER /b || y open-in-view /b || z size() inside /b`, [
    ['Asked too late. How do you ask in time?', '-a,b,c,x,y,z'],
    ['Say it in the query: with the books.', '+a, L0'],
    ['Or above the repository method.', '+b'],
    ['Or build a record inside the transaction. Then nothing is missing.', '+c'],
    ['What does not cure: EAGER, open-in-view, tricks. They only hide it.', '+x,y,z'],
  ], 'select a from Author a left join fetch a.books where a.id = :id'),
  sc(`a Author /g || p Author$Proxy /h
      x getClass() == /b || y instanceof /g`, [
    ['The same author, once real, once as a stand-in.', 'a~p same id'],
    ['getClass() says: different!', 'x>p!, x=getClass(): no:b'],
    ['instanceof says: is one.', 'y>p, y=instanceof: yes:g'],
    ['And other.name reads the FIELD of the stand-in: null.', 'p:b'],
    ['So use instanceof and getters.', 'p:g, L0'],
  ], 'o instanceof Author other && id != null && id.equals(other.getId())'),
  qa('Short questions.', [['REMOVE or orphanRemoval?', 'parent dies / child leaves', 'Two different moments.'], ['Cascade on @ManyToOne?', 'never', 'Deleting the child deletes the parent.'], ['Is it loaded?', 'Hibernate.isInitialized', 'Asks without loading.'], ['Default for to-one?', 'EAGER', 'So always write LAZY.']], 'to-one: EAGER by default · to-many: LAZY.'),
  sc(`o Order /v || l line || m line || _ || c Customer /h || p Product /h
      box x aggregate : o l m`, [
    ['Where should cascading stop? There is a simple rule.', '-x'],
    ['What is only ever changed together is ONE unit.', '+x, o~l, o~m'],
    ['Inside: cascade ALL, orphanRemoval.', 'o>l, o>m, l,m:g'],
    ['Outside: customer and product live on their own.', '^c,p'],
    ['To them only a number, no object. Then nothing can cascade.', 'L0'],
  ], 'class Order { Long customerId;\n  @OneToMany(cascade = ALL, orphanRemoval = true) List<Line> lines; }'),
  qa('Four rules.', [['child only with parent', 'ALL + orphanRemoval', 'Order, line.'], ['something independent', 'no cascade', 'Customer.'], ['delete one child', 'out of the list', 'Not em.remove.'], ['always', 'LAZY', 'And say what you need.']], 'Exchange all children: clear() and addAll(), never a new list.'),
];

const nplus = [
  sc(`j Java /v || _ || d database /g
      n $statements=0`, [
    ['A page with 20 authors and their number of books.', ''],
    ['One query: 20 authors.', 'j>d authors, d>j 20 rows, n=1'],
    ['Then the harmless loop: a.books.size().', 'L0'],
    ['Books of author 1 …', 'j>d author 1, d>j, n=2'],
    ['… of author 2 …', 'j>d author 2, d>j, n=3'],
    ['… 20 times. 1 + N = 21.', 'j>d! author 20, n=21:b'],
  ], 'for (Author a : authors) sum += a.books.size();'),
  sc(`a send~250 || b SQL~40 /g || c send back~250
      x lazy: 21 trips~700 /b
      y join: 1 trip~36 /g`, [
    ['One small query. Where does the time go?', '-x,y'],
    ['There …', '^a'], ['… a tiny bit of work …', '^b'], ['… and back. The way is what costs.', '^c'],
    ['21 times the way.', '+x'],
    ['Or once.', '+y'],
    ['So count the statements, not the milliseconds on your laptop: there the way is short.', '^x'],
  ]),
  sc(`l >log:5:480 || n $statements=1`, [
    ['How do you notice it? Switch on the SQL log.', 'l+=select … from Author'],
    ['Then this pattern:', 'l+=select … where author_id=1, n=2'],
    ['Always the same, only another number.', 'l+=select … where author_id=2, l+=select … where author_id=3, n=4:b'],
    ['Better than looking: a test that counts.', 'L1'],
    ['Whoever builds in an N+1 later gets a red test.', 'l+=…, n=21:b, L1!'],
  ], 'stats.clear(); useCase();\nassertThat(stats.getPrepareStatementCount()).isLessThanOrEqualTo(2);'),
  sc(`j Java /v || q $statements=0 || d database /g
      a 1|book 1 || b 1|book 2 || c 2|book 3
      o %Author 1;books=2 /g || p %Author 2;books=1 /g`, [
    ['Say in the query: WITH the books.', '-a,b,c,o,p, L0'],
    ['One statement, one long answer.', 'j>d, q=1:g, d>>a, +b,c'],
    ['Author 1 appears twice, once per book.', 'a0:h, b0:h'],
    ['Hibernate folds them together into one object.', 'a>>o, b>o, c>>p'],
    ['Without the word “fetch” it would only filter, and N+1 would remain!', 'L0!'],
  ], 'select a from Author a left join fetch a.books'),
  sc(`m findByCity() /v || g @EntityGraph: books /h || r authors + books /g`, [
    ['The method name says WHICH ones.', '-r'],
    ['The graph above it says WITH WHAT.', '^g'],
    ['Together a join.', 'm>g, g>>r'],
    ['Next time without books? Second method, other graph. Same query.', 'g=@EntityGraph: publisher, r=authors + publisher'],
    ['The entity itself stays LAZY.', 'L0'],
  ], '@EntityGraph(attributePaths = "books")\nList<Author> findByCity(String city);'),
  sc(`a 1–10~260 /v || b 11–20~260 /v
      d database /g || n $statements=1
      `, [
    ['Twenty authors are loaded, books LAZY.', ''],
    ['The first one is asked for its books …', '^a'],
    ['… and Hibernate brings those of nine others along.', 'a>d in (1 … 10), d>a, a:g, n=2'],
    ['Only at the 11th again.', 'b>d in (11 … 20), d>b, b:g, n=3:g'],
    ['3 instead of 21, without changing any query.', '^n'],
    ['Put it into every project: the safety net.', 'L0'],
  ], 'spring.jpa.properties.hibernate.default_batch_fetch_size=50'),
  sc(`d database /g || a 20 authors /v || b 60 books /v || r Row[Ana 3] /h`, [
    ['The report shows: name and number of books.', '-a,b,r'],
    ['Load 80 objects for that? With photos and comparing?', 'd>>a!, d>>b!, a,b:b'],
    ['The database can count itself.', '-a,b, d>>r group by'],
    ['20 small records. No entity, no notebook.', '^r, L0'],
    ['For everything that is only displayed, this is the best way.', 'r:g'],
  ], 'select new Row(a.name, count(b)) from Author a left join a.books b group by …'),
  sc(`q select s from Shop s /v
      a shop 1 || b shop 2 || c shop 3 || e shop 4
      f city 1 /b || g city 2 /b || h city 3 /b || i city 4 /b`, [
    ['“Then make it EAGER!” Good idea?', '-f,g,h,i'],
    ['JPQL is translated literally: only shops.', 'q>a, q>b, q>c, q>e'],
    ['And THEN it notices: city is EAGER.', '^a,b,c,e'],
    ['One query each. 5 statements for 4 shops.', 'a>>f!, b>>g!, c>>h!, e>>i!'],
    ['And now you cannot get rid of it any more, wherever you load a shop.', 'L0!'],
  ], '@ManyToOne(fetch = FetchType.EAGER)   // makes it worse'),
  sc(`a S1|offer 1 || b S1|offer 2 || c S1|offer 3 || d S2|offer 6
      x 1. ids: limit 2 /v || y 2. join fetch where id in … /g`, [
    ['Two shops per page, five offers each.', '-x,y'],
    ['LIMIT 2 on the join gives two ROWS: one shop with two offers!', 'a:h, b:h, c:d, d:d'],
    ['Hibernate therefore used to load everything and cut off in memory.', 'a:b, b:b, c:b, d:b, L0!'],
    ['A warning in the log, and one day no memory left.', 'L0!'],
    ['The right way in two steps: first two ids …', '+x, a:n, b:n, c:n, d:n'],
    ['… then these two with everything.', 'x>>y, a:g, b:g, c:g, d:g'],
  ], 'HHH90003004: … applying in memory'),
  sc(`a 5 offers /v || x × || b 5 reviews /h || r 25 rows /b`, [
    ['Fetch offers and reviews at the same time.', '-r'],
    ['The join combines each with each.', 'a>x, b>x, x>>r'],
    ['25 rows for 10 things.', '^r'],
    ['With 50 and 50: 2,500 per shop.', 'a=50 offers, b=50 reviews, r=2500 rows'],
    ['Hibernate refuses for two Lists: MultipleBagFetchException.', 'L0!'],
    ['Two queries one after the other: 5 + 5. The notebook puts them together.', 'a=5 offers:g, b=5 reviews:g, r=10 rows:g'],
  ], 'MultipleBagFetchException: cannot simultaneously fetch multiple bags'),
  qa('Which cure? Four questions.', [['Only displaying?', 'DTO', 'Load no entity.'], ['To one?', 'join fetch', 'The rows do not multiply.'], ['One collection, no paging?', 'join fetch', 'Fine.'], ['Several, or paging?', 'batch / two queries', 'Ids first.']], 'From top to bottom, first match wins.'),
  sc(`a orders 1~60 /v || b customers 100~200 /b || c addresses 100~200 /b || e lines 100~200 /b
      t $statements=301 || s $time=12 s`, [
    ['An overview with 100 orders. It takes 12 seconds.', 't=301:b, s=12 s:b'],
    ['For each a customer, an address, lines. All one by one.', '^b,c,e'],
    ['What does the page show? Name, number, total.', '^a'],
    ['One query that calculates this in the database.', '-b,c,e, a*300, a=name + count + sum:g, t=1:g'],
    ['40 milliseconds. No new server, no cache.', 's=40 ms:g'],
  ], 'select new OrderRow(o.id, c.name, count(l), sum(l.cents)) …'),
  qa('“What is the N+1 problem?”', [['What is it?', '1 query + N more', 'Loaded one by one in a loop.'], ['How do you find it?', 'log / counting test', 'The same SELECT again and again.'], ['How do you solve it?', 'join fetch, DTO, batch', 'Depending on the case.'], ['What does not help?', 'EAGER', 'With JPQL even worse.']], 'Name the traps as well: paging and two collections.'),
  qa('For every project.', [['to-one', 'LAZY', 'Without exception.'], ['safety net', 'batch size 50', 'One line.'], ['lists', 'projection', 'No entity.'], ['page with children', 'ids first', 'Then fetch.'], ['protection', 'counting test', 'So that it stays that way.']], 'Next: the query languages.'),
];

const querying = [
  sc(`e em.find /d || a JPQL /v || b HQL /v || c Criteria /h || s native SQL /g || m method name
      q where dept = ? /h`, [
    ['find can only search by key. And everything else?', '-q,a,b,c,s,m, e:g'],
    ['Four languages for the same SELECT, and a shortcut.', '+a,b,c,s,m, e:d'],
    ['JPQL: the normal case. Speaks of classes.', '+q, a>q, L0'],
    ['Criteria: if parts are optional.', 'c>q'],
    ['Native: if you need something only this database can do.', 's>q'],
    ['Method name: for one or two conditions.', 'm>q'],
  ], 'select e from Emp e where e.dept.name = :d'),
  sc(`a e /v || b .dept /h || c .name /g
      x emp /v || y join dept /h || z dept.name /g`, [
    ['In JPQL you go along the objects, with dots.', '-x,y,z, L0'],
    ['e is an employee …', 'a>>x'],
    ['… his department: this becomes a join, by itself.', 'b>>y'],
    ['… its name.', 'c>>z'],
    ['Careful: this join is an INNER one. Employees without a department disappear!', 'y:b, L0!'],
  ], 'select e from Emp e where e.dept.name = :d'),
  sc(`i x’ or ’1’=’1 /b
      a text + input /b || b :n /g
      r 5 rows: all! /b || s 0 rows /g`, [
    ['Somebody enters this in the search field.', '-r,s'],
    ['Glued together it becomes part of the query …', 'i>a'],
    ['… and everybody is found. Injection also works in JPQL!', 'a>>r!'],
    ['As a parameter it is only a strange name.', 'i>b, b>>s'],
    ['Nobody is called that. Always parameters.', 'L0'],
  ], '… where i.name = :n     .setParameter("n", input)'),
  sc(`d database /g || e %Emp: 30 columns;id=…;name=…;… /b || r DeptStats[HR 2 67.5] /g`, [
    ['You need three values.', '-e,r'],
    ['Do not load 30 columns for that.', 'd>>e!'],
    ['Let the database calculate, and fill a record.', '-e, d>>r, L0'],
    ['A department without people? left join: 0 instead of missing.', 'r=DeptStats[Ops 0 0.0]:h'],
    ['Records are not managed: nobody can change anything by mistake.', '^r'],
  ], 'select new DeptStats(d.name, count(e), avg(e.salary)) …'),
  sc(`q getSingleResult() /v
      a 0 rows || b 1 row || c 2 rows
      x NoResultException /b || y the object /g || z NonUniqueResult… /b`, [
    ['Exactly one is expected.', '-x,y,z'],
    ['One: fine.', 'q>b, b>>y'],
    ['None: exception. Yet “not found” is often quite normal.', 'q>a, a>>x!'],
    ['Two: exception. That is good, something is wrong here.', 'q>c, c>>z!'],
    ['Since JPA 3.2: null instead of an exception for none.', 'x=null:g, L0'],
  ], 'Emp e = query.getSingleResultOrNull();'),
  sc(`a Ana 90 || b Cleo 80 || c Eva 75 || e Ben 70 || f Dan 60
      s $skipped=0`, [
    ['Two per page, sorted by salary.', ''],
    ['Page 1.', 'a,b:g'],
    ['Page 2: skip two.', 'a,b:d, c,e:g, s=2'],
    ['Skipping means: read and throw away.', '^a,b'],
    ['Page 5,000: ten thousand read for nothing.', 's=9998:b, c,e:d'],
    ['And always a unique order: “salary, id”. Otherwise rows jump between pages.', 'L0'],
  ], 'order by e.salary desc, e.id      setFirstResult(2).setMaxResults(2)'),
  sc(`a Ana 90 /d || b Cleo 80 /d || c Eva 75 #5 /h || e Ben 70 || f Dan 60
      s $skipped=0`, [
    ['Do not count, but remember: where was I?', ''],
    ['The last one was Eva: 75, number 5.', '^c'],
    ['“Those after Eva.” The index jumps there directly.', 'c>e, e,f:g, s=0:g, L0'],
    ['Page 5,000 is as fast as page 2.', '^s'],
    ['If somebody joins in the meantime, nothing shifts.', '^e,f'],
    ['The price: only “next”, no jump to page 37.', 'c:h'],
  ], 'where e.salary < 75 or (e.salary = 75 and e.id > 5)'),
  sc(`a category /v || b max price /d || c text /v
      l where( … )~420 /g`, [
    ['A search form. Some fields are empty.', ''],
    ['Each filled field becomes a building block.', 'a>l, l=where(category = ?):g'],
    ['Empty: no block.', '^b'],
    ['The next one.', 'c>l, l=where(category = ? and name like ?):g'],
    ['No putting together of “and” in a text.', 'L0'],
    ['Much typing, though. In Spring: Specification.', '^l'],
  ], 'if (f.maxCents() != null) where.add(cb.le(item.get("cents"), f.maxCents()));'),
  sc(`a tea|900|1 || b tea|700|2 || c cup|450|1
      w rank() over /h || x with … /v || y limit /v || z union /v`, [
    ['HQL can do more than JPQL.', '-a,b,c,w,x,y,z'],
    ['The dearest one per category: a ranking within groups.', '+w,a,b,c, a2:h, b2:h, c2:h, L0'],
    ['The counting starts again for cups.', '^c2'],
    ['Also CTEs, limit, union.', '+x,y,z'],
    ['And yet it remains portable: Hibernate translates for each database.', '^w,x,y,z'],
  ], 'rank() over (partition by i.category order by i.cents desc)'),
  sc(`a your SQL /v || h Hibernate /d || d database /g || e Item (managed) /g`, [
    ['Sometimes you need exactly this database.', '-e'],
    ['Native: passed on, not translated.', 'a>h, h>d unchanged'],
    ['With a class you get managed entities.', 'd>>e, L0'],
    ['But Hibernate does not know which tables you read: flush beforehand!', 'h:b, L0!'],
    ['And changing the database means rewriting these.', '^a'],
  ], 'em.createNativeQuery("select * from Item where cents < ?1", Item.class)'),
  sc(`o %Dan (object);salary=60 /v || t Dan|60 /g || u Ben|70 /g`, [
    ['Everybody in the department gets 10 more.', ''],
    ['One statement, directly in the table.', 't1=70, u1=80, t:h, u:h, L0'],
    ['But the object in the notebook says 60!', 'o.salary=60:b'],
    ['It was not asked. The update went past it.', '^o'],
    ['So afterwards clear or refresh.', 't>o, o.salary=70, L1'],
  ], 'update Emp e set e.salary = e.salary + 10 where …\nem.clear();'),
  sc(`a compiler /g || b start-up /v || c first call /h || d customer /b
      x e.salry~120 /b`, [
    ['A typing error: salry. When does it show up?', ''],
    ['Text in createQuery: only when it runs. Perhaps in the night.', 'x>d!, d:b, L0!'],
    ['@Query and @NamedQuery: at start-up already.', 'x>b, ^b'],
    ['Metamodel, Emp_.salary: does not even compile.', 'x>a, ^a'],
    ['The further left, the cheaper.', 'a,b:g'],
  ], "Could not resolve attribute 'salry' of 'Emp'"),
  qa('What is asked about queries.', [['JPQL or SQL?', 'classes / tables', 'JPQL is translated.'], ['join or join fetch?', 'filter / load along', 'Only one prevents N+1.'], ['Why are rows missing?', 'inner join by dot', 'Write left join.'], ['After a bulk update?', 'clear()', 'Objects are out of date.']], 'And keyset instead of offset for long lists.'),
  qa('Which language?', [['1–2 conditions', 'method name', 'findByCity.'], ['fixed query', '@Query', 'Checked at start-up.'], ['optional filters', 'Criteria', 'Building blocks.'], ['ranking, CTE', 'HQL', 'Still portable.'], ['database features', 'native', 'Flush first.']], 'Next: inheritance.'),
];

const inherit = [
  sc(`p Payment /v
      c %Card;last4=4242 /h || u %Upi;handle=ana@upi /g
      -
      t table ? /d`, [
    ['In Java: a payment is a card or UPI. extends.', 'p~c, p~u'],
    ['SQL does not know extends.', '^t'],
    ['One table for all?', 'c>t, u>t'],
    ['Three tables? Or two?', 't=table ? table ? table ?:h'],
    ['Three answers, each with a price.', '^p'],
  ], 'abstract class Payment · class Card extends Payment · class Upi extends Payment'),
  sc(`h id|kind|cents|last4|handle /d
      a 1|CARD|500|4242|NULL
      b 2|UPI|300|NULL|ana@upi
      n $joins=0`, [
    ['All in ONE table. A column says what it is.', 'a1:h, b1:h'],
    ['The card fills last4 …', 'a3:g'], ['… UPI fills handle.', 'b4:g'],
    ['The others stay empty.', 'a4:d, b3:d'],
    ['Read everything: one table, no join. The fastest. And the default.', 'n=0:g, L0'],
  ], '@Inheritance(strategy = SINGLE_TABLE) @DiscriminatorColumn(name = "kind")'),
  sc(`h kind|last4 not null /h
      a CARD|4242 /g
      b UPI|? /b`, [
    ['A card MUST have last4. So: not null.', '-b'],
    ['Now a UPI payment. It has none.', '+b'],
    ['Refused! The rule applies to ALL rows.', 'b1=✗, L0!'],
    ['So the column has to stay nullable …', 'h1=last4 null ok, b:n'],
    ['… and a check says when it is needed.', 'b:g, L1'],
  ], "a UPI payment without last4: refused\ncheck (kind <> 'CARD' or last4 is not null)"),
  sc(`p 1|500 /v || q 2|300 /v
      c 1|4242 /h || u 2|ana@upi /g
      n $joins=0`, [
    ['The common things in one table, the special ones in others.', ''],
    ['The same number connects them.', 'p~c, q~u'],
    ['Clean: no empty columns, not null possible.', 'c:g, u:g'],
    ['But read all: join with EVERY subclass.', 'n=2:b, L0'],
    ['And saving a card needs two INSERTs.', '^p,c'],
  ], 'from Payment p left join Card c on p.id=c.id left join Upi u on p.id=u.id'),
  sc(`c 1|500|4242 /h || u 2|300|ana@upi /g
      a union all /b`, [
    ['Each one gets a complete table. The base class none.', '-a'],
    ['Only cards? One table, simple.', '^c'],
    ['All payments? Both, stuck together.', '+a, c>a, u>a, L0'],
    ['With ten classes ten tables, and the index does not help much.', 'a:b'],
    ['A foreign key to “Payment” is impossible: there is no such table.', '^a'],
  ], 'select … from Card union all select … from Upi'),
  sc(`h strategy|read all|not null|insert /d
      a SINGLE_TABLE|1 table|no|1
      b JOINED|joins|yes|2
      c PER_CLASS|union|yes|1`, [
    ['What is cheap where?', ''],
    ['Mostly you read a mixed list: “all payments of this order”.', 'a1:g, b1:b, c1:b'],
    ['Strict columns?', 'a2:b, b2:g, c2:g'],
    ['Writing?', 'a3:g, b3:b, c3:g'],
    ['For most: SINGLE_TABLE. The question is always how it is READ.', 'a:g'],
  ]),
  sc(`b %Base;id;createdOn /v
      s %Shelter;id;createdOn;name /g || o %Owner;id;createdOn;phone /g`, [
    ['Every entity has id and date. Write it only once.', '-s,o'],
    ['The fields are inherited …', 'b>>s, b>>o'],
    ['… but there is no table Base.', 'b:d'],
    ['And no “select all Base”. It is a copying aid, not a type.', 'L0'],
    ['Shelter and owner have nothing to do with each other.', '^s,o'],
  ], '@MappedSuperclass abstract class Base { @Id Long id; LocalDate createdOn; }'),
  sc(`q select a from Animal a /v
      a Bo: Dog /h || b Mia: Cat /g || c Rex: Dog /h
      x woof || y meow || z woof`, [
    ['Ask for animals …', '-a,b,c,x,y,z'],
    ['… and get real dogs and cats.', 'q>>a, q>>b, q>>c'],
    ['sound(): each answers for itself. No if, no type question.', 'a>>x, b>>y, c>>z'],
    ['Only dogs? Then Hibernate filters by the column itself.', 'q=select d from Dog d, b:d, y:d, L0'],
  ], "… where species='dog'      // added by itself"),
  sc(`a Bo: Dog trained=no /h || b Mia: Cat /g || c Rex: Dog trained=yes /h`, [
    ['Only cats?', 'L0'],
    ['type(a) looks at the class.', 'a,c:d, L0'],
    ['Only trained dogs? But “trained” does not exist in Animal!', 'a,c:h, b:d, C1, L0!'],
    ['treat: “regard it as a dog”.', 'C2, L0'],
    ['Rex.', 'a:d, c:g'],
  ], ['where type(a) = Cat', 'where a.trained = true   // ✗ unknown', 'where treat(a as Dog).trained = true']),
  sc(`l Lead #7 /v || c Customer #7 /g
      k %Contact #7;status=LEAD /h`, [
    ['A lead buys something. Now it is a customer.', '-c,k'],
    ['An object cannot change its class. Never.', 'l>>c!, c:b'],
    ['Delete and create anew? Then the number is another one, and all references are lost.', 'c=Customer #9'],
    ['What can change is not a type but a STATE.', '-l,c, +k'],
    ['One field changes. That is all.', 'k.status=CUSTOMER, L0'],
  ], 'class Contact { Status status; @OneToOne CustomerProfile profile; }'),
  sc(`a only behaviour differs /v || b some more data /v || c very different data /v
      x enum with method /g || y @OneToOne details /g || z jsonb + sealed /g`, [
    ['Often you need no inheritance at all.', '-x,y,z'],
    ['Only the fee is calculated differently: an enum is enough.', 'a>>x, L0'],
    ['A few extra fields: a second table for details.', 'b>>y'],
    ['Quite different for each kind: JSON, and in Java sealed records.', 'c>>z, L1'],
  ], 'PaymentType.CARD.fee(cents)\n@JdbcTypeCode(SqlTypes.JSON) Details details;'),
  sc(`n Notification /v
      a t1 || b t2 || c t3 || d t4 || e t5 || f t6 || g t7 || h t8 || i t9 || j t10 || k t11 || l t12
      m $tables=1`, [
    ['Twelve kinds of notification, JOINED.', ''],
    ['The inbox shows only title and date.', '^n'],
    ['Nevertheless twelve joins. 13 tables!', 'a,b,c,d,e,f,g,h,i,j,k,l:b, m=13:b'],
    ['With each new kind the inbox gets slower.', '^m'],
    ['Title and date in one table, the rest as JSON.', '-a,b,c,d,e,f,g,h,i,j,k,l, m=1:g, n=Notification + jsonb:g'],
  ]),
  qa('“Which strategy would you choose?”', [['mixed lists', 'SINGLE_TABLE', 'No join. The default.'], ['many mandatory columns', 'JOINED', 'Clean, but joins.'], ['never read together', 'PER_CLASS', 'Rare.'], ['only id and date', '@MappedSuperclass', 'No type at all.']], 'And first ask: is inheritance needed here?'),
  qa('Inheritance in one table.', [['few extra columns', 'SINGLE_TABLE', 'Fast.'], ['strict columns', 'JOINED', 'Clean.'], ['only id, version', '@MappedSuperclass', 'Copying aid.'], ['only behaviour', 'enum', 'No table.'], ['kind can change', 'a status', 'An object keeps its class.']], 'Next: caches and locks.'),
];

const caching = [
  sc(`a Country IN /v || b Stock tea /h
      x $read per day=1 000 000 || y $changed per minute=100`, [
    ['Two rows, two worries.', ''],
    ['The country is read a million times and hardly ever changes.', '^a,x'],
    ['Why ask every time? Remember: a cache.', 'a:g, x=1 000 000:g'],
    ['The stock changes constantly, by several at once.', '^b,y'],
    ['There nobody may overwrite the other: a lock.', 'b:b'],
  ], 'cache what is read · lock what is changed'),
  sc(`t transaction 1 /v || c India /g || d database /g
      u transaction 2 /h || _ || n $SELECTs=0`, [
    ['First level: the notebook of the transaction.', '-c,u'],
    ['find: a SELECT.', 't>d IN?, d>>c, n=1'],
    ['Again: from the notebook.', 't>c, ^c'],
    ['A second transaction knows nothing about it.', '+u, u>d IN?, n=2:b'],
    ['It cannot be switched off, and helps only within ONE transaction.', 'L0'],
  ], 'em.find(Country.class, "IN"); em.find(Country.class, "IN");   // 1 SELECT'),
  sc(`a transaction 1 /v || c IN → India /g || d database
      b transaction 2 /h || _ || n $SELECTs=0`, [
    ['Second level: a shelf for ALL transactions.', '-c'],
    ['The first one fetches and puts it on the shelf.', 'a>d IN?, d>>c, n=1'],
    ['The second one takes it from there.', 'b>c IN?, n=1:g'],
    ['Changes through Hibernate also update the shelf.', '^c'],
    ['Changes past it, by hand in SQL? The shelf knows nothing.', 'd:b, c:b'],
    ['You must ask for it explicitly, per entity.', 'L0'],
  ], '@Entity @Cache(usage = READ_WRITE) class Country'),
  sc(`q name = India → [IN] /v || c IN → {India} /g
      d database`, [
    ['The query cache remembers: this question gave these NUMBERS.', '^q'],
    ['The objects come from the shelf.', 'q>c IN'],
    ['Somebody inserts Nepal.', 'd:h'],
    ['Now ALL remembered questions about countries are worthless.', 'q:b'],
    ['Without the shelf it even gets worse: numbers known, each object fetched singly.', 'c:b, q>d! N+1'],
    ['So only for tables that hardly ever change.', 'L0'],
  ], 'query.setHint("org.hibernate.cacheable", true)'),
  sc(`a countries /g || b tariffs /g || c stock /b || e balances /b
      s cache /v`, [
    ['What may go on the shelf?', 'a,b,c,e:n'],
    ['Read often, changed rarely, a little old does no harm.', 'a>s, b>s, a,b:g'],
    ['Stock: wrong after one second.', 'c>s!, c:b'],
    ['Balances: never.', 'e>s!, e:b'],
    ['And always with an expiry and a maximum size.', 's:g'],
  ]),
  sc(`a A /v || s $pieces=10 || b B /h`, [
    ['Ten pieces. A and B open the same article.', 's>a 10, s>b 10, a=A sees 10, b=B sees 10'],
    ['A sells 3 and saves 7.', 'a>s 7, s=7'],
    ['B sells 2. He still has the 10 on the screen: 8.', 'b>s! 8, s=8:b'],
    ['5 would be right. A’s sale has disappeared.', '^s'],
    ['No error, no message. That is called lost update.', 'L0!'],
  ], 'update Counter set pieces=? where id=?   -- nobody checks the old value'),
  sc(`a A: version 0 /v || s 10|v0 /g || b B: version 0 /h`, [
    ['Each row gets a number. Both have read version 0.', ''],
    ['A saves: “if it is still 0”. It fits, and becomes 1.', 'a>s v0?, s0=7, s1=v1'],
    ['B: “if it is still 0”.', 'b>s! v0?'],
    ['It is 1. Zero rows changed!', 's1:b, b:b, L0'],
    ['OptimisticLockException: B learns about it instead of overwriting.', '^b'],
    ['Nobody had to wait. One field is enough.', 's:g'],
  ], 'update Stock set pieces=?, version=? where id=? and version=?'),
  sc(`b B /b || s 7|v1 /g || r right: 5 /g`, [
    ['Conflict. What now?', '-r'],
    ['Not simply the same once more: his 8 would still be wrong.', 'b>s! 8 again'],
    ['Transaction finished, notebook useless. So a new one.', 'b=B (new):h'],
    ['Load again: 7.', 's>b 7 v1'],
    ['Calculate again: 7 − 2 = 5. Save.', 'b>s 5, s0=5, s1=v2, +r'],
    ['If a person is typing: show them, status 409.', 'L0'],
  ], 'if (dto.version() != entity.getVersion()) throw new OptimisticLockException();'),
  sc(`a A /v || s row 1 /g || b B /h`, [
    ['The other way: lock the door beforehand.', ''],
    ['A reads WITH a lock.', 'a>s for update, s=row 1 🔒 A:h, L0'],
    ['B has to wait outside.', 'b>s! waits, b:d'],
    ['A is finished: commit.', 'a:g, s=row 1:g'],
    ['Now B. He reads the new value.', 'b>s, b:h, s=row 1 🔒 B:h'],
    ['With nowait B gets an error at once instead of waiting.', 'L1'],
  ], 'select … from Stock where id=? for update\n… for update nowait'),
  sc(`a rarely collide /v || b often, complex /h || c only a counter /g
      x @Version /g || y PESSIMISTIC_WRITE /h || z one UPDATE /g`, [
    ['How often do they really collide?', '-x,y,z'],
    ['Rarely: nobody waits, now and then one repeats. The standard.', 'a>>x'],
    ['Often, and with much calculation: lock.', 'b>>y'],
    ['Only plus or minus: let the database calculate.', 'c>>z, L0'],
    ['The simplest solution is often the best.', '^z'],
  ], 'update Stock s set s.pieces = s.pieces - :n where s.id = :id and s.pieces >= :n'),
  sc(`o %Order v0;total=900;limit=1000 /v || a A: +80 /h || b B: +90 /g`, [
    ['At most 1,000. There are 900.', ''],
    ['A: 980, fits. B: 990, fits.', 'a>o, b>o'],
    ['Both insert a line of their OWN. No row collides.', '^a,b'],
    ['1,070. The rule is broken, @Version noticed nothing!', 'o.total=1070:b'],
    ['So with every line also turn the number of the order.', 'o.total=980, b:b, L0'],
    ['Now they collide where they should.', '^b'],
  ], 'em.find(Order.class, id, LockModeType.OPTIMISTIC_FORCE_INCREMENT)'),
  sc(`a job 1 || b job 2 || c job 3 || d job 4
      x worker A /v || y worker B /h || z worker C /g`, [
    ['Jobs in a table, three workers.', ''],
    ['A takes the first.', 'x>a, a:v'],
    ['With a plain lock B would wait for the same one.', 'y>a! 🔒'],
    ['SKIP LOCKED: what is locked is passed over.', 'y>b, b:h'],
    ['C as well.', 'z>c, c:g, L0'],
    ['A work queue without any extra software.', '^d'],
  ], 'select … for update skip locked'),
  qa('“Optimistic or pessimistic?”', [['optimistic', 'check when saving', 'Nobody waits.'], ['pessimistic', 'lock when reading', 'Others wait.'], ['Does synchronized help?', 'only one JVM', 'The second server knows nothing.'], ['READ COMMITTED enough?', 'no', 'Lost update is possible.']], 'And for counters: pieces = pieces − 2.'),
  qa('Caches and locks.', [['reference data', 'cache + expiry', 'Countries.'], ['forms', '@Version', '409 on a conflict.'], ['counters', 'atomic UPDATE', 'With a condition.'], ['much competition', 'FOR UPDATE + limit', 'Never wait for ever.'], ['work queue', 'SKIP LOCKED', 'Pass over.']], 'Next: making Hibernate fast.'),
];

const speed = [
  sc(`a SEQUENCE single~620 /b
      b SEQUENCE + batch 25~44 /g
      n $statements=103`, [
    ['“Hibernate is slow.” Save 100 rows.', '-b'],
    ['Without a setting: 103 statements.', '^a'],
    ['With one line of configuration: 7.', '+b, n=7:g, L0'],
    ['Usually Hibernate is not slow. It only does literally what you tell it.', 'a:d'],
  ], 'hibernate.jdbc.batch_size=25'),
  sc(`h Hibernate /v || l >log:3:420
      a SQL=debug /g || b bind=trace /g || c log_slow_query=50 /h || e show-sql /b`, [
    ['First look, then change something.', ''],
    ['The statements …', 'a>l, l+=select … where id=?'],
    ['… and the values in them.', 'b>l, l+=binding (1) ← 42'],
    ['In production only the slow ones: over 50 ms.', 'c>l, l+=slow: 312 ms select …'],
    ['show-sql goes past the logging. Leave it.', '^e'],
  ], 'logging.level.org.hibernate.SQL=debug'),
  sc(`a 1–25 /v || b 26–50 /v || c 51–75 /v || e 76–100 /v
      d database /g || n $trips=0`, [
    ['A hundred INSERTs.', ''],
    ['Collected into packets of 25.', '^a,b,c,e'],
    ['One …', 'a>d, a:g, n=1'], ['… two, three, four trips.', 'b>d, c>d, e>d, b,c,e:g, n=4:g'],
    ['Only equal statements fit into a packet. So sort them.', 'L1'],
  ], 'hibernate.jdbc.batch_size=50\nhibernate.order_inserts=true\nhibernate.order_updates=true'),
  sc(`a 1st /v || b 2nd /v || c 3rd /v || d database /g
      n $statements=0`, [
    ['The same setting. But id = IDENTITY.', ''],
    ['Hibernate needs the number AT ONCE. The database assigns it only on insert.', 'a>d, d>a id 1, n=1'],
    ['So each one must travel alone.', 'b>d, d>b id 2, c>d, d>c id 3, n=3'],
    ['100 rows, 100 statements. Without any warning, batching is off.', 'n=100:b, L0!'],
    ['With SEQUENCE the numbers are there beforehand.', 'n=7:g, C1, L0'],
  ], ['GenerationType.IDENTITY   // no insert batching', 'GenerationType.SEQUENCE']),
  sc(`m $in the notebook=0 || d database /g
      b #1 … 25 → send → empty → 26 … 50 → send → empty /v`, [
    ['100,000 rows in a loop. The notebook gets fuller and fuller.', 'm=100 000:b, -b'],
    ['Memory, and each flush compares all of them.', '^m'],
    ['In the rhythm of the packets: after 25 …', 'm=25:h, +b'],
    ['… flush: off with them …', 'd:h, L1'],
    ['… clear: notebook empty.', 'm=0:g, d:g, L2'],
    ['It always stays thin.', '^b'],
  ], 'if (i % 25 == 24) {\n  em.flush();\n  em.clear();\n}'),
  sc(`a load 100~250 /b || b change 100~250 /b || c send 100~250 /b
      u one UPDATE~250 /g || n $statements=101`, [
    ['Set a field in 100 rows.', '-u'],
    ['Load, change, write back. 101 statements.', '^a,b,c'],
    ['Why do the rows have to come to you at all?', 'a,b,c:d'],
    ['One sentence to the database.', '+u, n=1:g, L0'],
    ['No callbacks, no @Version, notebook out of date: afterwards clear().', 'L0!'],
  ], 'em.createQuery("update BySequence set v = 2").executeUpdate()'),
  sc(`a photos /d || b comparing /d || c cascades /d || e notebook /d
      s StatelessSession /g || d database /g`, [
    ['For a pure import you need none of these.', 'a,b,c,e:h, -s'],
    ['StatelessSession: only the mapping remains.', 'a,b,c,e:d, +s'],
    ['insert means insert. Now, immediately.', 's>d insert, L0'],
    ['Nothing piles up in memory.', '^s'],
    ['But: change a field without update()? Nobody notices.', 'L0!'],
  ], 'sf.inStatelessTransaction(ss -> { ss.insert(p); … ss.update(p); });'),
  sc(`d a million rows /g || b 100 /v || j Java /v
      m $in memory=0`, [
    ['Read a lot, change nothing.', '-b'],
    ['Do not hold everything, but let it flow: 100 at a time.', 'd>>b, m=100, L0'],
    ['Process, let go.', 'b>j, m=0'],
    ['The next hundred.', 'd>b, m=100:g'],
    ['readOnly: no photos, half the memory.', 'L1'],
    ['Close the stream: try (…)!', 'L0'],
  ], 'try (var rows = query.setFetchSize(100).getResultStream()) { … }\n@Transactional(readOnly = true)'),
  sc(`a set a=? b=? n=?~300 /v || b set n=?~300 /g`, [
    ['Only n has changed. Why does it write everything?', '-b, ^a'],
    ['One text for all cases: prepared once, collected in packets.', 'a:g'],
    ['@DynamicUpdate: only what has changed. But many different texts.', '+b, b:h, L0'],
    ['Worth it with very wide tables, or if columns have expensive indexes.', '^b'],
    ['Otherwise leave the default.', 'a:g, b:d'],
  ], '@Entity @DynamicUpdate class Dynamic'),
  sc(`c Order.class /v || p build plugin /h || o Order.class + memory /g`, [
    ['A plugin rewrites your classes during the build.', '-o, c>p, p>>o'],
    ['Setters now note: “n changed”. No photo needed any more.', '^o, L0'],
    ['Single fields can be LAZY: the large PDF only when needed.', 'L1'],
    ['And @OneToOne can really be lazy.', '^o'],
    ['But the class in the running program is no longer the one you wrote.', 'p:h'],
  ], '<enableDirtyTracking>true</enableDirtyTracking>\n<enableLazyInitialization>true</enableLazyInitialization>'),
  sc(`a javax.* /b || b jakarta.* /g
      c read by name /b || d read by position /g
      e one sequence /b || f Customer_SEQ step 50 /g`, [
    ['Hibernate 6: a new engine. What do you notice?', '-b,d,f'],
    ['Other package names.', 'a>>b'],
    ['Results are read by position: faster.', 'c>>d'],
    ['Each entity has a sequence of its own, in steps of 50.', 'e>>f, L0'],
    ['When switching, exactly this is missing: “relation customer_seq does not exist”.', 'L0!'],
  ], 'create sequence Customer_SEQ start with 1 increment by 50'),
  sc(`a save || b update || c load || d get
      e persist /g || f merge /g || g getReference /g || h find /g`, [
    ['Hibernate 7 tidies up. The old names are gone.', '-e,f,g,h'],
    ['save is called persist.', 'a>>e, a:d'], ['update is called merge.', 'b>>f, b:d'],
    ['load and get: getReference and find.', 'c>>g, d>>h, c,d:d'],
    ['Records as embeddables, and a transaction in one line.', 'L0'],
  ], 'emf.runInTransaction(em -> em.persist(customer));'),
  sc(`a $round trips=30 000 || t $time=minutes
      s step 1: transactions~240 || u step 2: no SELECT~240 || w step 3: batch~240`, [
    ['Import 10,000 articles: save() in a loop, without a transaction.', 'a=30 000:b, t=minutes:b, -s,u,w'],
    ['Each: SELECT, INSERT, COMMIT. Three trips.', '^a'],
    ['One transaction per 1,000 rows: the commits disappear.', '+s, s:g, a=20 010:h'],
    ['Say “is new”: the SELECT disappears.', '+u, u:g, a=10 010:h'],
    ['Packets of 50: 200 trips.', '+w, w:g, a=210:g, t=about 1 s:g'],
    ['Three settings, no new hardware.', '^s,u,w'],
  ]),
  qa('Fast with Hibernate.', [['many inserts', 'SEQUENCE + batch', 'And flush + clear.'], ['same change for many', 'one UPDATE', 'Bulk.'], ['import', 'StatelessSession', 'Nothing piles up.'], ['lists', 'projection', 'No entities.'], ['large result', 'stream, readOnly', 'Let it flow.']], 'Measure first. Then change one thing.'),
];

export default {
  'jpa-entities': lesson([Qn, 'JPA and Hibernate', 'The minimum', 'Names and columns', 'Enums', 'Embeddables', 'Converters', 'Generated ids', 'Reading the log', 'Composite keys', 'equals and hashCode', 'Who owns the schema?', I, R], entities),
  'persistence-context': lesson([Qn, 'What it is', 'Four states', 'persist', 'Dirty checking', 'Flush', 'Flush or commit?', 'merge', 'Order of statements', 'detach, clear, refresh', 'How long does it live?', 'Rapid-fire', 'Accidental writes', R], context),
  'relationships': lesson([Qn, 'Owning side', 'Helper methods', '@ManyToOne', 'getReference', 'One direction', '@ManyToMany', 'List or Set?', 'Join entity', '@OneToOne', 'Order in the list', 'Going round in circles', I, R], relations),
  'cascade-orphan-fetch': lesson(['Two questions', 'Cascade types', 'Transient reference', 'orphanRemoval', 'The immortal child', 'Who deletes?', 'LAZY and proxies', 'EAGER', 'LazyInitializationException', 'The right cure', 'Proxies in equals', 'Rapid-fire', 'Aggregates', R], cascade),
  'n-plus-one': lesson([Qn, 'Where the time goes', 'Finding it', 'join fetch', 'Entity graphs', 'Batch fetching', 'DTO projection', 'EAGER is no cure', 'Paging', 'Two collections', 'Which cure?', 'A real case', I, R], nplus),
  'querying': lesson([Qn, 'JPQL', 'Parameters', 'Projections', 'One result', 'Offset paging', 'Keyset paging', 'Criteria API', 'HQL', 'Native SQL', 'Bulk updates', 'When is it checked?', I, R], querying),
  'inheritance-mapping': lesson([Qn, 'SINGLE_TABLE', 'NOT NULL', 'JOINED', 'TABLE_PER_CLASS', 'Comparison', '@MappedSuperclass', 'Polymorphic queries', 'type() and treat()', 'Changing the type', 'Alternatives', 'Twelve kinds of notification', I, R], inherit),
  'caching-locking': lesson([Qn, 'First level', 'Second level', 'Query cache', 'What to cache?', 'Lost update', '@Version', 'After the conflict', 'Pessimistic locks', 'Which one?', 'Aggregates', 'SKIP LOCKED', I, R], caching),
  'hibernate-performance': lesson([Qn, 'Seeing the SQL', 'Batching', 'IDENTITY', 'A loop with many rows', 'Bulk statements', 'StatelessSession', 'Reading a lot', '@DynamicUpdate', 'Bytecode enhancement', 'Hibernate 6', 'Hibernate 7', 'An import', R], speed),
};

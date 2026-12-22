<callout icon="" color="blue_bg">
<b>In one line.</b> OOP puts data and the code that protects it into one object, and lets different objects answer the same call in their own way.
</callout>

## Class and object

A <b>class</b> is the plan. An <b>object</b> is the house built from it. One plan, many houses, each with its own colour.

```java
class Account {
  private int balance;                 // state

  Account(int opening) {               // constructor: first valid state
    if (opening < 0) throw new IllegalArgumentException("below zero");
    this.balance = opening;
  }

  void withdraw(int amount) {          // behaviour
    if (amount <= 0 || amount > balance) throw new IllegalStateException("not possible");
    balance -= amount;
  }
}
```

## The four ideas

### Encapsulation: protect the inside

`balance` is private. The only way to change it is `withdraw`, and that checks the rules. So an account can never be below zero.

Getters and setters for every field are <b>not</b> encapsulation. If anybody can call `setBalance(-500)`, nothing is protected.

### Abstraction: hide the details

You call `payment.pay(200)`. You do not know about the bank's API, retries or signatures. You see <b>what</b> it does and not <b>how</b>.

| Abstraction | Encapsulation |
| --- | --- |
| Hides complexity | Protects data |
| Interfaces, abstract classes | `private`, methods with checks |
| Question: what do I show? | Question: who may change it? |

### Inheritance: is-a

`SavingsAccount extends Account`. It gets everything and can add interest. Use it only if "a savings account <b>is an</b> account" is always true.

### Polymorphism: one call, many behaviours

```java
interface Payment { void pay(int amount); }

class CardPayment implements Payment {
  public void pay(int amount) { System.out.println("card " + amount); }
}
class UpiPayment implements Payment {
  public void pay(int amount) { System.out.println("upi " + amount); }
}

void checkout(Payment p) { p.pay(200); }   // works for every payment type
```

`checkout` never changes when you add a new type. This is the most useful of the four.

## Overloading and overriding

| | Overloading | Overriding |
| --- | --- | --- |
| Where | Same class (usually) | Parent and child |
| Parameters | Different | Same |
| Chosen | When compiled (static) | When it runs (dynamic) |
| By | The types of the arguments | The real object |

```java
class Animal { void sound() { System.out.println("..."); } }
class Cat extends Animal {
  @Override void sound() { System.out.println("meow"); }
}

Animal a = new Cat();
a.sound();            // meow: the real object decides
```

What cannot be overridden in Java: `static` (it is only hidden), `private` and `final` methods, and constructors.

How does it work inside? Each class has a <b>vtable</b>, a list of its methods. The object points to the table of its real class, so the call finds the right one with one extra step.

## Interface or abstract class

| | Interface | Abstract class |
| --- | --- | --- |
| Is | A contract | A half-finished class |
| Fields | Only constants | Yes |
| Constructor | No | Yes |
| How many | A class can have many | One parent in Java |
| Use for | An ability: Comparable, Payment | A family with common code |

Since Java 8 an interface can have `default` methods, but still no state of its own.

## The diamond problem

B and C both extend A and both change `hello()`. D extends B and C. Which `hello()` does D get?

- Java does not allow two parent classes. With two interfaces that have the same default method, the compiler makes you choose.
- C++ allows it. `virtual` inheritance keeps one copy of A.
- Python uses a fixed order, the <b>MRO</b>.

## Composition over inheritance

You need notifications by email or SMS, normal or urgent, with or without a log. With inheritance: 2 × 2 × 2 = 8 classes. With composition: a `Notification` that <b>has a</b> channel, a priority and a logger. Three small parts.

| Relation | Example | When the owner is gone |
| --- | --- | --- |
| Association | Teacher and student | Both live on |
| Aggregation | Team has players | Players live on |
| Composition | House has rooms | Rooms are gone too |

Use inheritance when the child can stand in for the parent <b>everywhere</b>. Else use composition.

## Coupling and cohesion

- <b>Cohesion</b>: things in one class belong together. You want it <b>high</b>.
- <b>Coupling</b>: how much classes depend on each other. You want it <b>low</b>.

## Java details they like to ask

- `==` compares references. `equals` compares content, if the class defines it.
- If you override `equals`, override `hashCode`. Equal objects must have equal hash codes, or a `HashMap` cannot find them.
- `String` is <b>immutable</b>. This makes it safe to share between threads and as a map key.
- `final` class: no children. `final` method: no overriding. `final` variable: assigned once.
- <b>Shallow copy</b>: the inner objects are shared. <b>Deep copy</b>: they are copied too.

## The same in JavaScript

You may be asked to explain it in your own language.

- `class` in JavaScript is a nicer way to write <b>prototypes</b>. An object looks for a method in itself, then in its prototype, and so on.
- Private fields use `#balance`.
- There is no overloading. The last function with a name wins, so check the arguments or use an object.
- TypeScript adds `interface`, `abstract` and `private`. They exist only for the compiler, while `#field` is private when it runs too.

## Interview questions

<details>
<summary>What are the four pillars of OOP?</summary>

Encapsulation protects state behind methods. Abstraction shows what an object does and hides how. Inheritance lets a class reuse and extend another. Polymorphism lets the same call run different code depending on the real object.
</details>

<details>
<summary>What is the difference between abstraction and encapsulation?</summary>

Abstraction is about design: which simple view to show. Encapsulation is about protection: keep data private and control changes. An interface gives abstraction, private fields give encapsulation.
</details>

<details>
<summary>Why composition over inheritance?</summary>

Inheritance ties the child to the parent's details, and many combinations give too many classes. With composition, parts are small, can be tested alone and can be changed while the program runs.
</details>

<details>
<summary>Can you override a static method?</summary>

No. Static methods belong to the class and are chosen at compile time. A child can define the same one, but that is method hiding.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Protect data | Encapsulation |
| Hide how | Abstraction |
| Overriding chosen | At run time, by the real object |
| Several "can do" | Interfaces |
| equals changed? | Change hashCode too |

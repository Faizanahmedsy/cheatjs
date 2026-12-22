<callout icon="" color="blue_bg">
<b>In one line.</b> SOLID is five rules that keep a change small: one new class, not edits in ten files.
</callout>

## Start with bad code

```java
class OrderService {
  void checkout(Order order, String type) {
    if (type.equals("card")) { /* call the card API */ }
    else if (type.equals("upi")) { /* call the UPI API */ }

    MySqlDatabase db = new MySqlDatabase();
    db.save(order);

    /* build an HTML email and send it */
  }
}
```

It works. But a new payment type, another database or a new email text all change <b>this</b> class, and you cannot test it without a real database.

## S: single responsibility

<b>A class should have one reason to change.</b>

Here there are three: payment, storage and email. Split them: `PaymentMethod`, `OrderRepository`, `Notifier`.

It does not mean "one method per class". Ask: <b>who</b> would ask for this change? If the answer is two different teams, split.

## O: open for extension, closed for change

<b>Add new behaviour with new code, not by editing old code.</b>

```java
interface PaymentMethod { void pay(int amount); }

class UpiPayment implements PaymentMethod {
  public void pay(int amount) { /* ... */ }
}
```

Wallet payments? Write `WalletPayment`. The checkout code stays the same, so it cannot break.

Clue in old code: a long `if-else` or `switch` on a type.

## L: Liskov substitution

<b>A child must work everywhere the parent works.</b>

The famous wrong example:

```java
class Rectangle {
  protected int w, h;
  void setWidth(int w) { this.w = w; }
  void setHeight(int h) { this.h = h; }
  int area() { return w * h; }
}
class Square extends Rectangle {
  void setWidth(int w) { this.w = w; this.h = w; }
  void setHeight(int h) { this.w = h; this.h = h; }
}

void test(Rectangle r) {
  r.setWidth(5);
  r.setHeight(4);
  // expects 20. A Square gives 16
}
```

In maths a square is a rectangle. In code it is not, because it breaks a promise: width and height can be set separately.

Clues: a child that throws "not supported", or code that asks `if (x instanceof Penguin)`.

## I: interface segregation

<b>Many small interfaces are better than one big one.</b>

```java
// bad: a simple printer must also "implement" scan and fax
interface Machine { void print(); void scan(); void fax(); }

// good
interface Printer { void print(); }
interface Scanner { void scan(); }
```

In React it is the same idea: do not pass the whole `user` to a component that shows only the name.

## D: dependency inversion

<b>Depend on an interface, not on a concrete class.</b>

```java
class OrderService {
  private final OrderRepository repo;
  private final PaymentMethod payment;

  OrderService(OrderRepository repo, PaymentMethod payment) {
    this.repo = repo;
    this.payment = payment;
  }

  void checkout(Order order) {
    payment.pay(order.total());
    repo.save(order);
  }
}
```

The parts come from outside: this is <b>dependency injection</b>. In a test you pass a fake repository. The service does not know if it is MySQL or a list in memory.

Three words that people mix:

- <b>Dependency inversion</b>: the principle.
- <b>Dependency injection</b>: a technique, giving the parts from outside.
- <b>Inversion of control</b>: the framework calls your code, such as Spring or NestJS.

## Other rules you may hear

- <b>DRY</b>: do not repeat <b>knowledge</b>. Two pieces of code that look alike but change for different reasons can stay separate.
- <b>KISS</b>: keep it simple.
- <b>YAGNI</b>: do not build what you do not need yet.
- <b>Law of Demeter</b>: talk to your friends, not to friends of friends. `order.getCustomer().getAddress().getCity()` knows too much.

## When not to use SOLID

An interface with only one implementation, which will never have another, is just an extra file. SOLID pays off where things <b>change</b> or where you need <b>tests</b>. Saying this shows experience.

## Interview questions

<details>
<summary>Explain open/closed with an example from your work.</summary>

Name a place with several types, such as payment methods, export formats or notification channels. Say that each type is a class behind one interface, and that adding one did not change the old code.
</details>

<details>
<summary>How do you see that Liskov is broken?</summary>

A child throws "not supported", does nothing in a method, or needs a special check in the caller. The Square and Rectangle example shows it well.
</details>

<details>
<summary>What is the difference between dependency inversion and dependency injection?</summary>

Inversion is the principle: high-level code depends on an abstraction. Injection is a way to do it: the concrete object is passed in, usually in the constructor.
</details>

<details>
<summary>Which SOLID principle helps testing the most?</summary>

Dependency inversion, because you can pass a fake in place of a database or a network client.
</details>

## Cheat card

| Letter | Say | Bad sign |
| --- | --- | --- |
| S | One reason to change | "and" in the class description |
| O | Add, do not edit | `switch` on a type |
| L | Child fits as parent | "not supported" exception |
| I | Small interfaces | Empty methods |
| D | Depend on interfaces | `new Database()` inside a service |

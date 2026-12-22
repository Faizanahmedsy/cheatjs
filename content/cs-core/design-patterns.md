<callout icon="" color="blue_bg">
<b>In one line.</b> A design pattern is a known answer to a problem that comes back. In interviews about nine of them matter.
</callout>

## Three groups

- <b>Creational</b>: how objects are made. Singleton, Factory, Builder.
- <b>Structural</b>: how objects fit together. Adapter, Decorator, Facade, Proxy.
- <b>Behavioural</b>: how objects work together. Strategy, Observer, State.

Learn the <b>problem</b> of each. If you know the problem, the name comes by itself.

## Strategy: change the way

<b>Problem</b>: a long `if-else` picks one of several ways to do the same job.

```js
const pricing = {
  normal: (total) => total,
  festival: (total) => total * 0.8,
  member: (total) => total - 100,
};

function finalPrice(total, plan) {
  return pricing[plan](total);
}

console.log(finalPrice(1000, "festival")); // 800
```

In JavaScript a strategy is often just a function. <b>Seen in</b>: sort with a compare function, payment types, login providers.

## Factory: one place that creates

<b>Problem</b>: the code that uses an object should not know which class to create.

```js
class EmailSender { send(text) { return "email: " + text; } }
class SmsSender { send(text) { return "sms: " + text; } }

function createSender(type) {
  if (type === "email") return new EmailSender();
  if (type === "sms") return new SmsSender();
  throw new Error("unknown sender " + type);
}
```

Factory and Strategy often go together: the factory chooses which strategy to create.

<b>Abstract factory</b> creates a whole <b>family</b>, such as buttons and menus for light and for dark mode.

## Singleton: only one

<b>Problem</b>: there must be exactly one, such as a connection pool or the configuration.

```java
class Config {
  private static volatile Config instance;
  private Config() {}

  static Config get() {
    if (instance == null) {
      synchronized (Config.class) {
        if (instance == null) instance = new Config();
      }
    }
    return instance;
  }
}
```

This is <b>double-checked locking</b>. Without `volatile`, another thread could see a half-built object. In Java an `enum` with one value is simpler. In Node.js, a module that exports an object is loaded once, so it acts as a singleton inside one process.

<b>The bad side</b>: it is a global variable. It hides what a class needs and makes tests hard. Prefer creating one object at the start and passing it in.

## Observer: tell everyone

<b>Problem</b>: when something changes, many others must react, and you do not want to know them all.

```js
class Shop {
  #listeners = new Set();
  subscribe(fn) {
    this.#listeners.add(fn);
    return () => this.#listeners.delete(fn);   // so they can leave
  }
  orderPlaced(order) {
    for (const fn of this.#listeners) fn(order);
  }
}
```

<b>Seen in</b>: DOM events, Redux, Node's `EventEmitter`. If listeners never leave, you get a memory leak.

<b>Pub/sub</b> is the big brother: a broker such as Kafka or SNS stands in the middle, so the two sides do not know each other at all.

## Decorator: wrap and add

<b>Problem</b>: add a feature without changing the class and without a child class for each mix.

```js
const withLog = (fn) => (...args) => {
  console.log("called with", args);
  return fn(...args);
};

const add = (a, b) => a + b;
console.log(withLog(add)(2, 3)); // 5
```

<b>Seen in</b>: Express middleware, higher-order components, Java's `BufferedReader(new FileReader(...))`.

## Adapter: make two shapes fit

<b>Problem</b>: your code expects one interface, and a library has another.

```js
class OldGateway { makePayment(paise) { return "paid " + paise + " paise"; } }

class GatewayAdapter {
  constructor(old) { this.old = old; }
  pay(rupees) { return this.old.makePayment(rupees * 100); }
}

console.log(new GatewayAdapter(new OldGateway()).pay(50)); // paid 5000 paise
```

It is a travel plug. A good use at work: put your own small interface in front of every outside service, so changing the provider changes one file.

## Facade, Proxy, Adapter, Decorator

They all wrap something, so interviewers ask for the difference.

| Pattern | Why it wraps |
| --- | --- |
| Adapter | To <b>change the shape</b> |
| Decorator | To <b>add</b> a feature, same shape |
| Proxy | To <b>control access</b>, same shape: cache, lazy loading, permission |
| Facade | To give <b>one simple door</b> to a big system |

## Builder: many optional parts

<b>Problem</b>: a constructor with ten parameters, and nobody knows what `null, null, true` means.

```java
Pizza p = new Pizza.Builder("medium").cheese().olives().build();
```

In JavaScript an options object does the same: `createPizza({ size: "medium", cheese: true })`.

## State: behaviour follows the state

<b>Problem</b>: `if (status === "paid")` is in every method.

An order can be New, Paid, Shipped or Cancelled. Each state is an object that knows what is allowed. `Shipped.cancel()` says no, `New.cancel()` says yes.

It looks like Strategy. The difference: with Strategy the <b>caller</b> chooses the way. With State the object <b>moves by itself</b> from one state to the next.

## Which pattern?

| You hear | Say |
| --- | --- |
| "Several ways to calculate" | Strategy |
| "Create the right one by type" | Factory |
| "Notify others when it changes" | Observer |
| "Add logging, caching, retries" | Decorator |
| "Work with an old or outside system" | Adapter |
| "Only one in the whole app" | Singleton, and name the bad side |
| "Order goes through steps" | State |

## Common mistakes

- Using a pattern because you know it. First the problem, then the pattern.
- Too many: a small feature with a factory, a builder and three interfaces.
- Learning only definitions. Always have one example from your own code.

## Interview questions

<details>
<summary>How do you make a singleton thread-safe?</summary>

In Java, use an enum, or a static holder class, or double-checked locking with a volatile field. The simplest is to create it when the class is loaded.
</details>

<details>
<summary>What is the difference between Strategy and State?</summary>

Both put behaviour in separate objects. In Strategy the client chooses the algorithm, and the strategies do not know each other. In State the object changes its own state, and the states know which one comes next.
</details>

<details>
<summary>Which patterns have you used in React?</summary>

Observer in state libraries, Strategy through function props, Decorator through higher-order components, Provider for dependency injection with Context, and Facade in custom hooks that hide several calls.
</details>

<details>
<summary>Why is Singleton sometimes called an anti-pattern?</summary>

It is hidden global state. Tests influence each other, dependencies are not visible, and with several servers there is one per server and not one in total.
</details>

## Cheat card

| Pattern | In four words |
| --- | --- |
| Strategy | Swap the algorithm |
| Factory | Creates the right one |
| Observer | Tell all listeners |
| Decorator | Wrap, add, same shape |
| Adapter | Make shapes fit |
| Proxy | Control the access |
| Facade | One simple door |
| Builder | Build step by step |
| State | Behaviour follows state |

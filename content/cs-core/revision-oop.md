<callout icon="" color="blue_bg">
<b>In one line.</b> OOP, SOLID, patterns and low-level design on one page for the evening before the interview. Cover the right side and say it aloud.
</callout>

## The four ideas

| Idea | One line | Example |
| --- | --- | --- |
| Encapsulation | Protect data behind methods | Private `balance`, `withdraw()` checks |
| Abstraction | Show what, hide how | `payment.pay()` |
| Inheritance | Is-a | SavingsAccount is an Account |
| Polymorphism | Same call, different action | Card and UPI both `pay()` |

## SOLID

| Letter | Rule | Bad sign |
| --- | --- | --- |
| S | One reason to change | One class does three jobs |
| O | Add, do not edit | `switch` on a type |
| L | Child fits as parent | "Not supported" |
| I | Small interfaces | Empty methods |
| D | Depend on interfaces | `new Database()` inside a service |

## Differences

| A | B | The difference |
| --- | --- | --- |
| Overloading | Overriding | Compile time, other parameters / run time, same signature |
| Interface | Abstract class | Contract, many / shared code, one parent |
| Aggregation | Composition | Part lives on / part dies too |
| `==` | `equals` | Same object / same content |
| Shallow | Deep copy | Shares inner objects / copies them |
| Strategy | State | Caller chooses / object moves itself |
| Adapter | Decorator | Changes the shape / adds a feature |
| Proxy | Facade | Controls access / one simple door |
| Dependency inversion | Injection | The principle / the technique |

## Patterns by problem

| Problem | Pattern |
| --- | --- |
| Long if-else on the way to do something | Strategy |
| Create the right class by type | Factory |
| Many must react to a change | Observer |
| Add logging, cache, retry | Decorator |
| A library with another shape | Adapter |
| Only one | Singleton |
| Many optional parts | Builder |
| Status with rules | State |

## Low-level design in seven steps

Ask → find objects → give jobs → connect → find what changes → code the main path → check two users at once

## Ten quick questions

1. Which pillar protects data? <b>Encapsulation.</b>
2. Who decides in overriding? <b>The real object.</b>
3. Can static methods be overridden? <b>No, only hidden.</b>
4. `equals` changed: what else? <b>`hashCode`.</b>
5. The classic Liskov example? <b>Square and Rectangle.</b>
6. What is the diamond problem? <b>Two parents with the same method.</b>
7. Why composition? <b>Loose, testable, can change while running.</b>
8. The bad side of Singleton? <b>Hidden global state, hard to test.</b>
9. How do you store money? <b>As whole paise.</b>
10. High cohesion or low? <b>High cohesion, low coupling.</b>

Test yourself: [OOP quiz](/interview-quiz?topic=oop).

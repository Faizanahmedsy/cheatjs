<callout icon="" color="blue_bg">
<b>In one line.</b> In a low-level design round you turn a small idea, such as a parking lot, into classes in about 45 minutes. A clear method matters more than a perfect answer.
</callout>

## The method

| Step | Minutes | What you do |
| --- | --- | --- |
| 1. Ask | 5 | What must it do? What is out? How big? |
| 2. Find the objects | 5 | Nouns become classes |
| 3. Give them jobs | 5 | Verbs become methods. One job each |
| 4. Connect | 5 | Has-a, is-a, one to many |
| 5. Find what changes | 5 | Put an interface there |
| 6. Code the main path | 15 | One use case from start to end |
| 7. Check | 5 | Two people at once? Errors? New feature? |

Step 5 is where patterns come in. Ask: "What will the product manager want to change next month?"

## Full example: a parking lot

### 1. Ask

- Which vehicles? Bike, car, truck.
- Several floors? Yes.
- How is the price calculated? By the hour, different for each type.
- Several entrances at the same time? Yes.
- Reservations and monthly passes? Not now.

### 2 and 3. Objects and jobs

| Class | Job |
| --- | --- |
| `Vehicle` | Number and type |
| `Spot` | Knows its size, can be taken or freed |
| `Floor` | Finds a free spot |
| `Ticket` | Vehicle, spot, time of entry |
| `PricingStrategy` | Calculates the price |
| `ParkingLot` | Enter and leave |

### 5. What will change?

- The <b>price</b>: weekend, first 15 minutes free. → <b>Strategy</b>.
- <b>How a spot is chosen</b>: nearest to the gate, or fill floor by floor. → Strategy too.
- New <b>vehicle types</b>: electric cars with a charger. → A size on the spot, and not a class for each vehicle.

### 6. Code

```js
const SIZE = { bike: 1, car: 2, truck: 3 };

class Spot {
  #vehicle = null;
  constructor(id, size) { this.id = id; this.size = size; }
  fits(vehicle) { return this.#vehicle === null && this.size >= SIZE[vehicle.type]; }
  park(vehicle) {
    if (!this.fits(vehicle)) throw new Error("spot not available");
    this.#vehicle = vehicle;
  }
  free() { this.#vehicle = null; }
}

class HourlyPricing {
  #rates = { bike: 10, car: 30, truck: 60 };
  price(ticket, now) {
    const hours = Math.max(1, Math.ceil((now - ticket.enteredAt) / 3600000));
    return hours * this.#rates[ticket.vehicle.type];
  }
}

class ParkingLot {
  #tickets = new Map();
  #nextId = 1;
  constructor(spots, pricing) { this.spots = spots; this.pricing = pricing; }

  enter(vehicle, now) {
    const spot = this.spots
      .filter((s) => s.fits(vehicle))
      .sort((a, b) => a.size - b.size)[0];      // the smallest one that fits
    if (!spot) return null;                     // full
    spot.park(vehicle);
    const ticket = { id: this.#nextId++, vehicle, spot, enteredAt: now };
    this.#tickets.set(ticket.id, ticket);
    return ticket;
  }

  leave(ticketId, now) {
    const ticket = this.#tickets.get(ticketId);
    if (!ticket) throw new Error("unknown ticket");
    const amount = this.pricing.price(ticket, now);
    ticket.spot.free();
    this.#tickets.delete(ticketId);
    return amount;
  }
}

const lot = new ParkingLot([new Spot("A1", 1), new Spot("A2", 2)], new HourlyPricing());
const t = lot.enter({ number: "GJ01", type: "car" }, 0);
console.log(t.spot.id, lot.leave(t.id, 2.5 * 3600000)); // A2 90
```

2.5 hours count as 3 hours, and 3 × 30 = 90.

### 7. Check

<b>Two cars, one spot, two gates.</b> In one process, use a lock around "find and take". With several servers, let the database decide:

```sql
UPDATE spot SET vehicle = 'GJ01'
WHERE id = 'A2' AND vehicle IS NULL;
```

If it changed 0 rows, someone was faster: try the next spot.

<b>Faster search.</b> `filter` looks at all spots. Keep a list of free spots for each size, or a heap ordered by the distance to the gate.

<b>New feature.</b> Weekend price? A new `WeekendPricing` class. `ParkingLot` does not change. Say this aloud: it is the open/closed principle.

## Four more designs in short

### Splitwise

- Classes: `User`, `Group`, `Expense`, `Balance`.
- What changes: how to split. Equal, exact or percent → <b>Strategy</b>.
- The interesting part: simplify debts. Calculate a net amount for each person, then match the biggest debtor with the biggest creditor.
- Store money as whole <b>paise</b>, never as a decimal number. Decide who gets the last paisa of 100 ÷ 3.

### Elevator

- Classes: `Elevator`, `Request`, `Controller`.
- Each elevator has a <b>State</b>: idle, going up, going down, door open.
- What changes: which elevator comes → <b>Strategy</b>.
- Move like the SCAN method: finish all stops in one direction, then turn.

### Tic-tac-toe

- Classes: `Board`, `Player`, `Game`.
- Do not check the whole board after each move. Keep a count for each row, column and diagonal: +1 for X, −1 for O. If a count reaches n or −n, that player wins. O(1) for each move.

### LRU cache

A hash map for finding, and a doubly linked list for the order. Get and put are both O(1). In JavaScript, a `Map` remembers the order in which keys were added, so a short version works:

```js
class LRUCache {
  #map = new Map();
  constructor(limit) { this.limit = limit; }
  get(key) {
    if (!this.#map.has(key)) return -1;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);          // now it is the newest
    return value;
  }
  put(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.limit) this.#map.delete(this.#map.keys().next().value);
  }
}

const cache = new LRUCache(2);
cache.put("a", 1); cache.put("b", 2); cache.get("a"); cache.put("c", 3);
console.log(cache.get("b"), cache.get("a")); // -1 1
```

Be ready to write the linked list version too, because many interviewers ask for it.

## UML in one minute

You only need boxes and four kinds of lines:

- Empty triangle: extends or implements.
- Filled diamond: composition, the part dies with the whole.
- Empty diamond: aggregation, the part lives on.
- Simple line: they know each other.

## What interviewers look at

- Did you <b>ask</b> before coding?
- Does each class have one job?
- Is the main path <b>complete and working</b>?
- Can you add a feature without changing everything?
- Did you think about two users at the same time?

## Common mistakes

- Starting with code.
- One `Manager` class that does everything.
- A class for each vehicle type, with no difference in behaviour.
- Ten classes and no working path at the end.

## Interview questions

<details>
<summary>What is the difference between low-level and high-level design?</summary>

High-level design is about services, databases, queues and scale. Low-level design is about classes, methods and patterns inside one service.
</details>

<details>
<summary>How do you start when you do not know the domain?</summary>

I ask for one normal use case from start to end and write it in five or six sentences. The nouns give me classes and the verbs give me methods.
</details>

<details>
<summary>Where would you use an interface in a parking lot?</summary>

Where I expect change: the price and the way a spot is chosen. Not for the ticket or the floor, because there will be only one kind.
</details>

## Practice list

Do these on paper, 45 minutes each: parking lot, Splitwise, elevator, snake and ladder, movie ticket booking, vending machine, logger with levels, rate limiter, notification service, in-memory file system.

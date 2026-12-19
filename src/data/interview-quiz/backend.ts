import type { Question } from "./types";
import { ALL, FRESHER_3S, SERVICE3_PRODUCT, opts } from "./helpers";

const questions: readonly Question[] = [
  {
    id: "backend-rest-001",
    topic: "backend",
    subtopic: "REST and HTTP semantics",
    roles: FRESHER_3S,
    difficulty: "easy",
    question: "Which HTTP method is both safe (does not change data) and idempotent?",
    options: opts("POST", "PUT", "DELETE", "GET"),
    correctOptionId: "d",
    hint: "Safe means reading only. Which method is for reading?",
    explanation: {
      shortAnswer: "`GET` is safe and idempotent. `PUT` and `DELETE` are idempotent but not safe. `POST` is neither.",
      simple:
        "Looking at a menu (GET) changes nothing, and you can look as many times as you want. Pressing a lift button twice (like PUT or DELETE) leaves the same result as pressing once, but it did change something. Ordering food again (POST) gives you a second meal.",
      technical:
        "Safe methods (GET, HEAD, OPTIONS) are meant to have no side effects on the server. Idempotent methods (GET, HEAD, OPTIONS, PUT, DELETE) give the same server state after one call or many identical calls. `POST` is neither, so a retry may create a duplicate; use an idempotency key for payments. `PATCH` is not guaranteed idempotent. These are conventions in the HTTP spec (RFC 9110), your code must follow them.",
      wrongReasons: {
        a: "`POST` usually creates something, so repeating it can create duplicates. It is neither safe nor idempotent.",
        b: "`PUT` replaces a resource, so repeating it gives the same state (idempotent) but it does change data, so it is not safe.",
        c: "`DELETE` removes a resource and calling it again leaves it removed (idempotent) but it is not safe.",
      },
      interviewLine:
        "Safe means no side effects, idempotent means repeating the call leaves the same state. GET is both. PUT and DELETE are idempotent but not safe. POST is neither, so for payments I add an idempotency key so a retry does not double charge.",
      trap: "Follow-up: \"Is DELETE idempotent if the second call returns 404?\" Yes, idempotency is about server state, not the status code.",
    },
    tags: ["http", "rest", "idempotency"],
  },
];

export default questions;

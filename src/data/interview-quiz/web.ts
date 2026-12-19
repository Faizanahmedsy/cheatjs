import type { Question } from "./types";
import { ALL, FRESHER, FRESHER_3S, PRODUCT, SERVICE3, SERVICE3_PRODUCT, opts, topicQ } from "./helpers";

const q = topicQ("web");

const questions: readonly Question[] = [
  {
    id: "web-cors-001",
    topic: "web",
    subtopic: "CORS",
    roles: ALL,
    difficulty: "medium",
    question: "Your frontend on `app.example.com` calls an API on `api.example.com` and the browser blocks it with a CORS error. Where is the fix?",
    options: opts(
      "In the frontend code: add `mode: 'no-cors'` to the fetch call.",
      "On the API server: send the right `Access-Control-Allow-Origin` header (and handle the preflight `OPTIONS` request).",
      "In the browser settings of every user.",
      "In the DNS records of the domain.",
    ),
    correctOptionId: "b",
    hint: "Who decides which websites may read the response: the page, the browser, or the server that owns the data?",
    explanation: {
      shortAnswer: "The server that owns the data must allow the origin with CORS response headers.",
      simple:
        "The browser is a security guard at the door of your house. When another website's script knocks and asks for your data, the guard asks the house owner (the API): \"Is this visitor allowed?\" If the owner does not say yes in writing (the headers), the guard blocks the visitor.",
      technical:
        "Different subdomains are different origins (scheme, host, port). The browser sends the request (with an `Origin` header) and refuses to expose the response to the page unless the server replies with `Access-Control-Allow-Origin` matching the origin. For non-simple requests (custom headers, JSON content type, methods like PUT) the browser first sends a preflight `OPTIONS` request and the server must answer with `Access-Control-Allow-Methods` and `Access-Control-Allow-Headers`. With cookies you also need `Access-Control-Allow-Credentials: true` and a specific origin, never `*`. CORS protects browser users, it is not server-to-server security.",
      wrongReasons: {
        a: "`no-cors` does not bypass anything. It gives you an opaque response you cannot read.",
        c: "Changing settings for every user is not a solution, and normal users should not weaken browser security.",
        d: "DNS only maps names to IP addresses. It has no say in CORS.",
      },
      code: {
        language: "http",
        caption: "Preflight and the response that fixes it",
        code: `OPTIONS /orders HTTP/1.1
Origin: https://app.example.com
Access-Control-Request-Method: PUT

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, PUT
Access-Control-Allow-Headers: Content-Type`,
      },
      interviewLine:
        "CORS is enforced by the browser, but allowed by the server. The API must send Access-Control-Allow-Origin for my frontend origin and answer the preflight OPTIONS request. I never use a star together with credentials, and CORS is not a replacement for authentication.",
      trap: "Follow-up: \"Does CORS stop curl or a malicious server from calling your API?\" No. CORS only restricts what browser scripts can read, so you still need authentication.",
    },
    tags: ["cors", "browser", "http"],
  },
];

export default questions;

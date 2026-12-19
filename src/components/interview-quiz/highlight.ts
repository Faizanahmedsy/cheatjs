/** Tiny, dependency-free highlighter for the short snippets in the quiz (JS, TS, TSX, SQL, JSON, bash, HTTP). */

export type TokenKind = "kw" | "str" | "num" | "com" | "fn" | "ty" | "pun" | "plain";
export interface Token {
  text: string;
  kind: TokenKind;
}

const JS_KW = new Set(
  "async await break case catch class const continue default delete do else enum export extends false finally for from function if implements import in instanceof interface let new null of private protected public readonly return static super switch this throw true try type typeof undefined var void while yield as satisfies keyof infer is declare abstract namespace unique".split(" "),
);
const SQL_KW = new Set(
  "select from where group by order having limit offset insert into values update set delete create table index unique primary key foreign references join inner left right outer full on as and or not null is in exists between like distinct union all case when then else end begin commit rollback transaction isolation level read committed repeatable serializable explain analyze with over partition desc asc count sum avg min max default constraint alter add column drop view".split(" "),
);
const BASH_KW = new Set("if then else fi for do done while case esac function export echo cd ls cat curl git npm pnpm docker run exec".split(" "));
const HTTP_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS", "HTTP"]);

const COMMENTS = {
  c: "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/",
  sql: "--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/",
  hash: "#[^\\n]*",
  none: "(?!)",
} as const;
const STR = "(\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'|`(?:\\\\.|[^`\\\\])*`)";
const NUM = "(\\b\\d[\\d_.]*\\b)";
const REST = "(\\s+)|([^\\w\\s])";
/** Words may contain "-" only in HTTP headers and bash flags, never in code (a-b is a subtraction). */
const re = (comment: string, word: string) => new RegExp(`(${comment})|${STR}|${NUM}|(${word})|${REST}`, "g");
const CODE_WORD = "[A-Za-z_$][\\w$]*";
const DASH_WORD = "-{0,2}[A-Za-z_$][\\w$-]*";

export function tokenize(code: string, language: string): Token[] {
  const out: Token[] = [];
  const lang = language.toLowerCase();
  const sql = lang === "sql";
  const bash = lang === "bash";
  const http = lang === "http";
  const json = lang === "json";
  const plainText = lang === "text";
  if (plainText) return [{ text: code, kind: "plain" }];
  const TOKEN_RE = re(sql ? COMMENTS.sql : bash ? COMMENTS.hash : http || json ? COMMENTS.none : COMMENTS.c, http || bash ? DASH_WORD : CODE_WORD);
  let m: RegExpExecArray | null;
  while ((m = TOKEN_RE.exec(code))) {
    const [text, comment, str, num, word, space] = m;
    if (comment) {
      out.push({ text, kind: "com" });
    } else if (str) {
      out.push({ text, kind: json && /^\s*:/.test(code.slice(m.index + text.length)) ? "ty" : "str" });
    } else if (num) {
      out.push({ text, kind: "num" });
    } else if (word) {
      const after = code.slice(m.index + text.length);
      const lower = word.toLowerCase();
      let kind: TokenKind = "plain";
      if (sql) kind = SQL_KW.has(lower) ? "kw" : /^\s*\(/.test(after) ? "fn" : "plain";
      else if (bash) kind = BASH_KW.has(word) ? "kw" : word.startsWith("-") ? "ty" : "plain";
      else if (http) kind = HTTP_METHODS.has(word) ? "kw" : /^[A-Z][\w-]*$/.test(word) && /^\s*:/.test(after) ? "ty" : "plain";
      else if (json) kind = word === "true" || word === "false" || word === "null" ? "kw" : "plain";
      else if (JS_KW.has(word)) kind = "kw";
      else if (/^\s*\(/.test(after) || /^\s*<[^>]*>\s*\(/.test(after)) kind = "fn";
      else if (/^[A-Z]/.test(word)) kind = "ty";
      out.push({ text, kind });
    } else if (space) {
      out.push({ text, kind: "plain" });
    } else {
      out.push({ text, kind: "pun" });
    }
  }
  return out;
}

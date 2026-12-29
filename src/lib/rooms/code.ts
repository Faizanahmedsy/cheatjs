/** Room codes that can be read out loud: no 0 and O, no 1, I and L. */
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 6;

export function newCode(): string {
  let code = "";
  while (code.length < CODE_LENGTH) {
    // Bytes past the last full round of letters are dropped, so every letter is equally likely.
    for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && code.length < CODE_LENGTH) code += LETTERS[b % LETTERS.length];
  }
  return code;
}

/** Accepts a typed code, with spaces or small letters, or a whole invite link. */
export function readCode(text: string): string | null {
  const fromLink = /[?&]room=([^&#\s]+)/.exec(text)?.[1] ?? text;
  const code = fromLink.toUpperCase().replace(/[\s-]/g, "");
  return code.length === CODE_LENGTH && [...code].every((c) => LETTERS.includes(c)) ? code : null;
}

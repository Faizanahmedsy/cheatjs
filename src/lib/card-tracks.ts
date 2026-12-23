/** Subjects on the flashcards page. The id is also the ?track= in links. Kept apart from the cards, so the browser does not download them twice. */
export const CARD_TRACKS = [
  { id: "dsa", label: "DSA" },
  { id: "gen-ai", label: "AI & ML" },
  { id: "system-design", label: "System Design" },
  { id: "javascript", label: "JavaScript and React" },
  { id: "cs-core", label: "CS Core" },
  { id: "aws", label: "AWS" },
] as const;

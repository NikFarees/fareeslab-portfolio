/** Guestbook: the four ink stamps a visitor can leave, and the shapes the API returns. */

export const STAMP_KINDS = ["nice", "talk", "learned", "hi"] as const;
export type StampKind = (typeof STAMP_KINDS)[number];

export const STAMPS: Record<StampKind, { big: string; small: string; label: string }> = {
  nice: { big: "Nice", small: "work", label: "Nice work" },
  talk: { big: "Let's talk", small: "open to hire", label: "Let's talk" },
  learned: { big: "Learned", small: "something", label: "Learned something" },
  hi: { big: "Hello", small: "from afar", label: "Just saying hi" },
};

export const NAME_MAX = 24;
export const NOTE_MAX = 80;
/** How long a visitor can take back their stamp. Matches remove_stamp in the database. */
export const UNDO_MINUTES = 10;

/** Stamps per page of the book. Matches guestbook_page in the database. */
export const PER_PAGE = 20;

export type PlacedStamp = { id: number; kind: StampKind; country: string | null; x: number | null; y: number | null; rot: number | null };

export type GuestNote = { name: string; body: string; country: string | null; at: string };

export type GuestbookData = {
  counts: Partial<Record<StampKind, number>>;
  countries: number;
  /** The page being shown (1 is the oldest) and how many there are. */
  page: number;
  pages: number;
  stamps: PlacedStamp[];
  notes: GuestNote[];
  /** The visitor's own country code, from the request. */
  country: string | null;
};

export const isStampKind = (k: unknown): k is StampKind =>
  typeof k === "string" && (STAMP_KINDS as readonly string[]).includes(k);

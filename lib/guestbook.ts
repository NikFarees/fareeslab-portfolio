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

export type GuestNote = { name: string; body: string; country: string | null; at: string };

export type GuestbookData = {
  counts: Partial<Record<StampKind, number>>;
  countries: number;
  recent: { kind: StampKind; country: string | null }[];
  notes: GuestNote[];
  /** The visitor's own country code, from the request. */
  country: string | null;
};

export const isStampKind = (k: unknown): k is StampKind =>
  typeof k === "string" && (STAMP_KINDS as readonly string[]).includes(k);

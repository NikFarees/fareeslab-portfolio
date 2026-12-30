/** Guestbook: stamp designs, limits, and the shapes the API returns. */

/** Matches stamps_shape_check in the database: add a shape there first. */
export const SHAPES = ["circle", "rect", "oval", "hex", "ticket", "heart", "star", "bubble"] as const;
export type Shape = (typeof SHAPES)[number];
export const SHAPE_LABELS: Record<Shape, string> = { circle: "Round", rect: "Square", oval: "Oval", hex: "Hexagon", ticket: "Ticket", heart: "Heart", star: "Star", bubble: "Speech bubble" };

export const INKS = {
  wine: "#7E1F33",
  teal: "#1F5C5A",
  navy: "#23407A",
  amber: "#8A5A12",
  ink: "#2A0E15",
  plum: "#5B3A7A",
  green: "#3F6B2A",
} as const;
export type Ink = keyof typeof INKS;
export const INK_NAMES = Object.keys(INKS) as Ink[];

export const TOP_MAX = 14;
export const BOTTOM_MAX = 16;
export const NAME_MAX = 24;
export const NOTE_MAX = 80;

/** How long a visitor can take back their stamp. Matches remove_stamp in the database. */
export const UNDO_MINUTES = 10;

/** Stamps per page of the book. Matches guestbook_page in the database. */
export const PER_PAGE = 20;

export type Design = { shape: Shape; color: Ink; top: string; bottom: string };
export type Preset = Design & { id: string };

/** "{cc}" becomes the visitor's country code. */
export const PRESETS: Preset[] = [
  { id: "nice", shape: "circle", color: "wine", top: "Nice", bottom: "work" },
  { id: "talk", shape: "rect", color: "teal", top: "Let's talk", bottom: "open to hire" },
  { id: "learned", shape: "oval", color: "navy", top: "Learned", bottom: "something" },
  { id: "hi", shape: "circle", color: "amber", top: "Hello", bottom: "from {cc}" },
  { id: "visa", shape: "rect", color: "wine", top: "Visa", bottom: "granted" },
  { id: "cleared", shape: "ticket", color: "navy", top: "Cleared", bottom: "for takeoff" },
  { id: "approved", shape: "oval", color: "green", top: "Approved", bottom: "by a visitor" },
  { id: "saved", shape: "hex", color: "teal", top: "Saved", bottom: "for later" },
  { id: "recruiter", shape: "rect", color: "ink", top: "Recruiter", bottom: "was here" },
  { id: "dev", shape: "hex", color: "plum", top: "Fellow", bottom: "dev" },
  { id: "kopi", shape: "circle", color: "amber", top: "Kopi", bottom: "break" },
  { id: "tehtarik", shape: "oval", color: "amber", top: "Teh tarik", bottom: "on me" },
  { id: "hire", shape: "circle", color: "green", top: "Hire", bottom: "Nik" },
  { id: "cool", shape: "hex", color: "wine", top: "Cool", bottom: "build" },
  { id: "clean", shape: "rect", color: "navy", top: "Clean", bottom: "code" },
  { id: "ship", shape: "ticket", color: "teal", top: "Ship", bottom: "it" },
  { id: "coffee", shape: "oval", color: "ink", top: "Coffee", bottom: "chat soon" },
  { id: "inspired", shape: "oval", color: "plum", top: "Inspired", bottom: "me" },
  { id: "student", shape: "circle", color: "plum", top: "Student", bottom: "says hi" },
  { id: "salam", shape: "circle", color: "green", top: "Salam", bottom: "from {cc}" },
  { id: "entry", shape: "ticket", color: "wine", top: "Entry", bottom: "stamped" },
  { id: "passing", shape: "oval", color: "teal", top: "Just", bottom: "passing by" },
  { id: "wow", shape: "hex", color: "amber", top: "Wow", bottom: "just wow" },
  { id: "keepgoing", shape: "ticket", color: "green", top: "Keep", bottom: "going" },
  { id: "love", shape: "heart", color: "wine", top: "Love", bottom: "this site" },
  { id: "muchlove", shape: "heart", color: "plum", top: "Much love", bottom: "from {cc}" },
  { id: "goldstar", shape: "star", color: "amber", top: "Gold star", bottom: "for you" },
  { id: "superb", shape: "star", color: "navy", top: "Superb", bottom: "top marks" },
  { id: "hey", shape: "bubble", color: "teal", top: "Hey Nik", bottom: "nice to meet you" },
  { id: "boleh", shape: "bubble", color: "green", top: "Boleh", bottom: "lah" },
];

export const presetById = (id: string) => PRESETS.find((p) => p.id === id);

/** Fill in the country for presets like "Hello from {cc}". */
export const withCountry = (text: string, country: string | null) => text.replace("{cc}", country ?? "afar");

/** The stamp this note's visitor pressed, if it is still in the book. */
export type NoteStamp = Pick<PlacedStamp, "id" | "kind" | "shape" | "color" | "top" | "bottom" | "country">;
export type GuestNote = { name: string; body: string; country: string | null; at: string; stamp?: NoteStamp | null };

export type PlacedStamp = {
  id: number;
  kind: string;
  shape: Shape | null;
  color: Ink | null;
  top: string | null;
  bottom: string | null;
  country: string | null;
  x: number | null;
  y: number | null;
  rot: number | null;
};

/** The design to draw for a saved stamp. Stamps from before custom designs only have a preset id. */
export function designOf(s: Pick<PlacedStamp, "kind" | "shape" | "color" | "top" | "bottom" | "country">): Design {
  const p = presetById(s.kind) ?? PRESETS[0];
  return {
    shape: s.shape ?? p.shape,
    color: s.color ?? p.color,
    top: s.top ?? p.top,
    bottom: s.bottom ?? withCountry(p.bottom, s.country),
  };
}

export type GuestbookData = {
  counts: Record<string, number>;
  countries: number;
  /** The page being shown (1 is the oldest) and how many there are. */
  page: number;
  pages: number;
  stamps: PlacedStamp[];
  notes: GuestNote[];
  noteCount: number;
  /** The visitor's own country code, from the request. */
  country: string | null;
};

export const isShape = (v: unknown): v is Shape => typeof v === "string" && (SHAPES as readonly string[]).includes(v);
export const isInk = (v: unknown): v is Ink => typeof v === "string" && v in INKS;

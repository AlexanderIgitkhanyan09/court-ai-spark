import dinamoPhoto from "@/assets/courts/dinamo.jpg";
import mikaPhoto from "@/assets/courts/mika.jpg";
import olympavanPhoto from "@/assets/courts/olympavan.jpg";
import rauPhoto from "@/assets/courts/rau.jpg";
import type { L } from "@/i18n";
import { bookingKey } from "@/lib/bookings";
import type { Lang } from "@/lib/prefs";

/** A free-licensed photo of the real venue, credited the way its licence asks. */
export type Photo = {
  src: string;
  author: string;
  license: string;
  /** the file's page on Wikimedia Commons */
  url: string;
};

export type CourtKind = "arena" | "hall";

export type Court = {
  id: string;
  name: L;
  city: L;
  /** empty when the venue is simply "in Yerevan" */
  district: L;
  kind: CourtKind;
  price: number;
  rating: number;
  reviews: number;
  /** null when no free photo of the venue exists; a court drawing stands in */
  photo: Photo | null;
  tags: L[];
  /** start times of open one-hour slots tonight, "HH:MM" */
  slots: string[];
  /** the same for tomorrow, when more of the day is still free */
  slotsTomorrow: string[];
  /** opening hours, whole hours */
  opens: number;
  closes: number;
  camera: boolean;
};

const YEREVAN: L = { en: "Yerevan", hy: "Երևան", ru: "Ереван" };
const NO_DISTRICT: L = { en: "", hy: "", ru: "" };
const SHENGAVIT: L = { en: "Shengavit", hy: "Շենգավիթ", ru: "Шенгавит" };

const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;

const T = {
  nationalTeam: { en: "National team hall", hy: "Հավաքականի դահլիճ", ru: "Зал сборной" },
  lockers: { en: "Locker rooms", hy: "Հանդերձարաններ", ru: "Раздевалки" },
  seating: { en: "Arena seating", hy: "Տրիբունաներ", ru: "Трибуны" },
  parking: { en: "Parking", hy: "Ավտոկայանատեղի", ru: "Парковка" },
  hardwood: { en: "Hardwood", hy: "Փայտե հատակ", ru: "Паркет" },
  showers: { en: "Showers", hy: "Ցնցուղներ", ru: "Душевые" },
  university: { en: "University hall", hy: "Համալսարանական դահլիճ", ru: "Университетский зал" },
  quietMornings: { en: "Quiet mornings", hy: "Հանգիստ առավոտներ", ru: "Тихие утра" },
  twoCourts: {
    en: "Two full courts",
    hy: "Երկու լրիվ խաղադաշտ",
    ru: "Две полноразмерные площадки",
  },
  hoops: { en: "Training hoops", hy: "Մարզողական օղակներ", ru: "Тренировочные кольца" },
} satisfies Record<string, L>;

export const courts: Court[] = [
  {
    id: "c1",
    name: { en: "Olympavan", hy: "Օլիմպավան", ru: "Олимпаван" },
    city: YEREVAN,
    district: { en: "Davtashen", hy: "Դավթաշեն", ru: "Давташен" },
    kind: "hall",
    price: 20000,
    rating: 4.9,
    reviews: 212,
    photo: {
      src: olympavanPhoto,
      author: "Preacher lad",
      license: "CC BY-SA 4.0",
      url: commons("Olympavan (3).jpg"),
    },
    tags: [T.nationalTeam, T.lockers],
    slots: ["09:00", "17:00", "19:00", "21:00"],
    slotsTomorrow: ["08:00", "12:00", "16:00", "18:00", "20:00", "22:00"],
    opens: 8,
    closes: 23,
    camera: true,
  },
  {
    id: "c2",
    name: { en: "Mika Sports Arena", hy: "«Միկա» արենա", ru: "Мика Арена" },
    city: YEREVAN,
    district: SHENGAVIT,
    kind: "arena",
    price: 18000,
    rating: 4.8,
    reviews: 184,
    photo: {
      src: mikaPhoto,
      author: "Preacher lad",
      license: "CC BY-SA 4.0",
      url: commons("Mika Arena, Yerevan.jpg"),
    },
    tags: [T.seating, T.parking],
    slots: ["10:00", "18:00", "20:30"],
    slotsTomorrow: ["09:00", "13:00", "17:00", "19:30", "21:00"],
    opens: 9,
    closes: 23,
    camera: true,
  },
  {
    id: "c3",
    name: { en: "Dinamo Sports Arena", hy: "«Դինամո» արենա", ru: "Арена «Динамо»" },
    city: YEREVAN,
    district: NO_DISTRICT,
    kind: "arena",
    price: 15000,
    rating: 4.6,
    reviews: 150,
    photo: {
      src: dinamoPhoto,
      author: "23artashes",
      license: "CC BY-SA 4.0",
      url: commons("Dinamo Sports Arena, Yerevan 06.jpg"),
    },
    tags: [T.hardwood, T.showers],
    slots: ["08:00", "16:00", "19:30"],
    slotsTomorrow: ["08:00", "10:00", "15:00", "18:00", "20:30"],
    opens: 8,
    closes: 22,
    camera: false,
  },
  {
    id: "c4",
    name: {
      en: "Russian-Armenian University hall",
      hy: "Հայ-ռուսական համալսարանի դահլիճ",
      ru: "Зал Российско-Армянского университета",
    },
    city: YEREVAN,
    district: { en: "Hovsep Emin St.", hy: "Հովսեփ Էմինի փ.", ru: "ул. Овсепа Эмина" },
    kind: "hall",
    price: 12000,
    rating: 4.5,
    reviews: 87,
    photo: {
      src: rauPhoto,
      author: "Chaojoker",
      license: "CC BY-SA 3.0",
      url: commons("Սլավոնական բասկետբոլ.JPG"),
    },
    tags: [T.university, T.quietMornings],
    slots: ["11:00", "17:30", "20:00"],
    slotsTomorrow: ["09:00", "12:30", "16:00", "19:00", "21:00"],
    opens: 9,
    closes: 22,
    camera: false,
  },
  {
    id: "c5",
    name: {
      en: "Grand Sport Basketball Complex",
      hy: "«Գրանդ Սպորտ» բասկետբոլային համալիր",
      ru: "Баскетбольный комплекс «Гранд Спорт»",
    },
    city: YEREVAN,
    district: SHENGAVIT,
    kind: "hall",
    price: 14000,
    rating: 4.7,
    reviews: 121,
    photo: null,
    tags: [T.twoCourts, T.hoops],
    slots: ["15:00", "18:00", "21:00"],
    slotsTomorrow: ["10:00", "14:00", "17:00", "19:00", "22:00"],
    opens: 10,
    closes: 23,
    camera: true,
  },
];

/** "Davtashen, Yerevan", or just "Yerevan" when the venue has no district. */
export const place = (c: Court, lang: Lang) =>
  [c.district[lang], c.city[lang]].filter(Boolean).join(", ");

export const courtById = (id: string) => courts.find((c) => c.id === id)!;

/** camera tracking add-on, per hour */
export const CAMERA_FEE = 2000;

export const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

export type Day = "tonight" | "tomorrow";

export const slotsFor = (c: Court, day: Day) => (day === "tonight" ? c.slots : c.slotsTomorrow);

/** An hour that has already started tonight can no longer be booked. */
export const hasStarted = (slot: string, day: Day, now: number | null) =>
  day === "tonight" && now !== null && toMinutes(slot) <= now;

/** Hours still free to book: not started, and not already booked by the player. */
export const openSlots = (
  c: Court,
  day: Day,
  now: number | null,
  mine: ReadonlySet<string> = new Set(),
) =>
  slotsFor(c, day).filter((s) => !hasStarted(s, day, now) && !mine.has(bookingKey(c.id, day, s)));

export const addHour = (t: string) => {
  const m = toMinutes(t) + 60;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

import type { L } from "@/i18n";
import type { Lang } from "@/lib/prefs";

export type RegionId =
  | "yerevan"
  | "shirak"
  | "lori"
  | "tavush"
  | "aragatsotn"
  | "kotayk"
  | "gegharkunik"
  | "armavir"
  | "ararat"
  | "vayots-dzor"
  | "syunik";

export const regions: {
  id: RegionId;
  name: L;
  points: string;
  courts: number;
  players: number;
  avgAccuracy: number;
}[] = [
  {
    id: "shirak",
    name: { en: "Shirak", hy: "Շիրակ", ru: "Ширак" },
    points: "20,20 90,10 100,80 60,110 20,100",
    courts: 9,
    players: 640,
    avgAccuracy: 47,
  },
  {
    id: "lori",
    name: { en: "Lori", hy: "Լոռի", ru: "Лори" },
    points: "90,10 170,15 175,70 130,90 100,80",
    courts: 8,
    players: 590,
    avgAccuracy: 46,
  },
  {
    id: "tavush",
    name: { en: "Tavush", hy: "Տավուշ", ru: "Тавуш" },
    points: "170,15 240,30 250,90 200,110 175,70",
    courts: 4,
    players: 260,
    avgAccuracy: 43,
  },
  {
    id: "aragatsotn",
    name: { en: "Aragatsotn", hy: "Արագածոտն", ru: "Арагацотн" },
    points: "20,100 60,110 100,80 130,90 125,150 80,165 35,150",
    courts: 3,
    players: 180,
    avgAccuracy: 41,
  },
  {
    id: "kotayk",
    name: { en: "Kotayk", hy: "Կոտայք", ru: "Котайк" },
    points: "130,90 175,70 185,130 160,165 135,160 125,150",
    courts: 7,
    players: 470,
    avgAccuracy: 45,
  },
  {
    id: "gegharkunik",
    name: { en: "Gegharkunik", hy: "Գեղարքունիք", ru: "Гегаркуник" },
    points: "175,70 200,110 250,90 270,150 250,210 200,220 185,130",
    courts: 4,
    players: 290,
    avgAccuracy: 42,
  },
  {
    id: "yerevan",
    name: { en: "Yerevan", hy: "Երևան", ru: "Ереван" },
    points: "125,150 135,160 140,180 120,185 112,165",
    courts: 48,
    players: 4120,
    avgAccuracy: 52,
  },
  {
    id: "armavir",
    name: { en: "Armavir", hy: "Արմավիր", ru: "Армавир" },
    points: "35,150 80,165 112,165 120,185 95,205 40,195",
    courts: 5,
    players: 340,
    avgAccuracy: 44,
  },
  {
    id: "ararat",
    name: { en: "Ararat", hy: "Արարատ", ru: "Арарат" },
    points: "120,185 140,180 135,160 160,165 185,180 175,230 130,240 95,205",
    courts: 5,
    players: 310,
    avgAccuracy: 43,
  },
  {
    id: "vayots-dzor",
    name: { en: "Vayots Dzor", hy: "Վայոց ձոր", ru: "Вайоц Дзор" },
    points: "185,130 200,220 250,210 245,255 180,255 175,230 185,180 160,165",
    courts: 2,
    players: 90,
    avgAccuracy: 40,
  },
  {
    id: "syunik",
    name: { en: "Syunik", hy: "Սյունիք", ru: "Сюник" },
    points: "180,255 245,255 250,210 270,240 265,330 240,390 215,380 205,300",
    courts: 6,
    players: 380,
    avgAccuracy: 45,
  },
];

export const regionName = (id: RegionId, lang: Lang) =>
  regions.find((r) => r.id === id)!.name[lang];

export type Player = { id: string; name: L; region: RegionId; points: number; games: number };

export const players: Player[] = [
  {
    id: "p1",
    name: { en: "Alexander Igitkhanyan", hy: "Ալեքսանդր Իգիթխանյան", ru: "Александр Игитханян" },
    region: "yerevan",
    points: 3120,
    games: 126,
  },
  {
    id: "p2",
    name: { en: "Aram Petrosyan", hy: "Արամ Պետրոսյան", ru: "Арам Петросян" },
    region: "yerevan",
    points: 2840,
    games: 112,
  },
  {
    id: "p3",
    name: { en: "Davit Hakobyan", hy: "Դավիթ Հակոբյան", ru: "Давит Акопян" },
    region: "yerevan",
    points: 2715,
    games: 98,
  },
  {
    id: "p4",
    name: { en: "Narek Sargsyan", hy: "Նարեկ Սարգսյան", ru: "Нарек Саргсян" },
    region: "shirak",
    points: 2650,
    games: 104,
  },
  {
    id: "p5",
    name: { en: "Levon Grigoryan", hy: "Լևոն Գրիգորյան", ru: "Левон Григорян" },
    region: "lori",
    points: 2590,
    games: 91,
  },
  {
    id: "p6",
    name: { en: "Tigran Avetisyan", hy: "Տիգրան Ավետիսյան", ru: "Тигран Аветисян" },
    region: "yerevan",
    points: 2520,
    games: 87,
  },
  {
    id: "p7",
    name: { en: "Gor Harutyunyan", hy: "Գոռ Հարությունյան", ru: "Гор Арутюнян" },
    region: "kotayk",
    points: 2440,
    games: 95,
  },
  {
    id: "p8",
    name: { en: "Hayk Mkrtchyan", hy: "Հայկ Մկրտչյան", ru: "Айк Мкртчян" },
    region: "syunik",
    points: 2380,
    games: 79,
  },
  {
    id: "p9",
    name: { en: "Armen Vardanyan", hy: "Արմեն Վարդանյան", ru: "Армен Варданян" },
    region: "shirak",
    points: 2310,
    games: 83,
  },
  {
    id: "p10",
    name: { en: "Erik Khachatryan", hy: "Էրիկ Խաչատրյան", ru: "Эрик Хачатрян" },
    region: "armavir",
    points: 2250,
    games: 76,
  },
  {
    id: "p11",
    name: { en: "Samvel Karapetyan", hy: "Սամվել Կարապետյան", ru: "Самвел Карапетян" },
    region: "ararat",
    points: 2190,
    games: 72,
  },
  {
    id: "p12",
    name: { en: "Vahe Simonyan", hy: "Վահե Սիմոնյան", ru: "Ваге Симонян" },
    region: "gegharkunik",
    points: 2120,
    games: 69,
  },
  {
    id: "p13",
    name: { en: "Arsen Manukyan", hy: "Արսեն Մանուկյան", ru: "Арсен Манукян" },
    region: "tavush",
    points: 2060,
    games: 64,
  },
  {
    id: "p14",
    name: { en: "Karen Ghazaryan", hy: "Կարեն Ղազարյան", ru: "Карен Казарян" },
    region: "lori",
    points: 2010,
    games: 70,
  },
  {
    id: "p15",
    name: { en: "Ashot Poghosyan", hy: "Աշոտ Պողոսյան", ru: "Ашот Погосян" },
    region: "aragatsotn",
    points: 1950,
    games: 58,
  },
  {
    id: "p16",
    name: { en: "Mher Abrahamyan", hy: "Մհեր Աբրահամյան", ru: "Мгер Абрамян" },
    region: "vayots-dzor",
    points: 1880,
    games: 52,
  },
  {
    id: "p17",
    name: { en: "Ruben Davtyan", hy: "Ռուբեն Դավթյան", ru: "Рубен Давтян" },
    region: "kotayk",
    points: 1840,
    games: 61,
  },
  {
    id: "p18",
    name: { en: "Edgar Stepanyan", hy: "Էդգար Ստեփանյան", ru: "Эдгар Степанян" },
    region: "syunik",
    points: 1790,
    games: 55,
  },
  {
    id: "p19",
    name: { en: "Artur Melkonyan", hy: "Արթուր Մելքոնյան", ru: "Артур Мелконян" },
    region: "gegharkunik",
    points: 1720,
    games: 49,
  },
  {
    id: "p20",
    name: { en: "Sergey Martirosyan", hy: "Սերգեյ Մարտիրոսյան", ru: "Сергей Мартиросян" },
    region: "armavir",
    points: 1680,
    games: 47,
  },
  {
    id: "p21",
    name: { en: "Vardan Galstyan", hy: "Վարդան Գալստյան", ru: "Вардан Галстян" },
    region: "ararat",
    points: 1630,
    games: 44,
  },
  {
    id: "p22",
    name: { en: "Arman Hovhannisyan", hy: "Արման Հովհաննիսյան", ru: "Арман Оганесян" },
    region: "tavush",
    points: 1570,
    games: 41,
  },
  {
    id: "p23",
    name: { en: "Gevorg Asatryan", hy: "Գևորգ Ասատրյան", ru: "Геворг Асатрян" },
    region: "aragatsotn",
    points: 1510,
    games: 39,
  },
  {
    id: "p24",
    name: { en: "Suren Babayan", hy: "Սուրեն Բաբայան", ru: "Сурен Бабаян" },
    region: "vayots-dzor",
    points: 1450,
    games: 36,
  },
];

/** The signed-in player's id in this table. */
export const ME_ID = "p1";

export const playerById = (id: string) => players.find((p) => p.id === id)!;

/** "ԱԻ", "АИ", "AI": first letters of the name in the chosen language. */
export const initials = (name: string) =>
  name
    .split(" ")
    .map((s) => s[0])
    .join("");

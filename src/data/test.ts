import type { SongSet } from "../types";
import { track } from "./track";

// MVP placeholders: the audio is borrowed from hto-zverhu, so the same tracks
// show up in more than one round until the real song list is in
const HAPPIEST_YEAR = track("gs-2", "Happiest Year", "Jaymes Young");
const PINA_COLADA = track("gs-3", "Пінаколада", "Віталій Козловський");
const EMERALD_SKY = track("gs-4", "Смарагдове небо", "Drevo");
const TURN_IT_UP = track("gs-5", "Додай гучності", "Jerry Heil");
const VASYLYNA = track("gs-6", "Василина", "DZIDZIO");
const STAR = track("gs-7", "Зірочка палай", "Аня Трінчер");
const MARSHRUTKA = track("gs-8", "Маршрутка", "Скрябін");

export const TEST_SONGS: SongSet = {
  // warm-up: everyone picks one of three options on their phone
  quiz: [
    {
      song: HAPPIEST_YEAR,
      options: ["Another Love — Tom Odell", "Happiest Year — Jaymes Young", "Someone You Loved — Lewis Capaldi"],
      correct: 1,
    },
    {
      song: VASYLYNA,
      options: ["Василина — DZIDZIO", "Я і Сара — DZIDZIO", "Обійми — Океан Ельзи"],
      correct: 0,
    },
    {
      song: STAR,
      options: ["Охрана отмєна — Jerry Heil", "Плакала — KAZKA", "Зірочка палай — Аня Трінчер"],
      correct: 2,
    },
    {
      song: MARSHRUTKA,
      options: ["Старі фотографії — Скрябін", "Маршрутка — Скрябін", "Люди як кораблі — Скрябін"],
      correct: 1,
    },
    {
      song: PINA_COLADA,
      options: ["Пінаколада — Віталій Козловський", "Тримай — Христина Соловій", "Вахтерам — Бумбокс"],
      correct: 0,
    },
  ],

  // 8 tiles, laid out in two columns
  race: [
    { title: "Барна карта", song: PINA_COLADA },
    { title: "На куражі" },
    { title: "Дорогоцінне каміння", song: EMERALD_SKY },
    { title: "Ані стоячи, ані лежачи" },
    { title: "Зроби голосніше", song: TURN_IT_UP },
    { title: "Дівчата таких люблять" },
    { title: "З Новим роком" },
    { title: "Відчуй мене без слів" },
  ],

  bid: [
    { clue: "Жіноче ім’я, яке ведучий справжнього шоу «Вгадай мелодію» виніс у назву свого хіта", song: VASYLYNA },
    { clue: "У назві цієї пісні маленьке небесне світило просять не згасати", song: STAR },
    { clue: "Пісня Скрябіна про транспорт, у якому передають за проїзд", song: MARSHRUTKA },
  ],

  final: [
    PINA_COLADA,
    MARSHRUTKA,
    TURN_IT_UP,
    VASYLYNA,
    HAPPIEST_YEAR,
    STAR,
    EMERALD_SKY,
  ],

  tiebreak: {
    clue: "Під ялинкою їй не потрібні подарунки — лише одна людина",
    song: { name: "All I Want for Christmas Is You", artist: "Mariah Carey" },
  },
};

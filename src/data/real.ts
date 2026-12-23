import type { Song, SongSet } from "../types";
import { track } from "./track";

// The show's songs. Each one's audio sits in public/audio/real as
// <file>-minus.mp3 and <file>-plus.mp3 (24-second hooks).
const real = (file: string, name: string, artist: string): Song => track(`real/${file}`, name, artist);

// warm-up
const NE_SKLADAIETSIA = real("ne-skladaietsia", "Не складається", "Макс Барських");
const BOY = real("boy", "Boy", "Кажанна");
const OOPS = real("oops", "Oops!… I Did It Again", "Britney Spears");
const RMB = real("rmb", "RMB (Ring My Bell)", "Aitch");
const YA_I_SARA = real("ya-i-sara", "Я і Сара", "DZIDZIO");
// these six come from «Хто зверху», whose audio is already in public/audio
const HAPPIEST_YEAR = track("gs-2", "Happiest Year", "Jaymes Young");
const EMERALD_SKY = track("gs-4", "Смарагдове небо", "Drevo");
const STAR = track("gs-7", "Зірочка палай", "Аня Трінчер");
const TURN_IT_UP = track("gs-5", "Додай гучності", "Jerry Heil");
const VASYLYNA = track("gs-6", "Василина", "DZIDZIO");
const MARSHRUTKA = track("gs-8", "Маршрутка", "Скрябін");

// round 1
const WHERE_IS_MY_HUSBAND = real("where-is-my-husband", "Where Is My Husband!", "RAYE");
const LOVE_AGAIN = real("love-again", "Love Again", "Dua Lipa");
const B747 = real("747", "747", "Dorofeeva");
const ENKARAPISTA = real("enkarapista", "Енкарапіста", "Drevo");
const NIMESYL = real("nimesyl", "Німесил", "Шугар");
const AFINY = real("afiny", "Афіни", "Фіїнка");
const POVILNO = real("povilno", "Повільно", "ADAM");
const FANAT = real("fanat", "Фанат", "Альона Омаргалієва");

// final
const CHERVONYI_MAK = real("chervonyi-mak", "Червоний мак", "Kolibri, Zlata Ko");
const PINAKOLADA = real("pinakolada", "Пінаколада", "Віталій Козловський");
const YAPONIIA = real("yaponiia", "Японія", "Dorofeeva");
const MARGARYTA = real("margarita", "Маргарита", "Аня Трінчер");
const A_SHCHO = real("a-shcho", "А що", "MONATIK");
const LYUDY = real("lyudy", "Люди", "Бумбокс");
const STILL_LOVING_YOU = real("still-loving-you", "Still Loving You", "Scorpions");

// round 2 is played live on the piano, so these have no audio
const live = (name: string, artist: string): Song => ({ name, artist });

export const REAL_SONGS: SongSet = {
  // warm-up: everyone picks one of three options on their phone.
  // Every option names a different song, and none names a song from a later round.
  quiz: [
    {
      song: OOPS,
      options: ["Toxic — Britney Spears", "Oops!… I Did It Again — Britney Spears", "Genie in a Bottle — Christina Aguilera"],
      correct: 1,
    },
    {
      song: VASYLYNA,
      options: ["Василина — DZIDZIO", "Червона рута — Софія Ротару", "Обійми — Океан Ельзи"],
      correct: 0,
    },
    {
      song: NE_SKLADAIETSIA,
      options: ["Плакала — KAZKA", "Стефанія — Kalush Orchestra", "Не складається — Макс Барських"],
      correct: 2,
    },
    {
      song: HAPPIEST_YEAR,
      options: ["Another Love — Tom Odell", "Happiest Year — Jaymes Young", "Someone You Loved — Lewis Capaldi"],
      correct: 1,
    },
    {
      song: BOY,
      options: ["Boy — Кажанна", "Bones — Imagine Dragons", "Bad Guy — Billie Eilish"],
      correct: 0,
    },
    {
      song: MARSHRUTKA,
      options: ["Люди як кораблі — Скрябін", "Мовчати — Скрябін і KAZKA", "Маршрутка — Скрябін"],
      correct: 2,
    },
    {
      song: RMB,
      options: ["Baby — Aitch, Ashanti", "RMB (Ring My Bell) — Aitch", "Taste (Make It Shake) — Aitch"],
      correct: 1,
    },
    {
      song: YA_I_SARA,
      options: ["Дикі танці — Руслана", "Я і Сара — DZIDZIO", "1944 — Jamala"],
      correct: 1,
    },
    {
      song: EMERALD_SKY,
      options: ["Без бою — Океан Ельзи", "Смарагдове небо — Drevo", "Teresa & Maria — alyona alyona, Jerry Heil"],
      correct: 1,
    },
    {
      song: STAR,
      options: ["Тримай — Христина Соловій", "Ой у лузі червона калина — Андрій Хливнюк", "Зірочка палай — Аня Трінчер"],
      correct: 2,
    },
    {
      song: TURN_IT_UP,
      options: ["Охрана отмєна — Jerry Heil", "Додай гучності — Jerry Heil", "Шум — Go_A"],
      correct: 1,
    },
  ],

  // 8 tiles, laid out in two columns; the title is the hint
  race: [
    { title: "Карпатська ягода", song: AFINY },
    { title: "Розшукується чоловік", song: WHERE_IS_MY_HUSBAND },
    { title: "Гореницька маршрутка", song: B747 },
    { title: "Танцююча карта", song: ENKARAPISTA },
    { title: "Гість з аптечки", song: NIMESYL },
    { title: "Закохатися вдруге", song: LOVE_AGAIN },
    { title: "Бажання зупинити мить", song: POVILNO },
    { title: "Коли симпатія переростає у захоплення", song: FANAT },
  ],

  // the host reads the clue, then the pianist plays the notes
  bid: [
    { clue: "Колискова після розриву: половина ліжка відтепер вільна", song: live("Спи собі сама", "Скрябін") },
    { clue: "Майже вишнева леді з касети 80-х", song: live("Cheri, Cheri Lady", "Modern Talking") },
    { clue: "Минулого Різдва він віддав їй серце, а вже наступного дня вона його викинула", song: live("Last Christmas", "Wham!") },
    { clue: "Кохання просять пройти перевірку на оригінальність", song: live("Якщо це не по-справжньому", "Nikow") },
    { clue: "Її коханий має морквину замість носа й дуже боїться весни", song: live("Snowman", "Sia") },
    { clue: "Instagram твоєї бабусі", song: live("Старі фотографії", "Скрябін") },
    { clue: "Три сусідні ноти, які об'їхали весь світ", song: live("Щедрик", "Микола Леонтович") },
  ],

  final: [CHERVONYI_MAK, PINAKOLADA, YAPONIIA, STILL_LOVING_YOU, LYUDY, MARGARYTA, A_SHCHO],

  // only if the two players tie after round 2; the pianist plays it, first to guess goes to the final
  tiebreak: {
    clue: "Під ялинкою їй не потрібні подарунки — лише одна людина",
    song: live("All I Want for Christmas Is You", "Mariah Carey"),
  },
};

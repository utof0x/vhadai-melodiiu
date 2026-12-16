import type { Song, SongSet } from "../types";
import { track } from "./track";

// The show's songs. Each one's audio sits in public/audio/real as
// <file>-minus.mp3 and <file>-plus.mp3 (24-second hooks).
const real = (file: string, name: string, artist: string): Song => track(`real/${file}`, name, artist);

// warm-up
const ENKARAPISTA = real("enkarapista", "Енкарапіста", "Drevo");
const BOY = real("boy", "Boy", "Кажанна");
const OOPS = real("oops", "Oops!… I Did It Again", "Britney Spears");
const RMB = real("rmb", "RMB (Ring My Bell)", "Aitch");
// these four come from «Хто зверху», whose audio is already in public/audio
const HAPPIEST_YEAR = track("gs-2", "Happiest Year", "Jaymes Young");
const TURN_IT_UP = track("gs-5", "Додай гучності", "Jerry Heil");
const VASYLYNA = track("gs-6", "Василина", "DZIDZIO");
const MARSHRUTKA = track("gs-8", "Маршрутка", "Скрябін");

// round 1
const WHERE_IS_MY_HUSBAND = real("where-is-my-husband", "Where Is My Husband!", "RAYE");
const LOVE_AGAIN = real("love-again", "Love Again", "Dua Lipa");
const B747 = real("747", "747", "Dorofeeva");
const NE_SKLADAIETSIA = real("ne-skladaietsia", "Не складається", "Макс Барських");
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
  // No option names a song from a later round, so nothing gets spoiled.
  quiz: [
    {
      song: OOPS,
      options: ["Toxic — Britney Spears", "Oops!… I Did It Again — Britney Spears", "Genie in a Bottle — Christina Aguilera"],
      correct: 1,
    },
    {
      song: VASYLYNA,
      options: ["Василина — DZIDZIO", "Я і Сара — DZIDZIO", "Обійми — Океан Ельзи"],
      correct: 0,
    },
    {
      song: ENKARAPISTA,
      options: ["Смарагдове небо — Drevo", "Стефанія — Kalush Orchestra", "Енкарапіста — Drevo"],
      correct: 2,
    },
    {
      song: HAPPIEST_YEAR,
      options: ["Another Love — Tom Odell", "Happiest Year — Jaymes Young", "Someone You Loved — Lewis Capaldi"],
      correct: 1,
    },
    {
      song: BOY,
      options: ["Boy — Кажанна", "Baby — Justin Bieber", "Boys — Charli XCX"],
      correct: 0,
    },
    {
      song: MARSHRUTKA,
      options: ["Люди як кораблі — Скрябін", "Мовчати — Скрябін і KAZKA", "Маршрутка — Скрябін"],
      correct: 2,
    },
    {
      song: RMB,
      options: ["Ring My Bell — Anita Ward", "RMB (Ring My Bell) — Aitch", "Taste (Make It Shake) — Aitch"],
      correct: 1,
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
    { title: "Про складні стосунки", song: NE_SKLADAIETSIA },
    { title: "Гість з аптечки", song: NIMESYL },
    { title: "Закохатися вдруге", song: LOVE_AGAIN },
    { title: "Бажання зупинити мить", song: POVILNO },
    { title: "Коли симпатія переростає у захоплення", song: FANAT },
  ],

  // the host reads the clue, then the pianist plays the notes
  bid: [
    { clue: "Пісня Скрябіна, у якій він бажає їй добраніч, бо відтепер вона засинатиме без нього", song: live("Спи собі сама", "Скрябін") },
    { clue: "Німецький дует 80-х двічі поспіль кличе кохану французьким «люба»", song: live("Cheri, Cheri Lady", "Modern Talking") },
    { clue: "Минулого Різдва він віддав їй серце, а вже наступного дня вона його викинула", song: live("Last Christmas", "Wham!") },
    { clue: "Пісня Nikow про почуття, у щирості яких він сумнівається, і готовність піти, якщо це лише гра", song: live("Якщо це не по-справжньому", "Nikow") },
    { clue: "Співачка, що ховає обличчя за перукою, просить свого холодного коханого не танути", song: live("Snowman", "Sia") },
    { clue: "Пісня Скрябіна про пожовклі знімки з альбому, на яких ми ще зовсім молоді", song: live("Старі фотографії", "Скрябін") },
    { clue: "Українська колядка про ластівку, яку весь світ знає як «Carol of the Bells»", song: live("Щедрик", "Микола Леонтович") },
  ],

  final: [CHERVONYI_MAK, PINAKOLADA, YAPONIIA, STILL_LOVING_YOU, LYUDY, MARGARYTA, A_SHCHO],
};

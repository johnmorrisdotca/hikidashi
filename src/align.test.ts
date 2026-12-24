import { describe, expect, it, vi } from "vitest";

import {
  ALIGN_LIMITS,
  buildKanjiTest,
  type KanjiReadings,
  SEGMENT_KINDS as KINDS,
  kanjiAsWord,
  type RunReadings,
  segmentCompound,
  segmentWord,
  shareCompound,
} from "./align.ts";

/* A かん字テスト: a reading beside empty squares, the kanji written in the squares and the okurigana in brackets under them. */
describe("a word cut for a test", () => {
  it("gives the kanji its share of the reading and marks the okurigana", () => {
    expect(segmentWord("食べる", "たべる")).toEqual([
      { text: "食", kind: KINDS.kanji, reading: "た" },
      { text: "べる", kind: KINDS.okurigana, reading: "べる" },
    ]);
  });

  it("keeps kana inside a word as written, anchoring the readings on either side", () => {
    expect(segmentWord("形が合う", "かたちがあう")?.map((s) => [s.text, s.kind, s.reading])).toEqual([
      ["形", KINDS.kanji, "かたち"],
      ["が", KINDS.kana, "が"],
      ["合", KINDS.kanji, "あ"],
      ["う", KINDS.okurigana, "う"],
    ]);
    expect(segmentWord("まがり角", "まがりかど")?.map((s) => s.kind)).toEqual([KINDS.kana, KINDS.kanji]);
  });

  it("reads a katakana reading as the same reading", () => {
    expect(segmentWord("引く", "ヒく")?.[0]?.reading).toBe("ひ");
  });

  it("takes a compound whole", () => {
    expect(segmentWord("絵日記", "えにっき")).toEqual([{ text: "絵日記", kind: KINDS.kanji, reading: "えにっき" }]);
  });

  it("refuses a reading that does not fit, and a word with no kanji", () => {
    expect(segmentWord("食べる", "たべた")).toBeNull();
    expect(segmentWord("ノート", "のーと")).toBeNull();
  });
});

describe("a kanji asked on its own", () => {
  it("takes its okurigana from the dictionary's dot", () => {
    expect(kanjiAsWord("食", ["た.べる", "く.う"], ["ショク"])).toEqual({ word: "食べる", reading: "たべる" });
  });

  it("is its own word where the reading has no okurigana, passing over prefix forms", () => {
    expect(kanjiAsWord("牛", ["うし"], ["ギュウ"])).toEqual({ word: "牛", reading: "うし" });
    expect(kanjiAsWord("日", ["-び", "ひ"], ["ニチ"])).toEqual({ word: "日", reading: "ひ" });
  });

  it("falls back to the on reading, and to nothing", () => {
    expect(kanjiAsWord("門", [], ["モン"])).toEqual({ word: "門", reading: "もん" });
    expect(kanjiAsWord("々", [], [])).toBeNull();
  });
});

describe("a test", () => {
  const pool = Array.from({ length: 30 }, (_, index) => ({
    word: `${String.fromCharCode(0x4e00 + index)}`,
    reading: "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほ"[index]!,
  }));
  const words = (questions: { word: string }[]) => questions.map((question) => question.word);

  it("is the same test for the same seed, and another test for another seed", () => {
    expect(buildKanjiTest(pool, { seed: 7, count: 12 })).toEqual(buildKanjiTest(pool, { seed: 7, count: 12 }));
    expect(words(buildKanjiTest(pool, { seed: 8, count: 12 }).writing)).not.toEqual(
      words(buildKanjiTest(pool, { seed: 7, count: 12 }).writing),
    );
  });

  it("asks different words in each half while the list has enough", () => {
    const test = buildKanjiTest(pool, { seed: 3, count: 12 });
    expect([test.writing.length, test.reading.length]).toEqual([12, 12]);
    const written = new Set(words(test.writing));
    expect(words(test.reading).filter((item) => written.has(item))).toEqual([]);
  });

  it("asks a short list's words both ways rather than leave the second half short", () => {
    const test = buildKanjiTest(pool.slice(0, 15), { seed: 3, count: 12 });
    expect([test.writing.length, test.reading.length]).toEqual([12, 12]);
    expect(new Set(words(test.reading)).size).toBe(12);
    expect(buildKanjiTest(pool.slice(0, 5), { seed: 3, count: 12 }).reading).toHaveLength(5);
  });

  it("carries each question's segments for the sheet to draw", () => {
    const [question] = buildKanjiTest([{ word: "食べる", reading: "たべる" }], { seed: 1, count: 12 }).writing;
    expect(question?.segments.map((segment) => segment.kind)).toEqual([KINDS.kanji, KINDS.okurigana]);
  });
});

describe("the words a test is asked", () => {
  it("asks each word once, and leaves out one whose reading does not fit", () => {
    const test = buildKanjiTest(
      [
        { word: "会う", reading: "あう" },
        { word: "会う", reading: "あう" },
        { word: "食べる", reading: "たべた" },
        { word: "ノート", reading: "のーと" },
        { word: "電車", reading: "でんしゃ" },
      ],
      { seed: 1, count: 12 },
    );
    expect(test.writing.map((question) => question.word).sort()).toEqual(["会う", "電車"].sort());
  });

  it("asks nothing of a count below one, and nothing of an empty list", () => {
    expect(buildKanjiTest([{ word: "会う", reading: "あう" }], { seed: 1, count: 0 })).toEqual({
      writing: [],
      reading: [],
    });
    expect(buildKanjiTest([{ word: "会う", reading: "あう" }], { seed: 1, count: -3 })).toEqual({
      writing: [],
      reading: [],
    });
    expect(buildKanjiTest([], { seed: 1, count: 12 })).toEqual({ writing: [], reading: [] });
  });
});

describe("the readings a word is refused", () => {
  it("refuses an empty reading, a reading with a space or a line break in it, and a word that is empty", () => {
    expect(segmentWord("食べる", "")).toBeNull();
    expect(segmentWord("食べる", "た べる")).toBeNull();
    expect(segmentWord("食べる", "た\nべる")).toBeNull();
    expect(segmentWord("", "")).toBeNull();
  });

  it("ignores spaces round a reading", () => {
    expect(segmentWord("食べる", "  たべる \n")?.map((segment) => segment.reading)).toEqual(["た", "べる"]);
  });

  it("gives the first kanji the shortest share the rest allows", () => {
    expect(segmentWord("会う", "あう")?.[0]?.reading).toBe("あ");
    expect(segmentWord("山川", "やまがわ")).toEqual([{ text: "山川", kind: KINDS.kanji, reading: "やまがわ" }]);
    expect(segmentWord("見て見る", "みてみる")?.map((segment) => [segment.text, segment.reading])).toEqual([
      ["見", "み"],
      ["て", "て"],
      ["見", "み"],
      ["る", "る"],
    ]);
  });

  it("is given a word of several runs and a reading that fits only one way", () => {
    expect(segmentWord("入り口", "いりぐち")?.map((segment) => [segment.text, segment.kind, segment.reading])).toEqual([
      ["入", KINDS.kanji, "い"],
      ["り", KINDS.kana, "り"],
      ["口", KINDS.kanji, "ぐち"],
    ]);
  });

  it("answers in no time for a word that is nearly all one repeated kana, which a backtracking pattern would not", () => {
    const word = "亜あ".repeat(30);
    const reading = "あ".repeat(59);
    const started = Date.now();
    expect(segmentWord(word, reading)).toBeNull();
    expect(Date.now() - started).toBeLessThan(1_000);
  });

  it("refuses a word or a reading past the limits rather than searching it", () => {
    expect(segmentWord("亜".repeat(ALIGN_LIMITS.word + 1), "あ".repeat(10))).toBeNull();
    expect(segmentWord("亜", "あ".repeat(ALIGN_LIMITS.reading + 1))).toBeNull();
    expect(segmentWord("亜".repeat(ALIGN_LIMITS.word), "あ".repeat(ALIGN_LIMITS.word))).not.toBeNull();
  });

  it("refuses what is not text", () => {
    expect(segmentWord(undefined as unknown as string, "あ")).toBeNull();
    expect(segmentWord("亜", undefined as unknown as string)).toBeNull();
  });

  it("matches the long-vowel mark in a katakana word", () => {
    expect(segmentWord("車ー", "くるまー")?.at(-1)?.kind).toBe(KINDS.okurigana);
  });
});

/* Reading fixtures from KANJIDIC2, including EDRDG release 2026-347 for the partial-split regressions. */
const READINGS = new Map<string, string[]>([
  ["日", ["ニチ", "ジツ", "ひ", "-び", "-か"]],
  ["差", ["サ", "さ.す", "さ.し"]],
  ["光", ["コウ", "ひか.る", "ひかり"]],
  ["学", ["ガク", "まな.ぶ"]],
  ["校", ["コウ", "キョウ"]],
  ["時", ["ジ", "とき", "-どき"]],
  ["取", ["シュ", "と.る", "と.り", "と.り-", "とり", "-ど.り"]],
  ["引", ["イン", "ひ.く", "ひ.き", "ひ.き-", "-び.き", "ひ.ける"]],
  ["今", ["コン", "キン", "いま"]],
  ["本", ["ホン", "もと"]],
  ["陸", ["リク", "ロク", "おか"]],
  ["軍", ["グン", "いくさ"]],
  ["仙", ["セン"]],
  ["台", ["ダイ", "タイ"]],
  ["七", ["シチ", "なな"]],
  ["夕", ["セキ", "ゆう"]],
  ["祭", ["サイ", "まつ.る", "まつ.り"]],
  ["生", ["セイ", "ショウ", "なま"]],
  ["山", ["サン", "やま"]],
  ["葵", ["キ", "あおい"]],
  ["北", ["ホク", "きた"]],
  ["銀", ["ギン"]],
  ["行", ["コウ", "ギョウ", "い.く"]],
  ["髪", ["ハツ", "かみ"]],
  ["語", ["ゴ", "かた.る", "かた.らう"]],
  ["大", ["ダイ", "タイ", "おお-", "おお.きい", "-おお.いに"]],
  ["人", ["ジン", "ニン", "ひと", "-り", "-と"]],
  ["出", ["シュツ", "スイ", "で.る", "-で", "だ.す", "-だ.す", "い.でる", "い.だす"]],
  ["来", ["ライ", "タイ", "く.る", "きた.る", "きた.す", "き.たす", "き.たる", "き", "こ"]],
  [
    "上",
    [
      ...["ジョウ", "ショウ", "シャン", "うえ", "-うえ", "うわ-", "かみ", "あ.げる", "-あ.げる", "あ.がる", "-あ.がる"],
      ...["あ.がり", "-あ.がり", "のぼ.る", "のぼ.り", "のぼ.せる", "のぼ.す", "たてまつ.る"],
    ],
  ],
  ["酒", ["シュ", "さけ", "さか-"]],
  ["料", ["リョウ"]],
  ["理", ["リ", "ことわり"]],
  ["梅", ["バイ", "うめ"]],
  ["雨", ["ウ", "あめ", "あま-", "-さめ"]],
  [
    "明",
    [
      "メイ",
      "ミョウ",
      "ミン",
      "あ.かり",
      "あか.るい",
      "あか.るむ",
      "あか.らむ",
      "あき.らか",
      "あ.ける",
      "-あ.け",
      "あ.く",
      "あ.くる",
      "あ.かす",
    ],
  ],
  ["後", ["ゴ", "コウ", "のち", "うし.ろ", "うしろ", "あと", "おく.れる"]],
  ["入", ["ニュウ", "ジュ", "い.る", "-い.る", "-い.り", "い.れる", "-い.れ", "はい.る"]],
  ["相", ["ソウ", "ショウ", "あい-"]],
  ["撲", ["ボク"]],
  ["垣", ["エン", "かき"]],
  ["間", ["カン", "ケン", "あいだ", "ま", "あい"]],
  ["見", ["ケン", "み.る", "み.える", "み.せる"]],
  ["文", ["ブン", "モン", "ふみ", "あや"]],
  ["字", ["ジ", "あざ", "あざな", "-な"]],
  ["通", ["ツウ", "ツ", "とお.る", "とお.り", "-とお.り", "-どお.り", "とお.す", "とお.し", "-どお.し", "かよ.う"]],
  ["他", ["タ", "ほか"]],
  ["事", ["ジ", "ズ", "こと", "つか.う", "つか.える"]],
  ["為", ["イ", "ため", "な.る", "な.す", "す.る", "たり", "つく.る", "なり"]],
  ["替", ["タイ", "か.える", "か.え-", "か.わる"]],
  ["場", ["ジョウ", "チョウ", "ば"]],
  ["気", ["キ", "ケ", "いき", "き"]],
  ["小", ["ショウ", "ちい.さい", "こ-", "お-", "さ-"]],
  ["春", ["シュン", "はる"]],
  ["和", ["ワ", "オ", "カ", "やわ.らぐ", "やわ.らげる", "なご.む", "なご.やか", "あ.える"]],
  ["余", ["ヨ", "あま.る", "あま.り", "あま.す", "あんま.り"]],
  ["所", ["ショ", "ところ", "-ところ", "どころ", "とこ"]],
]);
const readingsOf: KanjiReadings = (kanji) => READINGS.get(kanji);

describe("a compound shared out kanji by kanji", () => {
  it("gives each kanji its share when exactly one way fits", () => {
    expect(shareCompound("日差", "ひざ", readingsOf)).toEqual(["ひ", "ざ"]);
    expect(shareCompound("取引", "とりひき", readingsOf)).toEqual(["とり", "ひき"]);
    expect(shareCompound("出来上", "できあ", readingsOf)).toEqual(["で", "き", "あ"]);
  });

  it("takes the small つ of a sound change in front of the next kanji", () => {
    expect(shareCompound("日光", "にっこう", readingsOf)).toEqual(["にっ", "こう"]);
    expect(shareCompound("学校", "がっこう", readingsOf)).toEqual(["がっ", "こう"]);
  });

  it("gives the repeat mark the readings of the kanji before it, voiced", () => {
    expect(shareCompound("時々", "ときどき", readingsOf)).toEqual(["とき", "どき"]);
    expect(shareCompound("日々", "ひび", readingsOf)).toEqual(["ひ", "び"]);
    expect(shareCompound("人々", "ひとびと", readingsOf)).toEqual(["ひと", "びと"]);
    expect(shareCompound("日々々", "ひびひ", readingsOf)).toEqual(["ひ", "び", "ひ"]);
  });

  it("reads a katakana reading as the same reading", () => {
    expect(shareCompound("日差", "ヒザ", readingsOf)).toEqual(["ひ", "ざ"]);
    expect(shareCompound("学校", "ガッコウ", readingsOf)).toEqual(["がっ", "こう"]);
  });

  it("answers null where the reading belongs to the whole word", () => {
    expect(shareCompound("今日", "きょう", readingsOf)).toBeNull();
    expect(shareCompound("大人", "おとな", readingsOf)).toBeNull();
  });

  it("answers null for a reading no way of sharing fits", () => {
    expect(shareCompound("日差", "ひぞ", readingsOf)).toBeNull();
    expect(shareCompound("日差", "", readingsOf)).toBeNull();
    expect(shareCompound("日差", "ひざざ", readingsOf)).toBeNull();
  });

  it("answers null when a kanji is not known", () => {
    expect(shareCompound("日猫", "ひねこ", readingsOf)).toBeNull();
    expect(shareCompound("日差", "ひざ", () => [])).toBeNull();
    expect(shareCompound("日差", "ひざ", () => undefined)).toBeNull();
  });

  it("answers null when more than one way fits", () => {
    const table = new Map([
      ["甲", ["あ", "あい"]],
      ["乙", ["いう", "う"]],
    ]);
    expect(shareCompound("甲乙", "あいう", (kanji) => table.get(kanji))).toBeNull();
    expect(shareCompound("甲乙", "あう", (kanji) => table.get(kanji))).toEqual(["あ", "う"]);
  });

  it("counts two readings that share out the same way as one way", () => {
    const table = new Map([
      ["甲", ["あ", "ア"]],
      ["乙", ["い", "い.る"]],
    ]);
    expect(shareCompound("甲乙", "あい", (kanji) => table.get(kanji))).toEqual(["あ", "い"]);
  });

  it("answers null for what is not a run of kanji", () => {
    expect(shareCompound("日", "ひ", readingsOf)).toBeNull();
    expect(shareCompound("", "", readingsOf)).toBeNull();
    expect(shareCompound("日さ", "ひさ", readingsOf)).toBeNull();
    expect(shareCompound("々日", "ひ", readingsOf)).toBeNull();
    expect(shareCompound("々々", "ひ", readingsOf)).toBeNull();
    expect(shareCompound(undefined as unknown as string, "ひ", readingsOf)).toBeNull();
    expect(shareCompound("日差", undefined as unknown as string, readingsOf)).toBeNull();
  });

  it("refuses a run or a reading past the limits rather than searching it", () => {
    const table = new Map([["亜", ["あ"]]]);
    const one = (kanji: string) => table.get(kanji);
    expect(shareCompound("亜".repeat(ALIGN_LIMITS.word), "あ".repeat(ALIGN_LIMITS.word), one)).toHaveLength(
      ALIGN_LIMITS.word,
    );
    expect(shareCompound("亜".repeat(ALIGN_LIMITS.word + 1), "あ".repeat(ALIGN_LIMITS.word + 1), one)).toBeNull();
    expect(shareCompound("亜亜", "あ".repeat(ALIGN_LIMITS.reading + 1), one)).toBeNull();
  });

  it("answers in no time for a long run of kanji that read alike and fit no reading", () => {
    const table = new Map([["亜", ["あ", "ああ", "あああ"]]]);
    const started = Date.now();
    expect(shareCompound("亜".repeat(60), `${"あ".repeat(179)}い`, (kanji) => table.get(kanji))).toBeNull();
    expect(shareCompound("亜".repeat(60), "あ".repeat(90), (kanji) => table.get(kanji))).toBeNull();
    expect(Date.now() - started).toBeLessThan(1_000);
  });
});

describe("a compound with kanji that are read together", () => {
  const parts = (word: string, reading: string, lookup = readingsOf) =>
    segmentCompound(word, reading, lookup)?.map(({ text, reading }) => [text, reading]);

  it("keeps the shares of a fully split compound", () => {
    expect(shareCompound("日差", "ひざ", readingsOf)).toEqual(["ひ", "ざ"]);
    expect(segmentCompound("日差", "ひざ", readingsOf)).toEqual([
      { text: "日", reading: "ひ", kind: KINDS.kanji },
      { text: "差", reading: "ざ", kind: KINDS.kanji },
    ]);
    expect(shareCompound("見入", "みい", readingsOf)).toEqual(["み", "い"]);
    expect(parts("見入", "みい")).toEqual([
      ["見", "み"],
      ["入", "い"],
    ]);
  });

  it("keeps 明後日 whole when the first kana only fits a bare stem", () => {
    const whole = [{ text: "明後日", reading: "あさって", kind: KINDS.kanji }];
    expect(segmentCompound("明後日", "あさって", readingsOf)).toEqual(whole);
    expect(segmentWord("明後日", "あさって", readingsOf)).toEqual(whole);
    expect(shareCompound("明後日", "あさって", readingsOf)).toBeNull();
  });

  it("keeps 余所見 whole when a bare stem and a listed reading support competing cuts", () => {
    const whole = [{ text: "余所見", reading: "よそみ", kind: KINDS.kanji }];
    expect(segmentCompound("余所見", "よそみ", readingsOf)).toEqual(whole);
    expect(segmentWord("余所見", "よそみ", readingsOf)).toEqual(whole);
  });

  it.each([
    ["日本語", "にほんご", ["日本", "にほん"], ["語", "ご"]],
    ["日本人", "にほんじん", ["日本", "にほん"], ["人", "じん"]],
    ["日本酒", "にほんしゅ", ["日本", "にほん"], ["酒", "しゅ"]],
    ["日本料理", "にほんりょうり", ["日本", "にほん"], ["料", "りょう"], ["理", "り"]],
    ["他人事", "ひとごと", ["他人", "ひと"], ["事", "ごと"]],
    ["為替相場", "かわせそうば", ["為替", "かわせ"], ["相", "そう"], ["場", "ば"]],
    ["大人気", "おとなげ", ["大人", "おとな"], ["気", "げ"]],
    ["小春日和", "こはるびより", ["小", "こ"], ["春", "はる"], ["日和", "びより"]],
  ] as const)("keeps the shared reading in %s", (word, reading, ...expected) => {
    expect(parts(word, reading)).toEqual(expected);
    expect(segmentWord(word, reading, readingsOf)?.map(({ text, reading }) => [text, reading])).toEqual(expected);
  });

  it("reads 日本 together at the start, even if the dictionary only covers 陸 and 軍", () => {
    const expected = [
      ["日本", "にほん"],
      ["陸", "りく"],
      ["軍", "ぐん"],
    ];
    expect(shareCompound("日本陸軍", "にほんりくぐん", readingsOf)).toBeNull();
    expect(parts("日本陸軍", "にほんりくぐん")).toEqual(expected);
    expect(segmentWord("日本陸軍", "にほんりくぐん", readingsOf)?.map(({ text, reading }) => [text, reading])).toEqual(
      expected,
    );
    expect(
      parts("日本陸軍", "ニホンリクグン", (kanji) => ("陸軍".includes(kanji) ? readingsOf(kanji) : undefined)),
    ).toEqual(expected);
  });

  it("reads 七夕 together in the middle, leaving the okurigana at the end", () => {
    expect(segmentWord("仙台七夕祭り", "せんだいたなばたまつり", readingsOf)).toEqual([
      { text: "仙", reading: "せん", kind: KINDS.kanji },
      { text: "台", reading: "だい", kind: KINDS.kanji },
      { text: "七夕", reading: "たなばた", kind: KINDS.kanji },
      { text: "祭", reading: "まつ", kind: KINDS.kanji },
      { text: "り", reading: "り", kind: KINDS.okurigana },
    ]);
  });

  it("reads 山葵 together at the end and keeps 今日 whole on its own", () => {
    expect(parts("生山葵", "なまわさび")).toEqual([
      ["生", "なま"],
      ["山葵", "わさび"],
    ]);
    expect(parts("今日", "きょう")).toEqual([["今日", "きょう"]]);
  });

  it("keeps the disputed part whole when either 北 or 本 could be split off", () => {
    expect(parts("北日本銀行", "きたにほんぎんこう")).toEqual([
      ["北日本", "きたにほん"],
      ["銀", "ぎん"],
      ["行", "こう"],
    ]);
  });

  it("rules out edge readings that leave no reading for the group between them", () => {
    const table = new Map([
      ["甲", ["あ", "あいう"]],
      ["丁", ["え", "いうえ"]],
    ]);
    expect(parts("甲乙丙丁", "あいうえ", (kanji) => table.get(kanji))).toEqual([
      ["甲", "あ"],
      ["乙丙", "いう"],
      ["丁", "え"],
    ]);
  });

  it("keeps a disputed cut whole when two complete splits fit", () => {
    const table = new Map([
      ["前", ["まえ"]],
      ["甲", ["あ", "あい"]],
      ["乙", ["いう", "う"]],
      ["後", ["あと"]],
    ]);
    expect(parts("前甲乙後", "まえあいうあと", (kanji) => table.get(kanji))).toEqual([
      ["前", "まえ"],
      ["甲乙", "あいう"],
      ["後", "あと"],
    ]);
  });

  it("still voices a reading and makes a small っ in the parts it shares", () => {
    expect(parts("日本髪", "にほんがみ")).toEqual([
      ["日本", "にほん"],
      ["髪", "がみ"],
    ]);
    expect(parts("日本語学校", "にほんごがっこう")).toEqual([
      ["日本", "にほん"],
      ["語", "ご"],
      ["学", "がっ"],
      ["校", "こう"],
    ]);
  });

  it("refuses an empty reading or input outside the compound rules", () => {
    expect(segmentCompound("今日", "", readingsOf)).toBeNull();
    expect(segmentCompound("今日", "きょ う", readingsOf)).toBeNull();
    expect(segmentCompound("今日", "きょ\u0000う", readingsOf)).toBeNull();
    expect(segmentCompound("日", "ひ", readingsOf)).toBeNull();
    expect(segmentCompound("々日", "ひび", readingsOf)).toBeNull();
    expect(segmentCompound("今日", "あ".repeat(ALIGN_LIMITS.reading + 1), readingsOf)).toBeNull();
  });

  it("handles many overlapping partial fits within the alignment limits", () => {
    const word = "亜".repeat(60);
    const reading = `${"あ".repeat(59)}い${"あ".repeat(59)}`;
    const started = Date.now();
    expect(parts(word, reading, () => ["あ", "ああ", "あああ"])).toEqual([[word, reading]]);
    expect(Date.now() - started).toBeLessThan(1_000);
  });
});

describe("a word cut with the dictionary's help", () => {
  it.each([
    ["梅雨明け", "つゆあけ", ["梅雨", "つゆ"], ["明", "あ"], ["け", "け"]],
    ["梅雨入り", "つゆいり", ["梅雨", "つゆ"], ["入", "い"], ["り", "り"]],
    ["相撲取り", "すもうとり", ["相撲", "すもう"], ["取", "と"], ["り", "り"]],
    ["垣間見る", "かいまみる", ["垣間", "かいま"], ["見", "み"], ["る", "る"]],
    ["文字通り", "もじどおり", ["文字", "もじ"], ["通", "どお"], ["り", "り"]],
  ] as const)("supports the last kanji of %s with the okurigana that follows it", (word, reading, ...expected) => {
    expect(segmentWord(word, reading, readingsOf)?.map(({ text, reading }) => [text, reading])).toEqual(expected);
  });

  it("requires the matching kana immediately after the last kanji of the run", () => {
    expect(segmentCompound("梅雨明", "つゆあ", readingsOf)).toEqual([
      { text: "梅雨明", reading: "つゆあ", kind: KINDS.kanji },
    ]);
    expect(segmentWord("梅雨明が", "つゆあが", readingsOf)).toEqual([
      { text: "梅雨明", reading: "つゆあ", kind: KINDS.kanji },
      { text: "が", reading: "が", kind: KINDS.okurigana },
    ]);
    expect(segmentWord("明後日け", "あさってけ", readingsOf)).toEqual([
      { text: "明後日", reading: "あさって", kind: KINDS.kanji },
      { text: "け", reading: "け", kind: KINDS.okurigana },
    ]);
    expect(segmentWord("梅雨明けの空", "つゆあけのそら", readingsOf)).toEqual([
      { text: "梅雨", reading: "つゆ", kind: KINDS.kanji },
      { text: "明", reading: "あ", kind: KINDS.kanji },
      { text: "けの", reading: "けの", kind: KINDS.kana },
      { text: "空", reading: "そら", kind: KINDS.kanji },
    ]);
  });

  it("shares a compound between the kana of its word", () => {
    expect(segmentWord("日差し", "ひざし", readingsOf)?.map((s) => [s.text, s.kind, s.reading])).toEqual([
      ["日", KINDS.kanji, "ひ"],
      ["差", KINDS.kanji, "ざ"],
      ["し", KINDS.okurigana, "し"],
    ]);
    expect(segmentWord("出来上がる", "できあがる", readingsOf)?.map((s) => [s.text, s.kind, s.reading])).toEqual([
      ["出", KINDS.kanji, "で"],
      ["来", KINDS.kanji, "き"],
      ["上", KINDS.kanji, "あ"],
      ["がる", KINDS.okurigana, "がる"],
    ]);
  });

  it("keeps a compound whole where the dictionary finds no one way", () => {
    expect(segmentWord("今日は", "きょうは", readingsOf)).toEqual([
      { text: "今日", kind: KINDS.kanji, reading: "きょう" },
      { text: "は", kind: KINDS.okurigana, reading: "は" },
    ]);
    expect(segmentWord("絵日記", "えにっき", readingsOf)).toEqual([
      { text: "絵日記", kind: KINDS.kanji, reading: "えにっき" },
    ]);
  });

  it("shares each compound of a word on its own, and leaves a single kanji as it was", () => {
    expect(segmentWord("日差が学校", "ひざががっこう", readingsOf)?.map((s) => [s.text, s.reading])).toEqual([
      ["日", "ひ"],
      ["差", "ざ"],
      ["が", "が"],
      ["学", "がっ"],
      ["校", "こう"],
    ]);
    expect(segmentWord("食べる", "たべる", readingsOf)).toEqual(segmentWord("食べる", "たべる"));
  });

  it("reads a katakana reading as the same reading", () => {
    expect(segmentWord("日差し", "ヒザシ", readingsOf)?.map((s) => s.reading)).toEqual(["ひ", "ざ", "し"]);
  });

  it("answers as it always did without the dictionary", () => {
    expect(segmentWord("日差し", "ひざし")).toEqual([
      { text: "日差", kind: KINDS.kanji, reading: "ひざ" },
      { text: "し", kind: KINDS.okurigana, reading: "し" },
    ]);
    expect(segmentWord("日差し", "ひざし", undefined)).toEqual(segmentWord("日差し", "ひざし"));
  });

  it("still refuses a reading that does not fit the word", () => {
    expect(segmentWord("日差し", "ひざた", readingsOf)).toBeNull();
  });
});

/* KANJIDIC2 readings for the kanji of the words 1.3.1 still cut wrongly, and of the good cuts that must stay. */
const RUN_KANJI = new Map<string, string[]>([
  ...READINGS,
  ["真", ["シン", "ま", "ま-", "まこと"]],
  ["正", ["セイ", "ショウ", "ただ.しい", "ただ.す", "まさ", "まさ.に"]],
  ["面", ["メン", "ベン", "おも", "おもて", "つら"]],
  ["金", ["キン", "コン", "ゴン", "かね", "かな-", "-がね"]],
  ["糸", ["シ", "いと"]],
  ["雀", ["ジャク", "ジャン", "サク", "シャク", "すずめ"]],
  ["野", ["ヤ", "ショ", "の", "の-"]],
  ["呂", ["ロ", "リョ", "せぼね"]],
  ["松", ["ショウ", "まつ"]],
  ["巫", ["フ", "みこ", "かんなぎ"]],
  ["戯", ["ギ", "ゲ", "たわむ.れる", "ざ.れる", "じゃ.れる"]],
  ["嗚", ["ウ", "オ", "ああ"]],
  ["呼", ["コ", "よ.ぶ"]],
  ["義", ["ギ"]],
  ["太", ["タイ", "タ", "ふと.い", "ふと.る"]],
  ["夫", ["フ", "フウ", "ブ", "おっと", "それ"]],
]);
const kanjiOf: KanjiReadings = (kanji) => RUN_KANJI.get(kanji);
/* What a word list would say about the groups that matter: the good groups, and 正面, which is not read とも. */
const RUNS = new Map<string, string[]>([
  ["太夫", ["だゆう"]],
  ["相撲", ["すもう"]],
  ["日本", ["にほん", "にっぽん"]],
  ["梅雨", ["つゆ"]],
  ["正面", ["しょうめん"]],
]);
const runsOf: RunReadings = (run) => RUNS.get(run);
const WRONG_IN_1_3_1 = [
  [
    "真正面",
    "まとも",
    [
      ["真", "ま"],
      ["正面", "とも"],
    ],
  ],
  [
    "金糸雀",
    "カナリア",
    [
      ["金", "かな"],
      ["糸雀", "りあ"],
    ],
  ],
  [
    "野呂松",
    "のろま",
    [
      ["野", "の"],
      ["呂松", "ろま"],
    ],
  ],
  [
    "嗚呼嗚呼",
    "ああああ",
    [
      ["嗚", "ああ"],
      ["呼嗚呼", "ああ"],
    ],
  ],
] as const;
const textAndReading = (parts: ReturnType<typeof segmentWord>) => parts?.map(({ text, reading }) => [text, reading]);

describe("a compound checked against the caller's own groups", () => {
  it.each(WRONG_IN_1_3_1)("cuts %s as 1.3.1 did when no groups are given", (word, reading, expected) => {
    expect(textAndReading(segmentWord(word, reading, kanjiOf))).toEqual(expected);
  });

  it.each(WRONG_IN_1_3_1)("keeps %s whole once the caller is asked about the group the cut leaves", (word, reading) => {
    const whole = [
      {
        text: word,
        reading: reading.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)),
        kind: KINDS.kanji,
      },
    ];
    expect(segmentWord(word, reading, kanjiOf, runsOf)).toEqual(whole);
    expect(segmentCompound(word, reading, kanjiOf, runsOf)).toEqual(whole);
  });

  it("keeps 巫山戯る whole in the run before its okurigana, which the caller is asked for as written", () => {
    expect(textAndReading(segmentWord("巫山戯る", "ふざける", kanjiOf))).toEqual([
      ["巫", "ふ"],
      ["山戯", "ざけ"],
      ["る", "る"],
    ]);
    expect(textAndReading(segmentWord("巫山戯る", "ふざける", kanjiOf, runsOf))).toEqual([
      ["巫山戯", "ふざけ"],
      ["る", "る"],
    ]);
  });

  it.each([
    [
      "義太夫",
      "ぎだゆう",
      [
        ["義", "ぎ"],
        ["太夫", "だゆう"],
      ],
    ],
    [
      "大相撲",
      "おおずもう",
      [
        ["大", "おお"],
        ["相撲", "ずもう"],
      ],
    ],
    [
      "日本陸軍",
      "にほんりくぐん",
      [
        ["日本", "にほん"],
        ["陸", "りく"],
        ["軍", "ぐん"],
      ],
    ],
    [
      "梅雨明け",
      "つゆあけ",
      [
        ["梅雨", "つゆ"],
        ["明", "あ"],
        ["け", "け"],
      ],
    ],
    ["明後日", "あさって", [["明後日", "あさって"]]],
  ] as const)("keeps %s as it was, because its group is known", (word, reading, expected) => {
    expect(textAndReading(segmentWord(word, reading, kanjiOf))).toEqual(expected);
    expect(textAndReading(segmentWord(word, reading, kanjiOf, runsOf))).toEqual(expected);
  });

  it("takes a group's reading with the sound changes of its place: sokuon before another kanji", () => {
    const table = new Map([
      ["甲", ["コウ"]],
      ["乙", ["オツ"]],
      ["丙", ["ヘイ", "ぴ"]],
    ]);
    const lookup = (kanji: string) => table.get(kanji);
    const parts = (listed: string[]) =>
      textAndReading(segmentCompound("甲乙丙", "ぶっぴ", lookup, (run) => (run === "甲乙" ? listed : undefined)));
    expect(parts(["ぶつ"])).toEqual([
      ["甲乙", "ぶっ"],
      ["丙", "ぴ"],
    ]);
    expect(parts(["ぶく"])).toEqual([
      ["甲乙", "ぶっ"],
      ["丙", "ぴ"],
    ]);
    expect(parts(["ぶす"])).toEqual([["甲乙丙", "ぶっぴ"]]);
  });

  it("takes a group's reading with the sound changes of its place: voiced or half-voiced after another kanji", () => {
    const lookup = (kanji: string) =>
      kanji === "甲" ? ["コウ"] : kanji === "乙" ? ["オツ"] : kanji === "丙" ? ["ヘイ"] : undefined;
    const parts = (reading: string, listed: string[]) =>
      textAndReading(segmentCompound("甲乙丙", reading, lookup, (run) => (run === "乙丙" ? listed : undefined)));
    expect(parts("こうぽん", ["ほん"])).toEqual([
      ["甲", "こう"],
      ["乙丙", "ぽん"],
    ]);
    expect(parts("こうぼん", ["ほん"])).toEqual([
      ["甲", "こう"],
      ["乙丙", "ぼん"],
    ]);
    expect(parts("こうぽん", ["ぽん", ""])).toEqual([
      ["甲", "こう"],
      ["乙丙", "ぽん"],
    ]);
    expect(parts("こうぽん", [""])).toEqual([["甲乙丙", "こうぽん"]]);
    expect(parts("こうぽん", ["とん"])).toEqual([["甲乙丙", "こうぽん"]]);
  });

  it("accepts katakana for a group's reading", () => {
    expect(
      textAndReading(segmentWord("義太夫", "ぎだゆう", kanjiOf, (run) => (run === "太夫" ? ["ダユウ"] : undefined))),
    ).toEqual([
      ["義", "ぎ"],
      ["太夫", "だゆう"],
    ]);
  });

  it("is not asked about a compound that splits kanji by kanji, or about a single kanji", () => {
    const asked = vi.fn((run: string) => RUNS.get(run));
    expect(textAndReading(segmentWord("日差し", "ひざし", kanjiOf, asked))).toEqual([
      ["日", "ひ"],
      ["差", "ざ"],
      ["し", "し"],
    ]);
    expect(segmentWord("食べる", "たべる", kanjiOf, asked)).toEqual(segmentWord("食べる", "たべる", kanjiOf));
    expect(asked).not.toHaveBeenCalled();
  });

  it("is never asked about a run it was not given a dictionary for", () => {
    const asked = vi.fn(() => undefined);
    expect(segmentWord("真正面", "まとも", undefined, asked)).toEqual([
      { text: "真正面", reading: "まとも", kind: KINDS.kanji },
    ]);
    expect(asked).not.toHaveBeenCalled();
  });

  it("keeps a run whole when the caller knows nothing of the group", () => {
    expect(textAndReading(segmentWord("義太夫", "ぎだゆう", kanjiOf, () => undefined))).toEqual([
      ["義太夫", "ぎだゆう"],
    ]);
    expect(textAndReading(segmentWord("義太夫", "ぎだゆう", kanjiOf, () => []))).toEqual([["義太夫", "ぎだゆう"]]);
  });

  it("leaves shareCompound as it was", () => {
    expect(shareCompound.length).toBe(3);
    expect(shareCompound("日差", "ひざ", kanjiOf)).toEqual(["ひ", "ざ"]);
    expect(shareCompound("真正面", "まとも", kanjiOf)).toBeNull();
  });
});

/** A 53-bit string hash (cyrb53), enough to tell that two long lists of answers are the same. */
function digestOf(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16);
}

/* Every answer without groups, over a table of the words above and the spellings made from it, as 1.3.1 gave them. */
describe("what the answers were before groups existed", () => {
  const table = new Map(
    [...RUN_KANJI].filter(([kanji]) =>
      "日差光学校時取本陸軍祭明後雨梅入相撲大人気真正面金糸雀野呂松義太夫".includes(kanji),
    ),
  );
  const forms = (kanji: string) =>
    [
      ...new Set(
        (table.get(kanji) ?? [])
          .map((listed) =>
            (listed.replace(/-/g, "").split(".")[0] ?? "").replace(/[ァ-ヶ]/g, (c) =>
              String.fromCharCode(c.charCodeAt(0) - 0x60),
            ),
          )
          .filter(Boolean),
      ),
    ].slice(0, 4);
  const corpus = (): [string, string][] => {
    const keys = [...table.keys()];
    const out: [string, string][] = [];
    for (const a of keys) {
      for (const b of keys) {
        for (const x of forms(a)) {
          for (const y of forms(b)) {
            out.push([a + b, x + y], [`${a}${b}る`, `${x}${y}る`]);
          }
        }
      }
    }
    for (const a of keys.slice(0, 14)) {
      for (const b of keys.slice(0, 14)) {
        for (const c of keys.slice(0, 14)) {
          out.push(
            [a + b + c, `${forms(a)[0]}${forms(b).at(-1)}${forms(c)[0]}`],
            [a + b + c, `${forms(a)[0]}${forms(c)[0]}`],
          );
        }
      }
    }
    return out;
  };

  it("is what it was over many words, whether the groups are left out or undefined", () => {
    const words = corpus();
    const digest = (extra?: undefined) =>
      digestOf(
        words
          .map(([word, reading]) => JSON.stringify(segmentWord(word, reading, (kanji) => table.get(kanji), extra)))
          .join("\n"),
      );
    expect(words.length).toBeGreaterThan(10000);
    expect(digest()).toBe(digest(undefined));
    /* Taken from the 1.3.1 and 1.4.0 code, which give this same digest. */
    expect(digest()).toBe("100113e3164563");
  });

  it("only ever turns a split into the whole run when groups are given", () => {
    for (const [word, reading] of corpus().slice(0, 4000)) {
      const without = segmentWord(word, reading, (kanji) => table.get(kanji));
      const asked = segmentWord(
        word,
        reading,
        (kanji) => table.get(kanji),
        () => undefined,
      );
      expect(asked?.map(({ text }) => text.length)).toSatisfy((lengths: number[] | undefined) =>
        lengths === undefined ? without === null : lengths.length <= (without?.length ?? 0),
      );
    }
  });
});

describe("marks written after their character", () => {
  it("reads a voicing mark with its kana, in the word and in the reading", () => {
    expect(segmentWord("亜か亜", "あか\u3099あ")).toBeNull();
    expect(segmentWord("長が長".normalize("NFD"), "ながながなが".normalize("NFD"))?.map((part) => part.text)).toEqual([
      "長",
      "が".normalize("NFD"),
      "長",
    ]);
  });

  it("keeps a variation selector with its kanji", () => {
    expect(segmentWord("葛\u{E0100}城", "かつらぎ")).toEqual([
      { text: "葛\u{E0100}城", kind: KINDS.kanji, reading: "かつらぎ" },
    ]);
  });
});

describe("a word with its voicing marks written apart", () => {
  const word = "お祭りが好きだ".normalize("NFD");
  const reading = "おまつりがすきだ";

  it("is cut into pieces that join to the word as given", () => {
    const parts = segmentWord(word, reading)!;
    expect(parts.map((part) => part.text).join("")).toBe(word);
    expect(parts.map((part) => part.reading).join("")).toBe(reading);
  });

  it("is so in a test too", () => {
    const [question] = buildKanjiTest([{ word, reading }], { seed: 1, count: 1 }).writing;
    expect(question?.segments.map((part) => part.text).join("")).toBe(question?.word);
  });
});

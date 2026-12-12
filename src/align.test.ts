import { describe, expect, it } from "vitest";

import {
  ALIGN_LIMITS,
  buildKanjiTest,
  type KanjiReadings,
  SEGMENT_KINDS as KINDS,
  kanjiAsWord,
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

/* KANJIDIC2 readings, typed in for the tests: the package carries none, the caller passes them in. */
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

describe("a word cut with the dictionary's help", () => {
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

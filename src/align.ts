/**
 * 読みの割り当て: a word's reading shared out over its kanji, the way a school's かん字テスト sets it.
 *
 * A reading beside empty squares, the kanji written in the squares and the okurigana in brackets under
 * them. 食べる read たべる is 食 (た) and べる; 形が合う read かたちがあう is 形 (かたち), が, 合 (あ), う.
 * The kana a word is written with are anchors in its reading, which is what lets the rest be shared out
 * between the kanji. This is the part a worksheet, a flashcard that blanks the kanji, or a ruby
 * annotator needs, with nothing to look up.
 *
 * A test has a writing half (see the reading, write the kanji) and a reading half (see the kanji, write
 * the reading), drawn from the same words. `buildKanjiTest` makes both from a list, the same test for
 * the same seed.
 */
import { composeKana, katakanaToHiragana } from "./kana.ts";

export { hiraganaToKatakana, katakanaToHiragana } from "./kana.ts";

const HAN = /\p{Script=Han}/u;
const REPEAT_MARK = "々";

/** The kana a dictionary reading takes in front of it when it follows another kanji in a compound (rendaku). */
const VOICED: Readonly<Record<string, string>> = {
  か: "が",
  き: "ぎ",
  く: "ぐ",
  け: "げ",
  こ: "ご",
  さ: "ざ",
  し: "じ",
  す: "ず",
  せ: "ぜ",
  そ: "ぞ",
  た: "だ",
  ち: "ぢ",
  つ: "づ",
  て: "で",
  と: "ど",
  は: "ば",
  ひ: "び",
  ふ: "ぶ",
  へ: "べ",
  ほ: "ぼ",
};

/** The kana of the h-row that take a p sound as well. */
const HALF_VOICED: Readonly<Record<string, string>> = { は: "ぱ", ひ: "ぴ", ふ: "ぷ", へ: "ぺ", ほ: "ぽ" };

/** The final kana of a reading that a following kanji turns into a small っ (sokuon). */
const SOKUON_ENDINGS = "くつちき";

/** The last kana of a verb's okurigana, and the i-row kana it becomes in the noun form (とる, とり). */
const NOUN_ENDINGS: Readonly<Record<string, string>> = {
  う: "い",
  く: "き",
  ぐ: "ぎ",
  す: "し",
  つ: "ち",
  ぬ: "に",
  ぶ: "び",
  む: "み",
  る: "り",
};

/**
 * What a run of a word is: kanji with their part of the reading, kana inside the word, or the kana that end it
 * (okurigana). The `kind` of every `WordSegment` is one of these.
 *
 * @example
 * ```ts
 * import { SEGMENT_KINDS, segmentWord } from "@johnmorrisdotca/hikidashi/align";
 *
 * const parts = segmentWord("食べる", "たべる") ?? [];
 * console.log(parts.filter((part) => part.kind === SEGMENT_KINDS.okurigana).map((part) => part.text));
 * ```
 */
export const SEGMENT_KINDS = {
  /** Kanji, with the part of the reading they carry. */
  kanji: "kanji",
  /** Kana inside a word, given on the paper as written. */
  kana: "kana",
  /** Kana that end a word after its kanji: written in the brackets. */
  okurigana: "okurigana",
} as const;
/**
 * One kind of run: `"kanji"`, `"kana"` or `"okurigana"`, the values of `SEGMENT_KINDS`.
 *
 * @example
 * ```ts
 * import { segmentWord, type SegmentKind } from "@johnmorrisdotca/hikidashi/align";
 *
 * const kinds: SegmentKind[] = (segmentWord("形が合う", "かたちがあう") ?? []).map((part) => part.kind);
 * console.log(kinds);
 * ```
 */
export type SegmentKind = (typeof SEGMENT_KINDS)[keyof typeof SEGMENT_KINDS];

/**
 * One run of a word, and its share of the reading in hiragana: what `segmentWord` cuts a word into.
 *
 * @example
 * ```ts
 * import { segmentWord, type WordSegment } from "@johnmorrisdotca/hikidashi/align";
 *
 * const first: WordSegment | undefined = segmentWord("食べる", "たべる")?.[0];
 * console.log(first);
 * ```
 */
export type WordSegment = {
  /** The run as the word writes it: one or more kanji, or kana. */
  text: string;
  /** Kanji, kana inside the word, or okurigana at its end. */
  kind: SegmentKind;
  /** The run's share of the reading, in hiragana. */
  reading: string;
};

/**
 * A word and its reading in hiragana: what `buildKanjiTest` takes a list of, and what `kanjiAsWord` makes.
 *
 * @example
 * ```ts
 * import { buildKanjiTest, type ReadWord } from "@johnmorrisdotca/hikidashi/align";
 *
 * const words: ReadWord[] = [{ word: "水", reading: "みず" }, { word: "食べる", reading: "たべる" }];
 * console.log(buildKanjiTest(words, { seed: 1, count: 1 }).writing.map((question) => question.word));
 * ```
 */
export type ReadWord = {
  /** The word as it is written, with at least one kanji. */
  word: string;
  /** How it is read, in hiragana (katakana is read the same). */
  reading: string;
};

/**
 * One question of a test: the word, its reading, and the word cut into its segments, ready to be drawn as squares
 * with the okurigana in brackets.
 *
 * @example
 * ```ts
 * import { buildKanjiTest, type KanjiTestQuestion } from "@johnmorrisdotca/hikidashi/align";
 *
 * const [question]: KanjiTestQuestion[] = buildKanjiTest([{ word: "食べる", reading: "たべる" }], { seed: 3, count: 1 }).writing;
 * console.log(question?.reading, question?.segments.map((part) => `${part.text}(${part.kind})`).join(" "));
 * ```
 */
export type KanjiTestQuestion = ReadWord & { segments: WordSegment[] };

/**
 * A test: words to write in kanji from their readings, then different words to read. Made by `buildKanjiTest`.
 *
 * @example
 * ```ts
 * import { buildKanjiTest, type KanjiTest } from "@johnmorrisdotca/hikidashi/align";
 *
 * const test: KanjiTest = buildKanjiTest([{ word: "水", reading: "みず" }, { word: "火", reading: "ひ" }], { seed: 9, count: 1 });
 * console.log(test.writing.length, test.reading.length, test.writing[0]?.word !== test.reading[0]?.word);
 * ```
 */
export type KanjiTest = { writing: KanjiTestQuestion[]; reading: KanjiTestQuestion[] };

/**
 * What `segmentWord` will work on: a word of up to 64 characters and a reading of up to 256. A longer word or reading
 * is refused (null) rather than searched.
 *
 * @example
 * ```ts
 * import { ALIGN_LIMITS, segmentWord } from "@johnmorrisdotca/hikidashi/align";
 *
 * console.log(ALIGN_LIMITS, segmentWord("字".repeat(ALIGN_LIMITS.word + 1), "じ"));
 * ```
 */
export const ALIGN_LIMITS = { word: 64, reading: 256 } as const;

function runsOf(word: string): { text: string; han: boolean }[] {
  const runs: { text: string; han: boolean }[] = [];
  for (const character of word) {
    const last = runs[runs.length - 1];
    /* A variation selector or a mark stays with the character it follows. None comes before U+0300. */
    const han = last && character >= "\u3099" && /\p{M}/u.test(character) ? last.han : HAN.test(character);
    if (last && last.han === han) last.text += character;
    else runs.push({ text: character, han });
  }
  return runs;
}

/** The share of `reading` each run takes, left to right, the shortest share a kanji run can take first; null when none fits. */
function share(runs: readonly { text: string; han: boolean }[], reading: readonly string[]): string[] | null {
  /* A failure at (run, place) is the same failure however it is reached, so each is worked out once. */
  const failed = new Set<number>();
  const width = reading.length + 1;
  const go = (run: number, at: number): string[] | null => {
    if (run === runs.length) return at === reading.length ? [] : null;
    if (failed.has(run * width + at)) return null;
    const one = runs[run]!;
    let found: string[] | null = null;
    if (one.han) {
      for (let length = 1; at + length <= reading.length && found === null; length += 1) {
        const rest = go(run + 1, at + length);
        if (rest !== null) found = [reading.slice(at, at + length).join(""), ...rest];
      }
    } else {
      const anchor = Array.from(katakanaToHiragana(one.text));
      if (anchor.every((character, index) => reading[at + index] === character)) {
        const rest = go(run + 1, at + anchor.length);
        if (rest !== null) found = [anchor.join(""), ...rest];
      }
    }
    if (found === null) failed.add(run * width + at);
    return found;
  };
  return go(0, 0);
}

/**
 * The readings of one kanji as a dictionary lists them: on readings in katakana or hiragana, kun readings with
 * okurigana after a dot (た.べる) and prefix or suffix forms with a hyphen (-び). Undefined or an empty list means the
 * kanji is not known. What `shareCompound`, `segmentCompound` and `segmentWord` take, so that the package carries no data.
 *
 * @example
 * ```ts
 * import { shareCompound, type KanjiReadings } from "@johnmorrisdotca/hikidashi/align";
 *
 * const table = new Map([["日", ["ニチ", "ひ", "-び"]], ["差", ["サ", "さ.す"]]]);
 * const readingsOf: KanjiReadings = (kanji) => table.get(kanji);
 * console.log(shareCompound("日差", "ひざ", readingsOf));
 * ```
 */
export type KanjiReadings = (kanji: string) => readonly string[] | undefined;

/**
 * The readings of a run of two or more kanji read as one group, as a dictionary lists them: 太夫 as だゆう, 梅雨 as つゆ.
 * Hiragana or katakana, with no dots or hyphens. Undefined or an empty list means the run is not known. The optional
 * extra argument of `segmentCompound` and `segmentWord`, which lets them check the group a partial split leaves.
 * 二字以上の漢字の並びを一つのまとまりとして読むときの読みです。部分的に分けるときに、残るまとまりの読みを確かめるために渡します。
 *
 * @example
 * ```ts
 * import { segmentCompound, type KanjiReadings, type RunReadings } from "@johnmorrisdotca/hikidashi/align";
 *
 * const kanji = new Map([["義", ["ギ"]], ["太", ["タイ", "ふと.い"]], ["夫", ["フ", "おっと"]]]);
 * const readingsOf: KanjiReadings = (one) => kanji.get(one);
 * const runs = new Map([["太夫", ["だゆう"]]]);
 * const runReadingsOf: RunReadings = (run) => runs.get(run);
 * // 太夫 is known as だゆう, so it stays a group. 「太夫」の読みが分かっているので、まとまりのままです。
 * console.log(segmentCompound("義太夫", "ぎだゆう", readingsOf, runReadingsOf)?.map(({ text }) => text));
 * ```
 */
export type RunReadings = (run: string) => readonly string[] | undefined;

/** The shares a kanji at `position` of a run of `count` can take, from the readings a dictionary lists for it. */
function candidateShares(
  readings: readonly string[],
  position: number,
  count: number,
  followingKana?: string,
): string[] {
  const bases = new Set<string>();
  for (const listed of readings) {
    const [stem = "", ...tail] = katakanaToHiragana(listed.replace(/-/g, "")).split(".");
    const okurigana = tail.join("");
    const stemFits = followingKana === undefined || followingKana.startsWith(okurigana);
    if (stemFits) bases.add(stem);
    if (tail.length === 0) continue;
    const whole = stem + okurigana;
    bases.add(whole);
    const last = okurigana.slice(-1);
    // Dropping る can give the same bare stem, as in み.る.
    if (last === "る" && (okurigana.length > 1 || stemFits)) bases.add(whole.slice(0, -1));
    const noun = NOUN_ENDINGS[last];
    if (noun) bases.add(whole.slice(0, -1) + noun);
  }
  const all = new Set(bases);
  if (position > 0) {
    for (const base of bases) {
      const voiced = VOICED[base.charAt(0)];
      if (voiced) all.add(voiced + base.slice(1));
      const halfVoiced = HALF_VOICED[base.charAt(0)];
      if (halfVoiced) all.add(halfVoiced + base.slice(1));
    }
  }
  if (position < count - 1) {
    for (const base of [...all]) {
      if (base.length > 1 && SOKUON_ENDINGS.includes(base.slice(-1))) all.add(`${base.slice(0, -1)}っ`);
    }
  }
  all.delete("");
  return [...all];
}

/** The readings a group of kanji can take at its place in a run: as listed, voiced after another kanji, with sokuon before one. */
function groupShares(listed: readonly string[], afterKanji: boolean, beforeKanji: boolean): Set<string> {
  const all = new Set<string>();
  for (const reading of listed) {
    const base = katakanaToHiragana(reading);
    if (base === "") continue;
    all.add(base);
    if (!afterKanji) continue;
    const voiced = VOICED[base.charAt(0)];
    if (voiced) all.add(voiced + base.slice(1));
    const halfVoiced = HALF_VOICED[base.charAt(0)];
    if (halfVoiced) all.add(halfVoiced + base.slice(1));
  }
  if (beforeKanji) {
    for (const base of [...all]) {
      if (base.length > 1 && SOKUON_ENDINGS.includes(base.slice(-1))) all.add(`${base.slice(0, -1)}っ`);
    }
  }
  return all;
}

/** Whether the caller knows every group of two or more kanji that a partial split left, with the reading it was given. */
function groupsKnown(parts: readonly WordSegment[], count: number, runReadingsOf: RunReadings): boolean {
  let start = 0;
  for (const part of parts) {
    const size = Array.from(part.text).length;
    const end = start + size;
    if (size > 1) {
      const known = groupShares(runReadingsOf(part.text) ?? [], start > 0, end < count);
      if (!known.has(part.reading)) return false;
    }
    start = end;
  }
  return true;
}

function compoundReadings(
  kanji: string,
  reading: string,
  readingsOf: KanjiReadings,
  followingKana?: string,
): { characters: string[]; said: string; options: string[][]; partialOptions: string[][] } | null {
  const characters = Array.from(String(kanji ?? ""));
  const said = katakanaToHiragana(composeKana(String(reading ?? "")));
  const count = characters.length;
  if (count < 2 || count > ALIGN_LIMITS.word || said.length > ALIGN_LIMITS.reading) return null;
  const first = characters[0]!;
  if (first === REPEAT_MARK || !characters.every((character) => character === REPEAT_MARK || HAN.test(character))) {
    return null;
  }
  const options: string[][] = [];
  const partialOptions: string[][] = [];
  let source = first;
  for (const [position, character] of characters.entries()) {
    if (character !== REPEAT_MARK) source = character;
    const listed = readingsOf(source) ?? [];
    const shares = candidateShares(listed, position, count);
    // Only a partial split can leave unknown kanji in a group.
    if (shares.length === 0 && followingKana === undefined) return null;
    options.push(shares);
    if (followingKana !== undefined) {
      partialOptions.push(candidateShares(listed, position, count, position === count - 1 ? followingKana : ""));
    }
  }
  return { characters, said, options, partialOptions };
}

/** Reading offsets at each kanji boundary, found by matching single kanji outwards from the supplied offsets. */
function matchOffsets(said: string, options: string[][], offsets: Set<number>[], fromEnd: boolean): void {
  for (let index = 0; index < options.length; index += 1) {
    const position = fromEnd ? options.length - 1 - index : index;
    const before = offsets[fromEnd ? position + 1 : position]!;
    const after = offsets[fromEnd ? position : position + 1]!;
    for (const at of before) {
      for (const reading of options[position]!) {
        if (fromEnd) {
          if (said.endsWith(reading, at)) after.add(at - reading.length);
        } else if (said.startsWith(reading, at)) {
          after.add(at + reading.length);
        }
      }
    }
  }
}

function emptyOffsets(count: number): Set<number>[] {
  return Array.from({ length: count + 1 }, () => new Set<number>());
}

/** Keep the cuts every best fit agrees on, stopping at the first disputed or unsupported cut from this end. */
function agreedOffsets(
  fromLeft: Set<number>[],
  fromRight: Set<number>[],
  fromEnd: boolean,
  limit: number,
  partial?: { said: string; options: string[][] },
): number[] {
  const agreed: number[] = [];
  for (let index = 0; index <= limit; index += 1) {
    const position = fromEnd ? fromLeft.length - 1 - index : index;
    const shared = [...fromLeft[position]!].filter((at) => fromRight[position]!.has(at));
    if (shared.length !== 1) break;
    const cut = shared[0]!;
    if (partial && index > 0) {
      const previous = agreed[index - 1]!;
      const own = fromEnd ? partial.said.slice(cut, previous) : partial.said.slice(previous, cut);
      if (!partial.options[fromEnd ? position : position - 1]!.includes(own)) break;
    }
    agreed.push(cut);
  }
  return agreed;
}

/** Find every placement of the smallest gap, then trace its possible cuts back to the ends of the word. */
function partialOffsets(
  said: string,
  options: string[][],
  fromLeft: Set<number>[],
  fromRight: Set<number>[],
  partialOptions: string[][],
): { prefix: number[]; suffix: number[] } {
  const count = options.length;
  const gapStarts = emptyOffsets(count);
  const gapEnds = emptyOffsets(count);
  const earliest = fromLeft.map((offsets) => Math.min(...offsets));
  const latest = fromRight.map((offsets) => Math.max(...offsets));
  let firstStart = count;
  let lastEnd = 0;
  // A single kanji needs a listed reading. Leaving one unchecked would split 日本 into 日 (に) and 本 (ほん).
  for (let size = 2; size <= count && lastEnd === 0; size += 1) {
    for (let start = 0; start + size <= count; start += 1) {
      const end = start + size;
      if (earliest[start]! >= latest[end]!) continue;
      firstStart = Math.min(firstStart, start);
      lastEnd = end;
      for (const at of fromLeft[start]!) if (at < latest[end]!) gapStarts[start]!.add(at);
      for (const at of fromRight[end]!) if (at > earliest[start]!) gapEnds[end]!.add(at);
    }
  }
  matchOffsets(said, options, gapStarts, true);
  matchOffsets(said, options, gapEnds, false);
  // A weak cut can still make another cut ambiguous, as in 余所見 (よそみ).
  const partial = { said, options: partialOptions };
  return {
    prefix: agreedOffsets(fromLeft, gapStarts, false, firstStart, partial),
    suffix: agreedOffsets(gapEnds, fromRight, true, count - lastEnd, partial),
  };
}

/**
 * A run of kanji's reading shared out over its kanji, when exactly one way fits.
 *
 * A reading cannot be split between kanji without a dictionary, so the caller passes one in as `readingsOf`. Each
 * kanji's readings are taken as they are, as their stem and with their okurigana, as the noun form a verb takes
 * (とる, とり), with the sound changes of a compound (rendaku: 日差 ひざ, 時々 ときどき; sokuon: 学校 がっこう), and
 * the repeat mark 々 takes the readings of the kanji before it. The shares are the one way that joins up to the
 * reading; a reading that belongs to the whole word (今日, きょう) shares no way.
 * Use `segmentCompound` to keep a shared reading over a group of kanji. 複数の漢字にまたがる読みも扱うには、
 * `segmentCompound`を使います。
 *
 * @param kanji - A run of two or more kanji, such as 日差 or 時々.
 * @param reading - Its reading in hiragana or katakana, such as ひざ.
 * @param readingsOf - The readings of one kanji, as a dictionary lists them.
 * @returns One share of the reading per kanji, in hiragana; null when no way fits, when more than one way fits, when
 * a kanji is unknown, when the run is one character, starts with 々 or holds anything but kanji, or is longer than
 * `ALIGN_LIMITS`.
 * @example
 * ```ts
 * import { shareCompound } from "@johnmorrisdotca/hikidashi/align";
 *
 * const table = new Map([["日", ["ニチ", "ひ", "-び"]], ["差", ["サ", "さ.す"]], ["今", ["コン", "いま"]]]);
 * const readingsOf = (kanji: string) => table.get(kanji);
 * console.log(shareCompound("日差", "ひざ", readingsOf), shareCompound("日差", "にっさ", readingsOf));
 * // 今日 shares one reading. 「今日」の読みは一字ずつに分けられません。
 * console.log(shareCompound("今日", "きょう", readingsOf));
 * ```
 */
export function shareCompound(kanji: string, reading: string, readingsOf: KanjiReadings): string[] | null {
  const compound = compoundReadings(kanji, reading, readingsOf);
  if (compound === null) return null;
  const { said, options } = compound;
  const count = options.length;
  const fromLeft = emptyOffsets(count);
  fromLeft[0]!.add(0);
  matchOffsets(said, options, fromLeft, false);
  if (!fromLeft[count]!.has(said.length)) return null;
  const fromRight = emptyOffsets(count);
  fromRight[count]!.add(said.length);
  matchOffsets(said, options, fromRight, true);
  const cuts = agreedOffsets(fromLeft, fromRight, false, count);
  return cuts.length === count + 1 ? cuts.slice(1).map((end, index) => said.slice(cuts[index], end)) : null;
}

/**
 * A run of kanji cut into reading segments, with one segment for the part that must be read together.
 * 漢字の並びを読みごとに分け、切れ目が決まらない部分はまとめます。
 *
 * A full split takes precedence. If no full split fits, the smallest group of two or more kanji takes the
 * leftover reading. When equally fine splits disagree, only their common cuts at the start and end are used.
 * A bare okurigana stem can support a full split. A partial split needs other evidence, so 明後日 (あさって)
 * stays together when the only match is 明 (あ) from readings such as あ.ける.
 * 「明後日（あさって）」は、「明」の「あ」が送り仮名を伴う読みの語幹だけに当てはまるので、一つにまとめます。
 *
 * @param kanji - A run of two or more kanji, such as 日本陸軍.
 * @param reading - Its reading in hiragana or katakana, such as にほんりくぐん.
 * @param readingsOf - The readings of one kanji, as a dictionary lists them.
 * @param runReadingsOf - Optional: the readings of a run of two or more kanji, as a dictionary lists them. With it, a
 * partial split is made only when it confirms the group the split leaves (太夫 as だゆう in 義太夫); otherwise the run
 * stays whole, as 真正面 (まとも) does when 正面 is not read とも. Without it every answer is what it was.
 * 任意：二字以上の漢字の並びの読みを返す関数。渡すと、部分的に分けるのは残るまとまりの読みが確かめられたときだけで、
 * 確かめられなければ一つのままにします。渡さなければ、これまでと同じ答えです。
 * @returns Kanji segments left to right with readings in hiragana. A compound such as 今日 with no cuts stays in
 * one segment. Returns `null` for an empty reading or one with whitespace or control characters, a run shorter than two
 * kanji, a leading 々, non-kanji in the run, or input longer than `ALIGN_LIMITS`.
 * @example
 * ```ts
 * import { segmentCompound } from "@johnmorrisdotca/hikidashi/align";
 *
 * const table = new Map([["日", ["ニチ", "ひ"]], ["本", ["ホン"]], ["陸", ["リク"]], ["軍", ["グン"]]]);
 * const parts = segmentCompound("日本陸軍", "にほんりくぐん", (kanji) => table.get(kanji));
 * // 日本 shares にほん. 「日本」はまとめて「にほん」と読みます。
 * console.log(parts?.map(({ text, reading }) => `${text}:${reading}`));
 * ```
 */
export function segmentCompound(
  kanji: string,
  reading: string,
  readingsOf: KanjiReadings,
  runReadingsOf?: RunReadings,
): WordSegment[] | null {
  return segmentKanjiRun(kanji, reading, readingsOf, "", runReadingsOf);
}

function segmentKanjiRun(
  kanji: string,
  reading: string,
  readingsOf: KanjiReadings,
  followingKana: string,
  runReadingsOf?: RunReadings,
): WordSegment[] | null {
  const compound = compoundReadings(kanji, reading, readingsOf, followingKana);
  if (compound === null || compound.said.length === 0 || /[\s\p{Cc}]/u.test(compound.said)) return null;
  const { characters, said, options, partialOptions } = compound;
  const count = characters.length;
  const fromLeft = emptyOffsets(count);
  fromLeft[0]!.add(0);
  matchOffsets(said, options, fromLeft, false);
  const fromRight = emptyOffsets(count);
  fromRight[count]!.add(said.length);
  matchOffsets(said, options, fromRight, true);
  const full = fromLeft[count]!.has(said.length);
  const { prefix, suffix } = full
    ? {
        prefix: agreedOffsets(fromLeft, fromRight, false, count),
        suffix: agreedOffsets(fromLeft, fromRight, true, count),
      }
    : partialOffsets(said, options, fromLeft, fromRight, partialOptions);
  const parts: WordSegment[] = [];
  let start = 0;
  let at = 0;
  for (let end = 1; end <= count; end += 1) {
    const cut = prefix[end] ?? suffix[count - end];
    if (cut === undefined) continue;
    parts.push({
      text: characters.slice(start, end).join(""),
      reading: said.slice(at, cut),
      kind: SEGMENT_KINDS.kanji,
    });
    start = end;
    at = cut;
  }
  /* A partial split is kept only when the caller knows the group it leaves; otherwise the run stays whole. */
  if (!full && runReadingsOf && parts.length > 1 && !groupsKnown(parts, count, runReadingsOf)) {
    return [{ text: characters.join(""), reading: said, kind: SEGMENT_KINDS.kanji }];
  }
  return parts;
}

/**
 * A word cut into its kanji and its kana, each kanji run with its share of the reading.
 *
 * The kana a word is written with are anchors in its reading: 形が合う read かたちがあう is 形 かたち, が,
 * 合 あ, う. Kana that end a word after its kanji are its okurigana, which the writing half asks for in
 * brackets. A katakana reading, or katakana in the word, reads the same as hiragana. A compound of
 * several kanji (絵日記, えにっき) is one segment, since a reading cannot be split between kanji without a
 * dictionary. With `readingsOf`, the compound matcher splits each run where the cuts are clear (日差し read ひざし
 * is 日 ひ, 差 ざ and し), and keeps the part that must be read together (今日中 read きょうじゅう is 今日 きょう
 * and 中 じゅう). In a partial split, a bare stem can match the last kanji if its okurigana follows the run
 * (梅雨明け is 梅雨 つゆ, 明 あ and け). 一部だけを分けるときは、「梅雨明け」の「明（あ）」のように、
 * 送り仮名が漢字の並びの直後にあれば、最後の漢字に語幹を使えます。
 *
 * @param word - The word as it is written, such as 食べる or 形が合う.
 * @param reading - Its reading in hiragana or katakana, such as たべる.
 * @param readingsOf - Optional: the readings of one kanji as a dictionary lists them, which lets a compound be shared
 * out kanji by kanji. Without it every compound is one segment.
 * @param runReadingsOf - Optional, used only with `readingsOf`: the readings of a run of two or more kanji, which lets a
 * partial split be checked before it is made (see `segmentCompound`). A run before okurigana is asked for as written, so
 * 巫山戯る is asked about 巫山戯 and answered ふざけ. Without it every answer is what it was.
 * 任意（`readingsOf`と一緒に使います）：二字以上の漢字の並びの読みを返す関数。部分的に分ける前に確かめるために使います
 * （`segmentCompound`を参照）。送り仮名の前の並びは、書かれたとおり（「巫山戯」）に尋ね、「ふざけ」と答えます。
 * @returns The word's runs left to right, each with its share of the reading; null when the reading does not fit the
 * word (so that a test can leave the word out rather than mark a wrong answer right), and for a word with no kanji, a
 * reading with a space or control character in it, or a word or reading longer than `ALIGN_LIMITS`.
 * @example
 * ```ts
 * import { segmentWord } from "@johnmorrisdotca/hikidashi/align";
 *
 * console.log(segmentWord("形が合う", "かたちがあう")?.map((part) => `${part.text}:${part.reading}:${part.kind}`));
 * console.log(segmentWord("絵日記", "エニッキ"), segmentWord("食べる", "のむ"));
 *
 * const table = new Map([["今", ["コン", "いま"]], ["日", ["ニチ", "ひ"]], ["中", ["チュウ", "-ジュウ"]]]);
 * // 中 has its own reading. 「中」は一字で「じゅう」と読めます。
 * console.log(segmentWord("今日中", "きょうじゅう", (kanji) => table.get(kanji))?.map((part) => `${part.text}:${part.reading}`));
 * ```
 */
export function segmentWord(
  word: string,
  reading: string,
  readingsOf?: KanjiReadings,
  runReadingsOf?: RunReadings,
): WordSegment[] | null {
  const given = String(word ?? "");
  const text = composeKana(given);
  const said = katakanaToHiragana(composeKana(String(reading ?? "").trim()));
  if (Array.from(text).length > ALIGN_LIMITS.word || Array.from(said).length > ALIGN_LIMITS.reading) return null;
  if (/[\s\p{Cc}]/u.test(said)) return null;
  const runs = runsOf(text);
  if (!runs.some((run) => run.han)) return null;
  const shares = share(runs, Array.from(said));
  if (shares === null) return null;
  const parts = runs.flatMap((run, index) => {
    const own = shares[index]!;
    const kind = run.han
      ? SEGMENT_KINDS.kanji
      : index > 0 && index === runs.length - 1
        ? SEGMENT_KINDS.okurigana
        : SEGMENT_KINDS.kana;
    const segments =
      run.han && readingsOf ? segmentKanjiRun(run.text, own, readingsOf, shares[index + 1] ?? "", runReadingsOf) : null;
    return segments ?? [{ text: run.text, reading: own, kind }];
  });
  if (text === given) return parts;
  /* The word was matched with its marks joined: give each piece the letters the word was written with. */
  const written = Array.from(given);
  let at = 0;
  return parts.map((part) => {
    let taken = "";
    while (composeKana(taken) !== part.text && at < written.length) taken += written[at++];
    return { ...part, text: taken };
  });
}

/**
 * A kanji on its own, as a word a test can ask.
 *
 * A dictionary marks okurigana with a dot - た.べる for 食 - so 食 becomes 食べる read たべる, the question
 * a worksheet would ask. A reading without one is the kanji's own word (牛, うし), and a kanji with no
 * kun reading is asked by its on reading (門, もん). Prefix and suffix forms (-び) are passed over.
 *
 * @param kanji - One kanji.
 * @param kun - Its kun readings as a dictionary lists them, okurigana after a dot (た.べる) and prefix or suffix forms
 * with a hyphen.
 * @param on - Its on readings, in katakana or hiragana.
 * @returns The word to ask and its reading in hiragana; null for a kanji with neither a kun nor an on reading.
 * @example
 * ```ts
 * import { kanjiAsWord } from "@johnmorrisdotca/hikidashi/align";
 *
 * console.log(kanjiAsWord("食", ["た.べる", "く.う"], ["ショク"]), kanjiAsWord("牛", ["うし"], ["ギュウ"]));
 * console.log(kanjiAsWord("門", [], ["モン"]), kanjiAsWord("〆", [], []));
 * ```
 */
export function kanjiAsWord(kanji: string, kun: readonly string[], on: readonly string[]): ReadWord | null {
  const whole = kun.find((value) => !value.startsWith("-") && !value.endsWith("-")) ?? kun[0];
  if (whole) {
    const [stem, tail = ""] = katakanaToHiragana(whole.replace(/-/g, "")).split(".");
    if (stem) return { word: `${kanji}${tail}`, reading: `${stem}${tail}` };
  }
  const reading = on.map((value) => katakanaToHiragana(value.replace(/-/g, ""))).find(Boolean);
  return reading ? { word: kanji, reading } : null;
}

/** A small seeded generator (mulberry32), so a test and its link stay the same test. */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], seed: number): T[] {
  const random = seededRandom(seed);
  const out = [...items];
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [out[index], out[swap]] = [out[swap]!, out[index]!];
  }
  return out;
}

/**
 * The test: words to write in kanji, then different words to read.
 *
 * The seed decides which words and in what order, so the test on paper is the test that was on screen
 * and a link sent to somebody is the same test. Each word is asked once, and a word whose reading does
 * not fit it (`segmentWord` says null) is left out. A list too short for two halves of different words
 * asks its words both ways rather than leave the second half short.
 *
 * @param pool - The words to draw from, each with its reading.
 * @param options - `seed` decides which words and in what order; `count` is how many questions each half has (below
 * one asks nothing).
 * @returns The writing half and the reading half, each up to `count` questions; both empty when no word of the pool
 * fits its reading.
 * @example
 * ```ts
 * import { buildKanjiTest } from "@johnmorrisdotca/hikidashi/align";
 *
 * const pool = [
 *   { word: "食べる", reading: "たべる" }, { word: "水", reading: "みず" },
 *   { word: "学校", reading: "がっこう" }, { word: "形が合う", reading: "かたちがあう" },
 * ];
 * const test = buildKanjiTest(pool, { seed: 7, count: 2 });
 * console.log(test.writing.map((one) => one.word), test.reading.map((one) => one.word));
 * console.log(JSON.stringify(buildKanjiTest(pool, { seed: 7, count: 2 })) === JSON.stringify(test));
 * ```
 */
export function buildKanjiTest(pool: readonly ReadWord[], { seed, count }: { seed: number; count: number }): KanjiTest {
  const seen = new Set<string>();
  const askable: KanjiTestQuestion[] = [];
  for (const { word, reading } of pool) {
    const segments = segmentWord(word, reading);
    if (segments === null || seen.has(word)) continue;
    seen.add(word);
    askable.push({ word, reading, segments });
  }
  const size = Math.max(0, Math.floor(count));
  const order = shuffled(askable, seed);
  const writing = order.slice(0, size);
  const rest = order.slice(writing.length, writing.length + size);
  const topUp = shuffled(writing, seed + 1).slice(0, Math.max(0, size - rest.length));
  return { writing, reading: [...rest, ...topUp] };
}

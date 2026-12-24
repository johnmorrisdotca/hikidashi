/**
 * 漢数字: numbers, in both directions between the two ways of writing them.
 *
 * 一億二千万 is a number a learner meets in a news headline and cannot read, and 120,000,000 is a number
 * they can read and cannot write. Japanese counts in ten-thousands rather than thousands (万, 億, 兆,
 * each one 10,000 times the last), which is why 120 million is "twelve thousand ten-thousands" and why
 * reading one off a page is a different skill from reading the digits. That grouping is the whole of
 * this module.
 *
 * - `parseJapaneseNumber` reads 一億二千万, 1億2000万, 2万5千 or 120000000 and gives 120000000, or null.
 * - `writeJapaneseNumber` writes it back, and with `formal` the way a contract or a banknote does: 壱万.
 * - `readJapaneseNumber` says it aloud in hiragana, with the sound changes (さんびゃく, はっぴゃく).
 * - `parseEnglishNumber` reads "five hundred", "twenty-five" and the magnitudes in romaji ("5 man").
 *
 * Whole numbers from 0 to 9,007,199,254,740,991 only: past that JavaScript stops counting exactly,
 * and a number the runtime cannot hold is worse than one that is not offered.
 */

const DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"] as const;

/**
 * The formal numerals (大字, daiji) that contracts and banknotes write so that a stroke cannot be added
 * to a figure: 壱 for 一, 弐 for 二, 参 for 三, 拾 for 十. Nothing else changes in modern use, so 四 to
 * 九, 百 and 千 stay as they are. 萬 is the old form of 万 and is read, not written.
 */
const FORMAL: Record<string, string> = { 一: "壱", 二: "弐", 三: "参", 十: "拾", 〇: "零" };
const PLAIN_OF_FORMAL: Record<string, string> = { 壱: "一", 弐: "二", 参: "三", 拾: "十", 萬: "万" };

/** Both zeroes are written; 零 is the formal one and 〇 the everyday one. */
const ZEROES = new Set(["〇", "零", "0"]);

/** The units below a myriad, which stack inside one group of four digits. */
const SMALL_UNITS: Record<string, number> = { 十: 10, 百: 100, 千: 1_000 };

/**
 * The myriad units, largest first.
 *
 * 兆 is the largest: the next, 京, is past the last number JavaScript counts exactly.
 */
const MYRIADS: Array<{ kanji: string; value: number }> = [
  { kanji: "兆", value: 1e12 },
  { kanji: "億", value: 1e8 },
  { kanji: "万", value: 1e4 },
];

/**
 * The largest number this module will answer for: 9,007,199,254,740,991, JavaScript's largest safe integer.
 *
 * JavaScript stops counting exactly above it, and a number the runtime cannot
 * hold is worse than one that is not offered: it would answer, confidently,
 * with a value a digit or two out.
 *
 * @example
 * ```ts
 * import { LARGEST_JAPANESE_NUMBER, writeJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";
 *
 * console.log(LARGEST_JAPANESE_NUMBER, writeJapaneseNumber(LARGEST_JAPANESE_NUMBER));
 * console.log(writeJapaneseNumber(LARGEST_JAPANESE_NUMBER + 1));
 * ```
 */
export const LARGEST_JAPANESE_NUMBER = Number.MAX_SAFE_INTEGER;

function toHalfWidthDigits(text: string): string {
  return text.replace(/[０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0));
}

/** A thousands comma is punctuation inside a number, not a break between two. */
function withoutThousandsCommas(text: string): string {
  return text.replace(/(\d),(?=\d{3}\b)/g, "$1");
}

/**
 * The value of a number written in Japanese, or null when it is not one.
 *
 * Mixed spellings are the common case rather than an edge: a headline writes
 * 1億2000万 with digits for the awkward parts and characters for the
 * magnitudes, and a textbook writes the same number 一億二千万. Both are read
 * here, and so is a plain run of digits, because the answer wants to go both
 * ways from whichever one was typed.
 *
 * The formal numerals are read too (壱万弐千, 萬), and so is a thousands comma. Units must descend:
 * 万億 is not a number anybody wrote on purpose, and reading it as one would put a confident wrong
 * answer on the page.
 *
 * @param text - A number in kanji (一億二千万), in digits (120000000, half-width or full-width, with a half-width thousands comma or none), or a mixture
 * (1億2000万), formal numerals included (壱万).
 * @returns The value; null for anything that is not a whole number written that way, including a minus sign, a
 * decimal point, two or three kanji digits side by side with no 〇 among them (二三日 is "two or three days" and
 * 一二三 can be a name; 二〇二六 and 一九八九 are read place by place), units out of order (万億), a bare 万 and a number past
 * 9,007,199,254,740,991. Null means "not a number I can read", never zero.
 * @example
 * ```ts
 * import { parseJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";
 *
 * console.log(parseJapaneseNumber("一億二千万"), parseJapaneseNumber("1億2000万"), parseJapaneseNumber("2万5千"));
 * console.log(parseJapaneseNumber("壱万弐千"), parseJapaneseNumber("１２０００"), parseJapaneseNumber("12,000"));
 * console.log(parseJapaneseNumber("一二三"), parseJapaneseNumber("万"), parseJapaneseNumber("-5"));
 * ```
 */
export function parseJapaneseNumber(text: string): number | null {
  let cleaned = withoutThousandsCommas(toHalfWidthDigits(String(text ?? "").trim()))
    .replace(/\s+/g, "")
    .replace(/[壱弐参拾萬]/g, (char) => PLAIN_OF_FORMAL[char]!);
  /* 二〇二六 and 一九八九 are written place by place. Two or three without a 〇 are not: 二三日 is "two or three days". */
  if (/[〇零]|[一二三四五六七八九]{4}/.test(cleaned))
    cleaned = cleaned.replace(/[〇零一二三四五六七八九]{2,}/g, (run) =>
      run.length > 3 || /[〇零]/.test(run)
        ? run.replace(/./g, (char) => String(char === "零" ? 0 : DIGITS.indexOf(char as "〇")))
        : run,
    );
  if (!cleaned) return null;

  let total = 0;
  /* The group being built below the current myriad, and the digits before a unit. */
  let group = 0;
  let current: number | null = null;
  let lastMyriad = Number.POSITIVE_INFINITY;
  let lastSmall = Number.POSITIVE_INFINITY;

  for (const char of cleaned) {
    if (ZEROES.has(char)) {
      current = (current ?? 0) * 10;
      continue;
    }

    if (/\d/.test(char)) {
      current = (current ?? 0) * 10 + Number(char);
      continue;
    }

    const digit = DIGITS.indexOf(char as (typeof DIGITS)[number]);
    if (digit > 0) {
      /* 二三 is not twenty-three: kanji digits do not sit side by side. */
      if (current !== null) return null;
      current = digit;
      continue;
    }

    const small = SMALL_UNITS[char];
    if (small !== undefined) {
      const part = (current ?? 1) * small;
      if (part === 0 || part >= lastSmall) return null;
      group += part;
      current = null;
      lastSmall = small;
      continue;
    }

    const myriad = MYRIADS.find((unit) => unit.kanji === char);
    if (myriad) {
      const section = group + (current ?? 0);
      if (section === 0 || (current ?? 0) >= lastSmall || section * myriad.value >= lastMyriad) return null;
      total += section * myriad.value;
      group = 0;
      current = null;
      lastMyriad = myriad.value;
      lastSmall = Number.POSITIVE_INFINITY;
      continue;
    }

    return null;
  }

  const tail = group + (current ?? 0);
  if ((current ?? 0) >= lastSmall || tail >= lastMyriad) return null;

  const value = total + tail;
  return Number.isSafeInteger(value) ? value : null;
}

/** The three-or-fewer digits below a myriad, written with 十百千. */
function writeBelowMyriad(value: number): string {
  if (value === 0) return "";

  let remaining = value;
  let out = "";

  for (const [kanji, unit] of [
    ["千", 1_000],
    ["百", 100],
    ["十", 10],
  ] as const) {
    const count = Math.floor(remaining / unit);
    if (count === 0) continue;
    remaining -= count * unit;
    /* The language drops the one: ten is 十, not 一十, and so for 百 and 千. */
    out += count === 1 ? kanji : `${DIGITS[count]}${kanji}`;
  }

  return remaining > 0 ? `${out}${DIGITS[remaining]}` : out;
}

/**
 * The number as Japanese writes it, in kanji.
 *
 * Grouped by myriads, so each group is a number below 10,000 followed by its unit: 120,000,000 comes
 * out 一億二千万 rather than as a run of digits. With `formal`, the figures that can be altered are
 * written in their formal characters, as on a contract or a banknote: 壱万 for 一万, 弐千 for 二千.
 *
 * @param value - A whole number from 0 to 9,007,199,254,740,991.
 * @param options - `formal: true` writes 壱, 弐, 参, 拾 and 零 for 一, 二, 三, 十 and 〇.
 * @returns The number in kanji; null when it is out of range: negative, not a whole number, or past
 * 9,007,199,254,740,991.
 * @example
 * ```ts
 * import { writeJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";
 *
 * console.log(writeJapaneseNumber(120_000_000), writeJapaneseNumber(2024), writeJapaneseNumber(10));
 * console.log(writeJapaneseNumber(12_000, { formal: true }), writeJapaneseNumber(-1), writeJapaneseNumber(1.5));
 * ```
 */
export function writeJapaneseNumber(value: number, options: { formal?: boolean } = {}): string | null {
  const written = writePlain(value);
  if (written === null || options.formal !== true) return written;
  return written.replace(/[一二三十〇]/g, (char) => FORMAL[char]!);
}

function writePlain(value: number): string | null {
  if (!Number.isInteger(value) || value < 0 || value > LARGEST_JAPANESE_NUMBER) return null;
  if (value === 0) return DIGITS[0]!;

  let remaining = value;
  let out = "";

  for (const unit of MYRIADS) {
    const count = Math.floor(remaining / unit.value);
    if (count === 0) continue;
    remaining -= count * unit.value;
    /* 一万 keeps its one, unlike 十 and 百: the myriads are counted, not implied. */
    out += `${writeBelowMyriad(count) || DIGITS[1]}${unit.kanji}`;
  }

  return `${out}${writeBelowMyriad(remaining)}`;
}

/**
 * How the number is said, which is the part that catches people out.
 *
 * The readings are not the digits read in a row: 300 is さんびゃく rather than
 * さんひゃく, 600 and 800 change again, and 3,000 and 8,000 do it to 千. A
 * learner who has worked out that 八百 is 800 still cannot say it, and a
 * dictionary that answered with the digits alone would leave the harder half
 * of the question untouched.
 */
const DIGIT_READINGS = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"] as const;

/** The sound changes, by unit and by the digit in front of it. */
const UNIT_READINGS: Record<string, { base: string; irregular: Record<number, string> }> = {
  十: { base: "じゅう", irregular: {} },
  百: { base: "ひゃく", irregular: { 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく" } },
  千: { base: "せん", irregular: { 3: "さんぜん", 8: "はっせん" } },
  万: { base: "まん", irregular: {} },
  億: { base: "おく", irregular: {} },
  兆: { base: "ちょう", irregular: {} },
};

/** One unit with the count in front of it, sound changes applied. */
function readUnit(count: number, kanji: string): string {
  const unit = UNIT_READINGS[kanji]!;
  const irregular = unit.irregular[count];
  if (irregular) return irregular;
  /* 十 and 百 and 千 leave their one unsaid; the myriads say it. */
  const implied = count === 1 && ["十", "百", "千"].includes(kanji);
  if (implied) return unit.base;
  const said = readBelowMyriad(count);
  /* 兆 takes a small tsu from a count that ends in いち, はち or じゅう: じゅういっちょう. */
  return `${kanji === "兆" ? said.replace(/(いち|はち|じゅう)$/, (end) => `${end.slice(0, -1)}っ`) : said}${unit.base}`;
}

function readBelowMyriad(value: number): string {
  if (value === 0) return "";
  if (value < 10) return DIGIT_READINGS[value]!;

  let remaining = value;
  let out = "";
  for (const [kanji, unit] of [
    ["千", 1_000],
    ["百", 100],
    ["十", 10],
  ] as const) {
    const count = Math.floor(remaining / unit);
    if (count === 0) continue;
    remaining -= count * unit;
    out += readUnit(count, kanji);
  }
  return remaining > 0 ? `${out}${DIGIT_READINGS[remaining]}` : out;
}

/**
 * The number said aloud, in hiragana, with the sound changes a learner has to know: 300 is さんびゃく, 600
 * ろっぴゃく, 800 はっぴゃく, 3,000 さんぜん, 8,000 はっせん, and 一兆 いっちょう. Zero is ゼロ.
 *
 * @param value - A whole number from 0 to 9,007,199,254,740,991.
 * @returns The reading in hiragana; null when the number is out of range: negative, not a whole number, or past
 * 9,007,199,254,740,991.
 * @example
 * ```ts
 * import { readJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";
 *
 * console.log(readJapaneseNumber(300), readJapaneseNumber(600), readJapaneseNumber(800), readJapaneseNumber(3000));
 * console.log(readJapaneseNumber(25_000), readJapaneseNumber(0), readJapaneseNumber(-3));
 * ```
 */
export function readJapaneseNumber(value: number): string | null {
  if (!Number.isInteger(value) || value < 0 || value > LARGEST_JAPANESE_NUMBER) return null;
  if (value === 0) return "ゼロ";

  let remaining = value;
  let out = "";

  for (const unit of MYRIADS) {
    const count = Math.floor(remaining / unit.value);
    if (count === 0) continue;
    remaining -= count * unit.value;
    out += readUnit(count, unit.kanji);
  }

  return `${out}${readBelowMyriad(remaining)}`;
}

export { parseEnglishNumber } from "./englishNumbers.ts";

/**
 * A number written in English words, read as the number it is.
 *
 * "five hundred yen" names a price as clearly as "500 yen" does, and a parser that wanted digits
 * answered an amount spelled out with nothing at all. The Japanese magnitudes are here in romaji for
 * the same reason: somebody types "5 man yen" long before they can type 5万円, and the two mean the
 * same thing, so refusing the one they can type while accepting the one they cannot is backwards.
 *
 * Words only: `parseJapaneseNumber` reads 一億二千万 and the digits, and the two are separate readers.
 */

const ONES: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

const TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

/** Multiplies what has been counted so far rather than adding to it. */
const HUNDRED = 100;

/**
 * The magnitudes that close a group and start a new one.
 *
 * English and Japanese in one table because a query mixes them freely - "5 man
 * yen" is a Japanese magnitude with a Latin digit - and because keeping two
 * tables would mean two places to forget that 万 is ten thousand rather than a
 * million.
 */
const SCALES: Record<string, number> = {
  thousand: 1e3,
  million: 1e6,
  billion: 1e9,
  /* Romaji, as a learner types them: sen, man, oku, chou. */
  sen: 1e3,
  man: 1e4,
  oku: 1e8,
  chou: 1e12,
  cho: 1e12,
};

/** A table's own entry for a word. A plain lookup would answer "constructor" and "toString" with a function. */
const own = (table: Record<string, number>, word: string): number | undefined =>
  Object.hasOwn(table, word) ? table[word] : undefined;

/** Words that carry no value and are simply how the language joins numbers. */
const FILLER = new Set(["a"]);

/**
 * The value of a number written in words, or null when it is not one.
 *
 * Digits are allowed inside it - "5 man", "20 thousand" - since that is how
 * somebody actually types a magnitude they know the name of. Anything the
 * table does not hold makes the whole thing null rather than a partial
 * reading: "five cats" is not five, and answering as though it were would be
 * a confident wrong answer to a question nobody asked.
 *
 * @param text - A number in English words ("five hundred", "twenty-five", "1.2 million"), or with a Japanese
 * magnitude in romaji ("5 man", "3 oku"); digits may stand for any part.
 * @returns The value; null when any word is not a number word ("five cats"), when two numbers stand side by side
 * ("nineteen eighty-four"), for a minus sign, when there is nothing to read, or past 9,007,199,254,740,991.
 * @example
 * ```ts
 * import { parseEnglishNumber } from "@johnmorrisdotca/hikidashi/numerals";
 *
 * console.log(parseEnglishNumber("five hundred"), parseEnglishNumber("twenty-five thousand"), parseEnglishNumber("5 man"));
 * console.log(parseEnglishNumber("1.2 million"), parseEnglishNumber("five cats"));
 * ```
 */
export function parseEnglishNumber(text: string): number | null {
  const written = String(text ?? "").trim();
  /* A sign, not the hyphen of twenty-five. */
  if (/^[-−–]/.test(written)) return null;
  /* A comma between digits is a thousands comma or a mistake; any other separates words. */
  const spaced = written.includes(",")
    ? written.replace(/(\d),(?=\d{3}(?!\d))/g, "$1").replace(/(?<!\d),|,(?!\d)/g, " ")
    : written;
  const tokens = spaced
    .toLowerCase()
    .split(/[\s-]+/)
    .filter((token) => token.length > 0 && !FILLER.has(token));

  if (tokens.every((token) => token === "and")) return null;

  /* The magnitudes closed so far, and the group being built below the next one. */
  const closed: { scale: number; value: number }[] = [];
  let group = 0;
  /* What the group can still take: after twenty only a unit, after five nothing but a magnitude. */
  let room = Number.POSITIVE_INFINITY;
  /* What "and" may add to a round number in digits: 1000 and 500, never 1000 500. */
  let joined = 0;

  for (const token of tokens) {
    if (token === "and") {
      if (joined > 0) room = joined;
      continue;
    }
    joined = 0;

    if (token === "hundred") {
      if (room !== Number.POSITIVE_INFINITY && group >= HUNDRED && group % HUNDRED !== 0) return null;
      /* "hundred" on its own is one hundred, the way "百" is. */
      group = room === Number.POSITIVE_INFINITY ? HUNDRED : group * HUNDRED;
      room = HUNDRED;
      continue;
    }

    const scale = own(SCALES, token);
    if (scale !== undefined) {
      const empty = room === Number.POSITIVE_INFINITY;
      let count = group;
      /* A larger magnitude multiplies the smaller ones before it: sen man is a thousand ten-thousands. */
      while (closed.length > 0) {
        const last = closed[closed.length - 1]!;
        if (last.scale > scale) break;
        /* The same magnitude twice multiplies only when nothing stands between: million million. */
        if (last.scale === scale && (!empty || count > 0)) return null;
        count += closed.pop()!.value;
      }
      closed.push({ scale, value: (empty && count === 0 ? 1 : count) * scale });
      group = 0;
      room = Number.POSITIVE_INFINITY;
      continue;
    }

    let value = own(ONES, token);
    let next = 0;
    const tens = own(TENS, token);
    if (tens !== undefined) {
      value = tens;
      next = 10;
    } else if (/^\d+(?:\.\d+)?$/.test(token)) {
      value = Number(token);
      if (value >= 1000 && value % 1000 === 0) joined = 1000;
      else if (value > 0 && value % HUNDRED === 0) joined = HUNDRED;
      else if (value >= 20 && value % 10 === 0) joined = 10;
    }
    if (value === undefined || value >= room) return null;
    group += value;
    room = next;
  }

  /* 1.1 thousand is 1100, not 1100.0000000000002. A whole number is already exact, and rounding it would change its last digits. */
  const sum = closed.reduce((total, one) => total + one.value, group);
  const value = Number.isInteger(sum) ? sum : Number(sum.toPrecision(15));
  return Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER ? value : null;
}

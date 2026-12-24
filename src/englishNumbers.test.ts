import { describe, expect, it } from "vitest";

import { parseEnglishNumber } from "./englishNumbers.ts";

/* A price spoken out loud, typed as it was heard: "five hundred yen" names an amount as clearly as "500 yen". */
describe("a number written in words", () => {
  it.each([
    ["five", 5],
    ["nineteen", 19],
    ["twenty", 20],
    ["twenty five", 25],
    ["twenty-five", 25],
    ["hundred", 100],
    ["five hundred", 500],
    ["one hundred and fifty", 150],
    ["two thousand", 2_000],
    ["twenty thousand", 20_000],
    ["three hundred thousand", 300_000],
    ["one million", 1_000_000],
  ])("reads %s as %i", (text, value) => {
    expect(parseEnglishNumber(text)).toBe(value);
  });

  /*
   * The Japanese magnitudes in romaji, which is what a learner types long
   * before they can type 万.
   */
  it.each([
    ["5 man", 50_000],
    ["five man", 50_000],
    ["3 oku", 300_000_000],
    ["2 sen", 2_000],
    ["1 chou", 1_000_000_000_000],
  ])("reads %s as %i", (text, value) => {
    expect(parseEnglishNumber(text)).toBe(value);
  });

  /* Commas and joining words are how the language writes it, not part of it. */
  it("ignores the words that only join", () => {
    expect(parseEnglishNumber("a hundred and twenty")).toBe(120);
    expect(parseEnglishNumber("twenty thousand, five hundred")).toBe(20_500);
  });

  /*
   * Anything unknown makes the whole thing null. "five cats" is not five, and
   * a partial reading is a confident wrong answer.
   */
  it.each(["five cats", "cats", "", "  ", "yen", "5 5 kg"])("refuses %s", (text) => {
    expect(parseEnglishNumber(text)).toBeNull();
  });
});

describe("the edges", () => {
  it("is not fooled by the names every object has", () => {
    for (const word of ["constructor", "toString", "valueOf", "hasOwnProperty", "__proto__"])
      expect(parseEnglishNumber(word), word).toBeNull();
    expect(parseEnglishNumber("five constructor")).toBeNull();
  });

  it("keeps a decimal exact, and refuses what is past a safe integer", () => {
    expect(parseEnglishNumber("1.1 thousand")).toBe(1_100);
    expect(parseEnglishNumber("1.5 man")).toBe(15_000);
    expect(parseEnglishNumber("9999999999 billion")).toBeNull();
    expect(parseEnglishNumber("9007199254740991")).toBe(9_007_199_254_740_991);
    expect(parseEnglishNumber("9007199254740992")).toBeNull();
    expect(parseEnglishNumber("900719925474099 thousand")).toBeNull();
  });

  it("refuses what is not text", () => {
    expect(parseEnglishNumber(undefined as unknown as string)).toBeNull();
    expect(parseEnglishNumber(null as unknown as string)).toBeNull();
  });
});

describe("mistakes found in review", () => {
  it.each([
    "-5",
    "- five",
    "−5",
    "nineteen eighty-four",
    "one two",
    "twenty thirty",
    "1 000",
    "10 5",
    "1,5",
    "1,5 million",
    "five zero",
  ])("refuses %s rather than add it up", (text) => {
    expect(parseEnglishNumber(text)).toBeNull();
  });

  it.each([
    ["sen man", 10_000_000],
    ["five sen man", 50_000_000],
    ["5 oku 3 sen man", 530_000_000],
    ["thousand million", 1_000_000_000],
    ["two thousand five hundred million", 2_500_000_000],
    ["million million", 1_000_000_000_000],
    ["1 man 5 thousand", 15_000],
    ["twenty one hundred", 2_100],
    ["100 and five", 105],
    ["200 and 5", 205],
    ["5 thousand 500", 5_500],
    ["twelve hundred", 1_200],
    ["1000 and 500", 1_500],
    ["twenty 5", 25],
    ["1,234,567", 1_234_567],
    ["zero thousand", 0],
  ])("reads %s as %i", (text, value) => {
    expect(parseEnglishNumber(text)).toBe(value);
  });
});

describe("numbers that only stand side by side", () => {
  it.each([
    "1000 500",
    "100 50",
    "200 5",
    "100 five",
    "20 5",
    "one million two million",
    "one thousand two hundred thousand",
    "one million two thousand million",
    "one hundred two hundred",
    "and",
  ])("refuses %s", (text) => {
    expect(parseEnglishNumber(text)).toBeNull();
  });
});

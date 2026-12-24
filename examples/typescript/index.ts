import { writeJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";
import { parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

const year: number | undefined = parseEraYear("令和6年")?.westernYear;
console.log(year, writeJapaneseNumber(120_000_000));

/**
 * Hiragana written as katakana: ひらがな to ヒラガナ. Anything that is not a hiragana letter is left as it is.
 *
 * @param value - Any text.
 * @returns The same text with every hiragana letter (ぁ to ゖ) written as its katakana.
 * @example
 * ```ts
 * import { hiraganaToKatakana } from "@johnmorrisdotca/hikidashi/align";
 *
 * console.log(hiraganaToKatakana("ひらがな"), hiraganaToKatakana("すし 2つ"));
 * ```
 */
export function hiraganaToKatakana(value: string): string {
  return value.replace(/[ぁ-ゖ]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0x60));
}

/**
 * Katakana written as hiragana: カタカナ to かたかな. The long-vowel mark ー and anything else that is not a katakana
 * letter are left as they are.
 *
 * @param value - Any text.
 * @returns The same text with every katakana letter (ァ to ヶ) written as its hiragana.
 * @example
 * ```ts
 * import { katakanaToHiragana } from "@johnmorrisdotca/hikidashi/align";
 *
 * console.log(katakanaToHiragana("カタカナ"), katakanaToHiragana("コーヒー"));
 * ```
 */
export function katakanaToHiragana(value: string): string {
  return value.replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

/** A kanji: 々 and 〇 are Han by script and are not ones. */
export const KANJI = /(?![々〇])\p{Script=Han}/u;

/** Kana with a voicing mark written after it (か + ゙, as a macOS file name has it) as the one letter が. */
export function composeKana(value: string): string {
  if (!value.includes("\u3099") && !value.includes("\u309a")) return value;
  return value.replace(/[ぁ-ヿ][\u3099\u309a]/g, (pair) => pair.normalize("NFC"));
}

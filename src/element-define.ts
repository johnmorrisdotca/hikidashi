/**
 * 要素の登録: registers the three custom elements under their default tag names when imported.
 *
 * 読み込むと、三つのカスタム要素を既定のタグ名で登録します。
 *
 * @packageDocumentation
 */
import { defineEra, defineFurigana, defineNumerals } from "./element.ts";

defineFurigana();
defineEra();
defineNumerals();

export * from "./element.ts";

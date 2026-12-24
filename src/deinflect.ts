/**
 * 活用: the dictionary form a conjugated word was written from.
 *
 * A sentence writes its verbs and adjectives conjugated: 行きます, 食べました, 待って, 高くて. A
 * dictionary lists them as 行く, 食べる, 待つ and 高い. Look a sentence up as it is written and
 * 先生と学校へ行きます finds 行き, a noun meaning "bound for" that is also the stem of the verb,
 * instead of 行く.
 *
 * This walks a written form back through its endings, one at a time, the way a learner does:
 * 行きませんでした is the polite negative past of 行く; 食べなかった is the past of 食べない, which is
 * the negative of 食べる. Every answer says which kind of word it would have to be, and a caller keeps
 * only the ones its dictionary confirms are that kind, so 行き is never taken for a verb stem when
 * nothing follows it and a noun ending in る is never taken for a verb.
 *
 * There is deliberately no rule that reads a bare stem as its verb. 東京行き is a noun, and 行き alone
 * is only ever a verb when an ending follows it, which is exactly when a longer rule matches.
 *
 * Covered: godan and ichidan verbs, い adjectives, and the two irregular verbs する and 来る, in the
 * polite, negative, past, te, conditional, volitional, passive, causative, potential and
 * "wanting" forms and chains of them. Not covered: the imperative, keigo verbs but for ください, and な
 * adjectives (which do not conjugate onto themselves).
 */

import { composeKana } from "./kana.ts";

/**
 * The kinds of word a conjugated form can come from, each named by itself: `godan` and `ichidan` verbs, `iAdjective`,
 * and the two irregular verbs `suru` (する) and `kuru` (来る). Compare a `WordClass` with these rather than with a
 * string typed out.
 *
 * @example
 * ```ts
 * import { WORD_CLASSES, dictionaryForms } from "@johnmorrisdotca/hikidashi/deinflect";
 *
 * console.log(Object.values(WORD_CLASSES));
 * console.log(dictionaryForms("高くて").filter((one) => one.wordClass === WORD_CLASSES.iAdjective));
 * ```
 */
export const WORD_CLASSES = {
  godan: "godan",
  ichidan: "ichidan",
  iAdjective: "iAdjective",
  suru: "suru",
  kuru: "kuru",
} as const;

/**
 * One kind of word: `"godan"`, `"ichidan"`, `"iAdjective"`, `"suru"` or `"kuru"`, the values of `WORD_CLASSES`.
 *
 * @example
 * ```ts
 * import { wordClassesOf, type WordClass } from "@johnmorrisdotca/hikidashi/deinflect";
 *
 * const classes: WordClass[] = wordClassesOf("食べる", ["v1", "vt"]);
 * console.log(classes);
 * ```
 */
export type WordClass = (typeof WORD_CLASSES)[keyof typeof WORD_CLASSES];

/* A te-form waiting for its verb: 見ている is 見て + いる. */
const TE = "te";
type Tag = WordClass | typeof TE;

type Rule = { from: string; to: string; gives: Tag; accepts: readonly Tag[]; after?: RegExp };

/**
 * One answer of `dictionaryForms`: a dictionary form the written word could come from, and the kind of word it would
 * have to be for that to be true.
 *
 * @example
 * ```ts
 * import { dictionaryForms, type Deinflection } from "@johnmorrisdotca/hikidashi/deinflect";
 *
 * const first: Deinflection | undefined = dictionaryForms("行きました")[0];
 * console.log(first?.base, first?.wordClass);
 * ```
 */
export type Deinflection = {
  /** The dictionary form, as a dictionary lists it: 行く, 食べる, 高い. */
  base: string;
  /** The kind of word `base` must be for the written form to be its conjugation. */
  wordClass: WordClass;
};

const { godan, ichidan, iAdjective, suru, kuru } = WORD_CLASSES;

/* Each godan ending with the rows a conjugation reaches for. */
const GODAN_ROWS: { dictionary: string; i: string; a: string; e: string; o: string; te: string; ta: string }[] = [
  { dictionary: "く", i: "き", a: "か", e: "け", o: "こ", te: "いて", ta: "いた" },
  { dictionary: "ぐ", i: "ぎ", a: "が", e: "げ", o: "ご", te: "いで", ta: "いだ" },
  { dictionary: "す", i: "し", a: "さ", e: "せ", o: "そ", te: "して", ta: "した" },
  { dictionary: "つ", i: "ち", a: "た", e: "て", o: "と", te: "って", ta: "った" },
  { dictionary: "ぬ", i: "に", a: "な", e: "ね", o: "の", te: "んで", ta: "んだ" },
  { dictionary: "ぶ", i: "び", a: "ば", e: "べ", o: "ぼ", te: "んで", ta: "んだ" },
  { dictionary: "む", i: "み", a: "ま", e: "め", o: "も", te: "んで", ta: "んだ" },
  { dictionary: "る", i: "り", a: "ら", e: "れ", o: "ろ", te: "って", ta: "った" },
  { dictionary: "う", i: "い", a: "わ", e: "え", o: "お", te: "って", ta: "った" },
];

/* Endings on the stem 食べ / 行き, and what the whole then conjugates as. */
const STEM_ENDINGS: { ending: string; accepts: readonly Tag[] }[] = [
  { ending: "ます", accepts: [] },
  { ending: "ました", accepts: [] },
  { ending: "ません", accepts: [] },
  { ending: "ませんでした", accepts: [] },
  { ending: "ましょう", accepts: [] },
  { ending: "まして", accepts: [] },
  { ending: "ながら", accepts: [] },
  { ending: "なさい", accepts: [] },
  /* 行きたい is an adjective, so 行きたくない comes back through it. */
  { ending: "たい", accepts: [iAdjective] },
];

/* Endings on the a-row (godan) or the stem (ichidan): the negative, passive, causative. */
const NEGATIVE_ENDINGS: { ending: string; accepts: readonly Tag[] }[] = [
  { ending: "ない", accepts: [iAdjective] },
  { ending: "ないで", accepts: [] },
  { ending: "れる", accepts: [ichidan] },
  { ending: "せる", accepts: [ichidan] },
];

const TE_ENDINGS = [
  { suffix: "", accepts: [TE] },
  { suffix: "も", accepts: [] },
] as const;
const TA_ENDINGS = ["", "ら", "り"] as const;

function godanRules(): Rule[] {
  const rules: Rule[] = [];
  for (const row of GODAN_ROWS) {
    const to = row.dictionary;
    for (const { ending, accepts } of STEM_ENDINGS)
      rules.push({ from: `${row.i}${ending}`, to, gives: godan, accepts });
    for (const { ending, accepts } of NEGATIVE_ENDINGS)
      rules.push({ from: `${row.a}${ending}`, to, gives: godan, accepts });
    rules.push({ from: `${row.e}ば`, to, gives: godan, accepts: [] });
    /* The potential, 行ける, conjugates as an ichidan verb of its own. */
    rules.push({ from: `${row.e}る`, to, gives: godan, accepts: [ichidan] });
    rules.push({ from: `${row.o}う`, to, gives: godan, accepts: [] });
    for (const { suffix, accepts } of TE_ENDINGS) rules.push({ from: `${row.te}${suffix}`, to, gives: godan, accepts });
    for (const suffix of TA_ENDINGS) rules.push({ from: `${row.ta}${suffix}`, to, gives: godan, accepts: [] });
  }
  /* 行く is the one godan verb whose te-form is not the く row's. */
  for (const stem of ["行", "い"]) {
    for (const { suffix, accepts } of TE_ENDINGS)
      rules.push({ from: `${stem}って${suffix}`, to: `${stem}く`, gives: godan, accepts });
    for (const suffix of TA_ENDINGS)
      rules.push({ from: `${stem}った${suffix}`, to: `${stem}く`, gives: godan, accepts: [] });
  }
  return rules;
}

function ichidanRules(): Rule[] {
  const rules: Rule[] = [];
  for (const { ending, accepts } of STEM_ENDINGS) rules.push({ from: ending, to: "る", gives: ichidan, accepts });
  rules.push({ from: "ない", to: "る", gives: ichidan, accepts: [iAdjective] });
  rules.push({ from: "ないで", to: "る", gives: ichidan, accepts: [] });
  rules.push({ from: "られる", to: "る", gives: ichidan, accepts: [ichidan] });
  rules.push({ from: "させる", to: "る", gives: ichidan, accepts: [ichidan] });
  rules.push({ from: "れば", to: "る", gives: ichidan, accepts: [] });
  rules.push({ from: "よう", to: "る", gives: ichidan, accepts: [] });
  for (const { suffix, accepts } of TE_ENDINGS) rules.push({ from: `て${suffix}`, to: "る", gives: ichidan, accepts });
  for (const suffix of TA_ENDINGS) rules.push({ from: `た${suffix}`, to: "る", gives: ichidan, accepts: [] });
  /* 見ている / 見てる is 見て and the verb いる, which itself conjugates. */
  rules.push({ from: "ている", to: "て", gives: TE, accepts: [ichidan] });
  rules.push({ from: "てる", to: "て", gives: TE, accepts: [ichidan] });
  rules.push({ from: "でいる", to: "で", gives: TE, accepts: [ichidan] });
  rules.push({ from: "でる", to: "で", gives: TE, accepts: [ichidan] });
  return rules;
}

function adjectiveRules(): Rule[] {
  return [
    { from: "かった", to: "い", gives: iAdjective, accepts: [] },
    { from: "かったら", to: "い", gives: iAdjective, accepts: [] },
    { from: "くない", to: "い", gives: iAdjective, accepts: [iAdjective] },
    { from: "くて", to: "い", gives: iAdjective, accepts: [] },
    { from: "くても", to: "い", gives: iAdjective, accepts: [] },
    { from: "かったり", to: "い", gives: iAdjective, accepts: [] },
    { from: "く", to: "い", gives: iAdjective, accepts: [] },
    { from: "ければ", to: "い", gives: iAdjective, accepts: [] },
  ];
}

/* The stem a kana 来る verb may follow. */
const KANA_OR_NOTHING = /(^|[\p{Script=Hiragana}\p{Script=Katakana}ー])$/u;

/* いい conjugates as よい, but only these stems make it いい: つよかった is 強い. */
const BEFORE_II = /^(かっこ|格好|気持ち|心地|居心地|仲|都合|調子|運|頭)?$/;

/* する and 来る are irregular; they are spelled out rather than derived. */
function irregularRules(): Rule[] {
  const forms: { ending: string; accepts: readonly Tag[] }[] = [
    ...STEM_ENDINGS,
    { ending: "ない", accepts: [iAdjective] },
    { ending: "ないで", accepts: [] },
    { ending: "て", accepts: [TE] },
    { ending: "ても", accepts: [] },
    { ending: "た", accepts: [] },
    { ending: "たら", accepts: [] },
    { ending: "たり", accepts: [] },
    { ending: "よう", accepts: [] },
  ];
  const rules: Rule[] = [];
  for (const { ending, accepts } of forms) {
    rules.push({ from: `し${ending}`, to: "する", gives: suru, accepts });
    rules.push({ from: `来${ending}`, to: "来る", gives: kuru, accepts });
  }
  rules.push({ from: "すれば", to: "する", gives: suru, accepts: [] });
  rules.push({ from: "される", to: "する", gives: suru, accepts: [ichidan] });
  rules.push({ from: "させる", to: "する", gives: suru, accepts: [ichidan] });
  rules.push({ from: "来れば", to: "来る", gives: kuru, accepts: [] });
  rules.push({ from: "来られる", to: "来る", gives: kuru, accepts: [ichidan] });
  rules.push({ from: "来させる", to: "来る", gives: kuru, accepts: [ichidan] });
  /* 来る is often written in kana, and its stem changes with the ending: き, こ, く. Only after kana (持ってきた), or alone (きた): after a kanji, 行きました is 行く and never 行くる. */
  for (const { ending, accepts } of forms.filter((form) => !form.ending.startsWith("ない") && form.ending !== "よう")) {
    rules.push({ from: `き${ending}`, to: "くる", gives: kuru, accepts, after: KANA_OR_NOTHING });
  }
  rules.push({ from: "こない", to: "くる", gives: kuru, accepts: [iAdjective], after: KANA_OR_NOTHING });
  rules.push({ from: "こないで", to: "くる", gives: kuru, accepts: [], after: KANA_OR_NOTHING });
  rules.push({ from: "こよう", to: "くる", gives: kuru, accepts: [], after: KANA_OR_NOTHING });
  rules.push({ from: "こられる", to: "くる", gives: kuru, accepts: [ichidan], after: KANA_OR_NOTHING });
  rules.push({ from: "こさせる", to: "くる", gives: kuru, accepts: [ichidan], after: KANA_OR_NOTHING });
  rules.push({ from: "くれば", to: "くる", gives: kuru, accepts: [], after: KANA_OR_NOTHING });
  return rules;
}

/* A few everyday words that leave their class's pattern: いい, 問うた and ください. */
function exceptionRules(): Rule[] {
  const rules: Rule[] = [];
  for (const [from, accepts] of [
    ["かった", []],
    ["かったら", []],
    ["かったり", []],
    ["くない", [iAdjective]],
    ["くて", []],
    ["くても", []],
    ["ければ", []],
  ] as const)
    rules.push({ from: `よ${from}`, to: "いい", gives: iAdjective, accepts, after: BEFORE_II });
  const asked = /[問請乞]$/;
  for (const { suffix, accepts } of TE_ENDINGS)
    rules.push({ from: `うて${suffix}`, to: "う", gives: godan, accepts, after: asked });
  for (const suffix of TA_ENDINGS)
    rules.push({ from: `うた${suffix}`, to: "う", gives: godan, accepts: [], after: asked });
  for (const ending of ["", ...STEM_ENDINGS.map((one) => one.ending)]) {
    const accepts = STEM_ENDINGS.find((one) => one.ending === ending)?.accepts ?? [];
    rules.push({ from: `い${ending}`, to: "る", gives: godan, accepts, after: /(くだ|(^|[てでを])下)さ$/ });
  }
  return rules;
}

const RULES: readonly Rule[] = [
  ...godanRules(),
  ...ichidanRules(),
  ...adjectiveRules(),
  ...irregularRules(),
  ...exceptionRules(),
];

/* Filed by their last character, so a word is only tried against endings it could have. */
const RULES_BY_LAST = new Map<string, Rule[]>();
for (const rule of RULES) {
  const last = rule.from.slice(-1);
  RULES_BY_LAST.set(last, [...(RULES_BY_LAST.get(last) ?? []), rule]);
}

/**
 * The longest ending, in characters, that any one rule strips. A caller matching words in running text looks at least
 * this far past a dictionary word for its conjugation; a chain of endings (させられませんでした) is longer.
 *
 * @example
 * ```ts
 * import { LONGEST_ENDING } from "@johnmorrisdotca/hikidashi/deinflect";
 *
 * console.log(LONGEST_ENDING);
 * ```
 */
export const LONGEST_ENDING = Math.max(...RULES.map((rule) => Array.from(rule.from).length));

/*
 * Endings only a verb's stem takes. A noun is never followed by ます or たい,
 * so a word the catalogue lists that is followed by one is being written as a
 * stem - 行き in 行きます - and is not the word the sentence means. ながら is
 * left out on purpose: 残念ながら is a な adjective taking it.
 */
const STEM_ONLY_ENDINGS = ["ます", "ました", "ません", "ましょう", "まして", "たい", "なさい"] as const;

/**
 * Whether `following` opens with an ending that only a verb's stem takes (ます, ました, ません, ましょう, まして, たい,
 * なさい), so that the word before it is being written as a stem. A noun is never followed by ます: 行き before ます is
 * the verb 行く, and 行き before nothing is the noun "bound for".
 *
 * @param following - The text right after a word, as much of it as you have.
 * @returns True when it opens with one of those endings; false otherwise, including for an empty string.
 * @example
 * ```ts
 * import { followsAsVerbStem } from "@johnmorrisdotca/hikidashi/deinflect";
 *
 * console.log(followsAsVerbStem("ます。"), followsAsVerbStem("たいです"), followsAsVerbStem("の電車"), followsAsVerbStem(""));
 * ```
 */
export function followsAsVerbStem(following: string): boolean {
  return STEM_ONLY_ENDINGS.some((ending) => following.startsWith(ending));
}

/* Deep enough for 食べさせられていたくなかった: past, negative, wanting, いる, te, passive, causative. */
const MAX_STEPS = 8;

type Step = { term: string; tag: Tag | null; outer: number };

/**
 * Every dictionary form `written` could be a conjugation of, with the kind of
 * word it would have to be. The written form itself is not among them: a word
 * written as the catalogue lists it is the caller's plain match.
 *
 * Likeliest first: the reading that accounts for more of the written ending
 * leads, so 食べました is 食べる (ました) before it is 食べます (した). A
 * caller that cannot check the kind of word tries them in this order.
 *
 * @param written - A verb or adjective as a sentence writes it: 食べませんでした, 行きます, 高くて, 持ってきた.
 * @returns Every dictionary form it could be a conjugation of, each with its kind of word, likeliest first; an empty
 * list when no ending matches (a noun, or a word already in its dictionary form). Each is a proposal for your
 * dictionary to confirm, not an answer.
 * @example
 * ```ts
 * import { dictionaryForms } from "@johnmorrisdotca/hikidashi/deinflect";
 *
 * console.log(dictionaryForms("食べませんでした").slice(0, 2));
 * console.log(dictionaryForms("行きました")[0], dictionaryForms("持ってきた")[0]);
 * console.log(dictionaryForms("学校"));
 * ```
 */
export function dictionaryForms(written: string): Deinflection[] {
  const found = new Map<string, Deinflection & { outer: number; steps: number }>();
  let frontier: Step[] = [{ term: composeKana(String(written ?? "")), tag: null, outer: 0 }];
  for (let step = 0; step < MAX_STEPS && frontier.length > 0; step += 1) {
    const next: Step[] = [];
    for (const { term, tag, outer } of frontier) {
      for (const rule of RULES_BY_LAST.get(term.slice(-1)) ?? []) {
        if (tag !== null && !rule.accepts.includes(tag)) continue;
        if (!term.endsWith(rule.from)) continue;
        const stem = term.slice(0, term.length - rule.from.length);
        if (rule.after !== undefined && !rule.after.test(stem)) continue;
        /* 来ます has no stem of its own; an ending alone never does. */
        if (!stem && Array.from(rule.to).length < 2) continue;
        const base = `${stem}${rule.to}`;
        const reach = step === 0 ? rule.from.length : outer;
        next.push({ term: base, tag: rule.gives, outer: reach });
        const key = `${rule.gives}:${base}`;
        if (rule.gives !== TE && !found.has(key))
          found.set(key, { base, wordClass: rule.gives, outer: reach, steps: step });
      }
    }
    frontier = next;
  }
  return [...found.values()]
    .sort((a, b) => b.outer - a.outer || a.steps - b.steps)
    .map(({ base, wordClass }) => ({ base, wordClass }));
}

/** The labels a dictionary gives each kind of word, in the wording of its own: plain English, and JMdict's tags. */
const LABELS: Record<WordClass, readonly RegExp[]> = {
  godan: [/^godan verb$/, /^v5/],
  ichidan: [/^ichidan verb$/, /^v1(-s)?$/],
  iAdjective: [/^(i|い)[- ]adjective$/, /^adj-ix?$/],
  suru: [/^(suru|する) verb$/, /^vs-[is]$/],
  kuru: [/^kuru verb$/, /^vk$/],
};

/**
 * The kinds of word a dictionary entry is, from the parts of speech it lists, so a conjugated form
 * is only taken for a verb or an adjective the dictionary says is one.
 *
 * Reads plain labels (`"godan verb"`, `"ichidan verb"`, `"i-adjective"` or `"い adjective"`,
 * `"suru verb"` or `"する verb"`), and JMdict's tags (`v5k`, `v1`, `adj-i`, `vs-i`, `vk`), in any case.
 * A dictionary that lists 来る only as "an intransitive verb" is covered: a verb spelled with 来る at
 * its end, or くる, またくる, てくる, でくる or にくる, is a 来る verb unless its parts of speech make it godan or ichidan
 * (作る written つくる is not one).
 *
 * @param characters - The word as the dictionary spells it, such as 来る or 持ってくる.
 * @param partsOfSpeech - The parts of speech the dictionary lists for it, in its own wording or as JMdict tags.
 * @returns The kinds of word it is, in the order of `WORD_CLASSES`; an empty list when none of its parts of speech is
 * a verb or adjective that conjugates here (a noun, a な adjective).
 * @example
 * ```ts
 * import { wordClassesOf } from "@johnmorrisdotca/hikidashi/deinflect";
 *
 * console.log(wordClassesOf("行く", ["v5k-s", "vi"]), wordClassesOf("高い", ["adj-i"]), wordClassesOf("勉強", ["n", "vs-s"]));
 * console.log(wordClassesOf("持ってくる", ["intransitive verb"]), wordClassesOf("静か", ["adj-na"]));
 * ```
 */
export function wordClassesOf(characters: string, partsOfSpeech: readonly string[]): WordClass[] {
  const parts = partsOfSpeech.map((part) => part.trim().toLowerCase());
  const classes = (Object.keys(LABELS) as WordClass[]).filter((wordClass) =>
    parts.some((part) => LABELS[wordClass].some((label) => label.test(part))),
  );
  const spelledAsKuru =
    /(来る|來る|^くる|[てでに]くる|^またくる)$/.test(characters) &&
    !classes.includes(godan) &&
    !classes.includes(ichidan) &&
    parts.some((part) => /\bverb$/.test(part) || /^vk/.test(part));
  if (spelledAsKuru && !classes.includes(kuru)) classes.push(kuru);
  return classes;
}

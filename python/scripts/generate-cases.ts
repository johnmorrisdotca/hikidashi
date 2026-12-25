/**
 * Writes the cases the Python package must answer exactly as this TypeScript version does, into tests/cases/.
 * Each function gets at least a thousand different inputs, unusual ones among them. Run it from the repository root:
 * node python/scripts/generate-cases.ts
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import * as align from "../../src/align.ts";
import * as deinflect from "../../src/deinflect.ts";
import * as difficulty from "../../src/difficulty.ts";
import * as extract from "../../src/extract.ts";
import * as numerals from "../../src/numerals.ts";
import * as wareki from "../../src/wareki.ts";

const out = fileURLToPath(new URL("../tests/cases/", import.meta.url));
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

let state = 20260101;
function random(): number {
  state = (state + 0x6d2b79f5) >>> 0;
  let value = state;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}
const int = (n: number) => Math.floor(random() * n);
const pick = <T>(list: readonly T[]): T => list[int(list.length)] as T;
const chance = (p: number) => random() < p;
const many = <T>(max: number, make: () => T, min = 0): T[] => Array.from({ length: min + int(max - min + 1) }, make);

// every kind of character a paste or a form sends, and some it should not
const ODD = [
  ..."あいうえおかがきぎくぐけこさしすせそたちっつてでとなにぬねのはばぱひふへほまみむめもやゆよらりるれろわをんゔゕゖゝゞー",
  ..."アイウエオカガキクケコサシスッツトナニンヴヵヶヽヾヷヺ・ｱｲｳｶｷﾞﾟ",
  ..."一二三四五六七八九十百千万億兆〇零壱弐参拾萬元年月日行来食見飲高良問下仲運頭格好々〻𠮟𠮷𡈽﨑神⺀⼀〡\u{16fe2}\u{20000}",
  ..."abcXYZāōĀŌſK012345679０１９，,.、。！？（）「」 　-−–+/:",
  "\t",
  "\n",
  "\r",
  "\u000b",
  "\u0085",
  "\u001c",
  "\u0000",
  "\u007f",
  "\u00a0",
  "\u2003",
  "\u2028",
  "\u200b",
  "\ufeff",
  "\u3099",
  "\u309a",
  "\u0301",
  "\ufe00",
  "\ufe0f",
  "\u{e0100}",
  "\u{1f600}",
  "İ",
];
const soup = (max: number) => many(max, () => pick(ODD)).join("");
const spoil = (text: string, rate = 0.15) => {
  let next = text;
  while (chance(rate)) {
    const at = int(next.length + 1);
    next = next.slice(0, at) + (chance(0.7) ? pick(ODD) : "") + next.slice(at + (chance(0.5) ? 1 : 0));
  }
  return next.toWellFormed();
};

/** Inputs until there are `count` different ones. */
function inputs(count: number, make: () => unknown[], first: unknown[][] = []): unknown[][] {
  const set = new Map(first.map((one) => [JSON.stringify(one), one]));
  while (set.size < count) {
    const one = make();
    set.set(JSON.stringify(one), one);
  }
  return [...set.values()];
}
const texts = (first: string[], make: () => string, count = 1500) =>
  inputs(
    count,
    () => [chance(0.08) ? soup(14) : spoil(make())],
    first.map((t) => [t]),
  );

function save(name: string, cases: unknown[][], run: (...args: never[]) => unknown): void {
  const lines = cases.map((args) => {
    const result = run(...(args as never[]));
    return JSON.stringify({ a: args, r: result === undefined ? null : result });
  });
  writeFileSync(`${out}${name}.jsonl.gz`, gzipSync(`${lines.join("\n")}\n`));
  console.log(`${name}: ${lines.length} cases, ${lines.filter((l) => l.endsWith('"r":null}')).length} null`);
}

// ---------- era years ----------
const eras = wareki.JAPANESE_ERAS;
const ERA_NAMES = [
  ...eras.flatMap((e) => [e.kanji, e.romaji, ...e.spellings, e.spellings[0]!.toUpperCase()]),
  "慶応",
  "Edo",
  "shōwā",
  "ſhowa",
  "Ｒｅｉｗａ",
  "㍻",
];
const digits = (n: number) =>
  chance(0.2) ? String(n).replace(/[0-9]/g, (d) => String.fromCharCode(d.charCodeAt(0) + 0xfee0)) : String(n);
const gap = () => pick(["", "", " ", "　", "  ", "\t", "\u0085", "\ufeff"]);
const year = () => pick([() => int(70), () => int(130), () => int(1000), () => -int(3)])();
const western = () =>
  pick([() => 1860 + int(200), () => 1860 + int(200), () => int(12000) - 1000, () => 1900 + int(100) + 0.5])();
const pad = (n: number, width = 2) => String(n).padStart(width, "0");
const day = () => {
  if (chance(0.25)) {
    const around = new Date(`${pick(eras.flatMap((e) => [e.startDate, e.endDate ?? "2026-01-01"]))}T00:00:00Z`);
    around.setUTCDate(around.getUTCDate() + int(9) - 4);
    return around.toISOString().slice(0, 10);
  }
  return `${pad(pick([1850 + int(300), 1850 + int(300), int(10000)]), 4)}-${pad(int(15))}-${pad(int(34))}`;
};

save(
  "western_year_for",
  inputs(1200, () => [int(5), pick([year(), year(), year() + 0.5])]),
  (era: number, n: number) => wareki.westernYearFor(eras[era]!, n),
);
save(
  "parse_era_year",
  texts(
    ["", "令和6年", "平成３年", "昭和元年", "Heisei 3", "Shōwa 64", "昭和65年", "令和", "令和100", "令和0年"],
    () =>
      `${gap()}${pick(ERA_NAMES)}${gap()}${chance(0.1) ? "元" : digits(int(chance(0.1) ? 1200 : 80))}${gap()}${chance(0.6) ? "年" : ""}${gap()}`,
  ),
  wareki.parseEraYear,
);
save(
  "era_years_of",
  inputs(1200, () => [western()]),
  wareki.eraYearsOf,
);
save(
  "era_year_of",
  inputs(1200, () => [western()]),
  wareki.eraYearOf,
);
save(
  "era_on_date",
  inputs(
    1500,
    () => [
      chance(0.1)
        ? spoil(day(), 0.5)
        : chance(0.2)
          ? `${gap()}${digits(1850 + int(300))}-${digits(10 + int(3))}-${digits(10 + int(22))}${gap()}`
          : day(),
    ],
    [["1868-10-22"], ["1868-10-23"], ["2019-05-01"], ["2023-02-30"], ["9999-12-31"], ["0000-01-01"]],
  ),
  wareki.eraOnDate,
);
save(
  "format_era_year_japanese",
  inputs(1200, () => [int(5), int(400), chance(0.5)], [
    [4, 1, true],
    [4, 1, false],
  ]),
  (era: number, n: number, gannen: boolean) =>
    wareki.formatEraYearJapanese({ era: eras[era]!, year: n, westernYear: 0 }, { gannen }),
);
save(
  "format_era_year_romaji",
  inputs(1200, () => [int(5), int(400)]),
  (era: number, n: number) => wareki.formatEraYearRomaji({ era: eras[era]!, year: n, westernYear: 0 }),
);

// ---------- numbers ----------
const size = () => {
  const n = Math.floor(10 ** (random() * 16.2));
  return pick([
    () => n,
    () => n,
    () => int(10000),
    () => Math.round(n / 10000) * 10000,
    () => int(20000) * 10 ** int(12),
  ])();
};
const MAX = Number.MAX_SAFE_INTEGER;
const EDGES = [
  0,
  1,
  10,
  100,
  300,
  600,
  800,
  1000,
  3000,
  8000,
  10000,
  1e8,
  1e12,
  1e13,
  8e12,
  1.1e13,
  MAX - 1,
  MAX,
  MAX + 1,
  -1,
  1.5,
  1e21,
];
const written = () => pick(EDGES.concat(many(20, size, 20)));
save(
  "write_japanese_number",
  inputs(
    2000,
    () => [size(), chance(0.3)],
    EDGES.map((n) => [n, false]),
  ),
  (n: number, formal: boolean) => numerals.writeJapaneseNumber(n, { formal }),
);
save(
  "read_japanese_number",
  inputs(
    2000,
    () => [size()],
    EDGES.map((n) => [n]),
  ),
  numerals.readJapaneseNumber,
);
const NUMERALS = [..."一二三四五六七八九十百千万億兆〇零壱弐参拾萬0123456789０５９, 　"];
save(
  "parse_japanese_number",
  texts(
    [
      "",
      "一億二千万",
      "1億2000万",
      "2万5千",
      "120,000,000",
      "二三",
      "二〇二六",
      "一九八九",
      "一九八九年",
      "〇",
      "零",
      "一万万",
      "十百",
      "9007199254740991",
      "9007199254740992",
      "9007兆",
      "1".repeat(400),
      "万",
      "1,00",
      "1,000万",
    ],
    () => {
      const n = Math.abs(Math.floor(Number(written()))) % MAX;
      const kanji = numerals.writeJapaneseNumber(n, { formal: chance(0.2) })!;
      return pick([
        () => kanji,
        () => `${kanji}${pick(NUMERALS)}`,
        () => n.toLocaleString("en-US"),
        () =>
          kanji.replace(/[一二三四五六七八九]/g, (c) =>
            chance(0.5) ? String("一二三四五六七八九".indexOf(c) + 1) : c,
          ),
        () => String(n).replace(/[0-9]/g, (c) => "〇一二三四五六七八九"[Number(c)]!),
        () => many(9, () => pick(NUMERALS)).join(""),
      ])();
    },
    3000,
  ),
  numerals.parseJapaneseNumber,
);
const WORDS =
  "zero one two three five seven nine ten eleven twelve nineteen twenty thirty forty ninety hundred thousand million billion sen man oku cho chou and a yen minus".split(
    " ",
  );
const token = () =>
  pick([
    () => pick(WORDS),
    () => pick(WORDS),
    () => pick(WORDS),
    () => String(int(2000)),
    () => `${int(100)}.${int(1000)}`,
    () => String(int(50) * pick([10, 100, 1000])),
    () => `${int(9) + 1}${"0".repeat(int(20))}`,
    () => `${int(99)},${pad(int(1000), 3)}`,
  ])();
const below = (n: number): string => {
  const ones =
    "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
      " ",
    );
  const tens = "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  if (n < 20) return ones[n]!;
  if (n < 100) return `${tens[Math.floor(n / 10)]!}${n % 10 ? `${pick(["-", " "])}${ones[n % 10]!}` : ""}`;
  return `${below(Math.floor(n / 100))} hundred${n % 100 ? `${pick([" and ", " "])}${below(n % 100)}` : ""}`;
};
const spelled = () => {
  const scales = pick([
    ["billion", "million", "thousand"],
    ["chou", "oku", "man", "sen"],
  ]).filter(() => chance(0.5));
  return [
    ...scales.map((scale) => `${chance(0.8) ? below(1 + int(999)) : `${int(50)}.${int(100)}`} ${scale}`),
    chance(0.6) ? below(int(1000)) : "",
  ]
    .join(pick([" ", " ", ", "]))
    .trim();
};
save(
  "parse_english_number",
  texts(
    [
      "",
      "and",
      "a",
      "five hundred",
      "twenty-five",
      "5 man",
      "-5",
      "1.1 thousand",
      "sen man",
      "million million",
      "one hundred and five",
      "1000 and 500",
      "1000 500",
      "Five Thousand",
      "9007199254740993",
      "100000000000000.5",
      "1.0000000000000005 man",
    ],
    () => (chance(0.5) ? spelled() : many(7, token, 1).join(pick([" ", " ", " ", "-", ", ", ",", "  "]))),
    3000,
  ),
  numerals.parseEnglishNumber,
);

// ---------- kana ----------
save(
  "hiragana_to_katakana",
  texts([""], () => soup(20), 1200),
  align.hiraganaToKatakana,
);
save(
  "katakana_to_hiragana",
  texts([""], () => soup(20), 1200),
  align.katakanaToHiragana,
);

// ---------- dictionary forms ----------
const VERBS =
  "行く 書く 泳ぐ 話す 待つ 死ぬ 呼ぶ 読む 帰る 買う 問う 請う 乞う 食べる 見る 起きる 寝る いる する 勉強する 来る 來る くる もってくる くださる 下さる 持って下さる いい 仲いい かっこいい つよい 高い 良い よい 行き 東京行き".split(
    " ",
  );
const ENDINGS = [
  "ます",
  "ました",
  "ません",
  "ませんでした",
  "ましょう",
  "まして",
  "たい",
  "たくない",
  "たくなかった",
  "なさい",
  "ながら",
  "ない",
  "なかった",
  "ないで",
  "れる",
  "られる",
  "せる",
  "させる",
  "させられる",
  "ば",
  "れば",
  "る",
  "う",
  "よう",
  "て",
  "ても",
  "って",
  "んで",
  "いて",
  "いで",
  "して",
  "た",
  "たら",
  "たり",
  "った",
  "んだ",
  "いた",
  "いだ",
  "した",
  "ている",
  "ていた",
  "てる",
  "でいる",
  "でる",
  "かった",
  "くない",
  "くて",
  "ければ",
  "く",
  "い",
  "さい",
  "うて",
  "うた",
  "",
];
const STEMS = [
  "行き",
  "行か",
  "行け",
  "行こ",
  "行っ",
  "いっ",
  "書い",
  "泳い",
  "話し",
  "待っ",
  "死ん",
  "呼ん",
  "読ん",
  "帰っ",
  "帰り",
  "買わ",
  "買っ",
  "問う",
  "食べ",
  "見",
  "起き",
  "寝",
  "し",
  "勉強し",
  "され",
  "すれ",
  "来",
  "き",
  "こ",
  "くれ",
  "持ってき",
  "持ってこ",
  "くださ",
  "下さ",
  "持って下さ",
  "よ",
  "仲よ",
  "かっこよ",
  "つよ",
  "高",
  "良",
  "美味し",
  "学校へ行き",
  "",
  "食べさせられていたくな",
];
const conjugated = () =>
  pick([
    () => pick(STEMS) + many(3, () => pick(ENDINGS), 1).join(""),
    () => pick(STEMS) + pick(ENDINGS),
    () => pick(VERBS),
  ])();
save(
  "dictionary_forms",
  texts(
    ["", "行きます", "食べさせられていたくなかった", "来ます", "きた", "よかった", "ください", "て", "る", "見ている"],
    conjugated,
    3000,
  ),
  deinflect.dictionaryForms,
);
save(
  "follows_as_verb_stem",
  texts([""], () => pick(ENDINGS) + soup(4), 1200),
  deinflect.followsAsVerbStem,
);
const LABELS = [
  "godan verb",
  "ichidan verb",
  "i-adjective",
  "い adjective",
  "i adjective",
  "suru verb",
  "する verb",
  "kuru verb",
  "v5k",
  "v5u-s",
  "v1",
  "v1-s",
  "v1x",
  "adj-i",
  "adj-ix",
  "vs-i",
  "vs-s",
  "vs",
  "vk",
  "noun",
  "verb",
  "auxiliary verb",
  "adverb",
  "na-adjective",
];
const label = () => {
  const one = pick(LABELS);
  return pick([one, one, one.toUpperCase(), ` ${one} `, `${one}\n`, spoil(one, 0.4)]);
};
save(
  "word_classes_of",
  inputs(1500, () => [
    pick([pick(VERBS), "来る", "帰ってくる", "またくる", "くる", "てくる", "作る", soup(5)]),
    many(3, label),
  ]),
  deinflect.wordClassesOf,
);

// ---------- readings over kanji ----------
const READINGS: Record<string, string[]> = {
  日: ["ニチ", "ジツ", "ひ", "-び", "-か"],
  本: ["ホン", "もと"],
  人: ["ジン", "ニン", "ひと", "-り"],
  学: ["ガク", "まな.ぶ"],
  校: ["コウ"],
  先: ["セン", "さき", "ま.ず"],
  生: ["セイ", "ショウ", "い.きる", "う.まれる", "なま", "き"],
  時: ["ジ", "とき", "-どき"],
  手: ["シュ", "て", "た-"],
  紙: ["シ", "かみ"],
  大: ["ダイ", "タイ", "おお-", "おお.きい"],
  小: ["ショウ", "ちい.さい", "こ-", "お-"],
  出: ["シュツ", "スイ", "で.る", "だ.す"],
  発: ["ハツ", "ホツ", "た.つ"],
  口: ["コウ", "ク", "くち"],
  山: ["サン", "やま"],
  川: ["セン", "かわ"],
  国: ["コク", "くに"],
  切: ["セツ", "サイ", "き.る", "き.れる"],
  符: ["フ"],
  見: ["ケン", "み.る", "み.える", "み.せる"],
  物: ["ブツ", "モツ", "もの"],
  食: ["ショク", "く.う", "た.べる"],
  飲: ["イン", "の.む"],
  行: ["コウ", "ギョウ", "い.く", "ゆ.く", "おこな.う"],
  立: ["リツ", "た.つ"],
  読: ["ドク", "よ.む"],
  書: ["ショ", "か.く"],
  明: ["メイ", "ミョウ", "あ.かり", "あか.るい", "あ.ける"],
  今: ["コン", "キン", "いま"],
  一: ["イチ", "イツ", "ひと-"],
  十: ["ジュウ", "ジッ", "とお"],
  余: ["ヨ", "あま.る"],
  所: ["ショ", "ところ", "-どころ"],
  雨: ["ウ", "あめ", "あま-"],
  傘: ["サン", "かさ"],
  𠮷: ["キチ", "よし"],
  形: ["ケイ", "ギョウ", "かた", "かたち"],
  合: ["ゴウ", "ガッ", "あ.う"],
  朝: ["チョウ", "あさ"],
};
const KANJI_LIST = Object.keys(READINGS);
const GROUPS: Record<string, string[]> = {
  今日: ["きょう"],
  大人: ["おとな"],
  明日: ["あした", "あす"],
  時雨: ["しぐれ"],
  一人: ["ひとり"],
  学校: ["がっこう"],
  切手: ["きって"],
  出発: ["しゅっぱつ"],
  日本: ["にほん", "にっぽん"],
  手紙: ["てがみ"],
};
const VOICE: Record<string, string> = {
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
function spoken(kanji: string, position: number): string {
  if (chance(0.06)) return pick(["きょう", "おと", "さ", "っ", "ん", "ヴ"]);
  const listed = pick(READINGS[kanji] ?? ["あ"]).replace(/-/g, "");
  let said = align.katakanaToHiragana(chance(0.6) ? listed.split(".")[0]! : listed.replace(".", ""));
  if (position > 0 && chance(0.25)) said = (VOICE[said[0]!] ?? said[0]!) + said.slice(1);
  if (said.length > 1 && chance(0.15)) said = `${said.slice(0, -1)}っ`;
  return said;
}
const run = () => {
  if (chance(0.15)) return pick(Object.keys(GROUPS));
  const list = many(4, () => pick(KANJI_LIST), 2);
  if (chance(0.15)) list[1 + int(list.length - 1)] = "々";
  if (chance(0.05)) list[int(list.length)] = pick(["鬱", "あ", "々", "a"]);
  return list.join("");
};
const sayRun = (text: string) => {
  if (GROUPS[text] && chance(0.7)) return pick(GROUPS[text]!);
  let source = "";
  return [...text]
    .map((c, i) => {
      if (c !== "々") source = c;
      return spoken(source, i);
    })
    .join("");
};
const respell = (text: string) =>
  chance(0.1) ? align.hiraganaToKatakana(text) : chance(0.08) ? text.normalize("NFD") : spoil(text, 0.08);
const readingsFor = (text: string) =>
  Object.fromEntries([...text].filter((c) => READINGS[c]).map((c) => [c, READINGS[c]!]));
const lookup = (table: Record<string, string[]> | null) =>
  table === null ? undefined : (key: string) => (Object.hasOwn(table, key) ? table[key] : undefined);
const groups = () => (chance(0.5) ? null : chance(0.3) ? {} : GROUPS);
save(
  "share_compound",
  inputs(2000, () => {
    const kanji = run();
    return [kanji, respell(sayRun(kanji)), readingsFor(kanji)];
  }),
  (kanji: string, reading: string, table: Record<string, string[]>) =>
    align.shareCompound(kanji, reading, lookup(table)!),
);
save(
  "segment_compound",
  inputs(2500, () => {
    const kanji = run();
    return [kanji, respell(sayRun(kanji)), readingsFor(kanji), groups()];
  }),
  (kanji: string, reading: string, table: Record<string, string[]>, known: Record<string, string[]> | null) =>
    align.segmentCompound(kanji, reading, lookup(table)!, lookup(known)),
);
const KANA = ["べる", "の", "が", "う", "い", "る", "り", "み", "し", "お", "ご", "する", "カタ", "ゝ", "っ"];
function word(): [string, string] {
  let text = "";
  let said = "";
  for (const _ of many(3, () => 0, 1)) {
    if (chance(0.55)) {
      const kanji = chance(0.5) ? run() : pick(KANJI_LIST);
      text += kanji;
      said += sayRun(kanji);
    } else {
      const kana = pick(KANA);
      text += kana;
      said += align.katakanaToHiragana(kana);
    }
  }
  return [respell(text), respell(said)];
}
save(
  "segment_word",
  inputs(3000, () => {
    const [text, said] = word();
    return [text, said, chance(0.4) ? null : readingsFor(text), groups()];
  }, [
    ["食べる", "たべる", null, null],
    ["形が合う", "かたちがあう", null, null],
    ["かな", "かな", null, null],
    ["", "", null, null],
    ["日".repeat(65), "に".repeat(65), null, null],
    ["日本", "に".repeat(257), null, null],
    ["時々", "ときどき", readingsFor("時"), null],
    ["葛\u{e0100}城", "かつらぎ", null, null],
  ]),
  (text: string, said: string, table: Record<string, string[]> | null, known: Record<string, string[]> | null) =>
    align.segmentWord(text, said, lookup(table), lookup(known)),
);
const kun = () => pick([pick(READINGS[pick(KANJI_LIST)]!), "-び", "て-", "あ.う.え", ".る", "", "-", "タ.ベ-ル"]);
save(
  "kanji_as_word",
  inputs(1200, () => [pick(KANJI_LIST), many(3, kun), many(3, kun)]),
  align.kanjiAsWord,
);
const POOL = Array.from({ length: 80 }, () => {
  const [text, said] = word();
  return { word: text, reading: said };
}).concat([
  { word: "食べる", reading: "たべる" },
  { word: "学校", reading: "がっこう" },
  { word: "行く", reading: "いく" },
  { word: "かな", reading: "かな" },
]);
save(
  "build_kanji_test",
  inputs(1100, () => [
    many(14, () => pick(POOL)),
    pick([int(1000), int(2 ** 32), -int(100), 2 ** 32 - 1, 2 ** 40 + 7]),
    int(9) - 1,
  ]),
  (pool: { word: string; reading: string }[], seed: number, count: number) =>
    align.buildKanjiTest(pool, { seed, count }),
);

// ---------- words from pasted text ----------
const DICTIONARY: [string, deinflect.WordClass[]][] = [
  ["行く", ["godan"]],
  ["行き", []],
  ["食べる", ["ichidan"]],
  ["見る", ["ichidan"]],
  ["高い", ["iAdjective"]],
  ["する", ["suru"]],
  ["来る", ["kuru"]],
  ["くる", ["kuru"]],
  ["先生", []],
  ["学校", []],
  ["人口", []],
  ["東京", []],
  ["残念", []],
  ["大変", []],
  ["帰る", ["godan"]],
  ["読む", ["godan"]],
  ["くださる", ["godan"]],
  ["いい", ["iAdjective"]],
  ["ます", []],
  ["日本語", []],
  ["𠮷野家", []],
  ["勉強", []],
  ["話", []],
  ["話す", ["godan"]],
  ["カタカナ", []],
  ["コーヒー", []],
  ["時々", []],
  ["葛城", []],
  ["一二三四五六七八九", []],
];
const PIECES = [
  "先生",
  "学校",
  "へ",
  "と",
  "が",
  "を",
  "は",
  "の",
  "行きます",
  "行き",
  "食べさせられていたくなかった",
  "食べた",
  "見ている",
  "高くて",
  "高くない",
  "しました",
  "勉強",
  "してください",
  "来ました",
  "持ってきた",
  "残念ながら",
  "大変",
  "ますます",
  "人口",
  "まして",
  "東京行き",
  "日本語",
  "カタカナ",
  "コーヒー",
  "時々",
  "葛\u{e0100}城",
  "が\u3099",
  "か\u3099",
  "𠮷野家",
  "。",
  "、",
  " ",
  "\n",
  "abc",
  "123",
  "\u200b",
  "\u0000",
  "一二三四五六七八九十",
];
const paste = () => spoil(many(10, () => pick(PIECES), 1).join(""), 0.2);
const dictionary = () => Object.fromEntries(chance(0.3) ? DICTIONARY : many(20, () => pick(DICTIONARY), 0));
const LONG = [`${"あ".repeat(19_998)}先生学校`, "漢".repeat(20_005), "先生が行きます。".repeat(2_600)];
const NAUGHTY = ["", "先生と学校へ行きます", "𠮷".repeat(30), "行き".repeat(400)];
save("sanitize_pasted_text", texts([...NAUGHTY, ...LONG], paste, 1200), extract.sanitizePastedText);
save("word_candidates", texts([...NAUGHTY, ...LONG, "行きました".repeat(500)], paste, 1200), extract.wordCandidates);
save(
  "extract_from_text",
  inputs(
    1500,
    () => [paste(), dictionary()],
    [...NAUGHTY, ...LONG].map((text) => [text, Object.fromEntries(DICTIONARY)]),
  ),
  (text: string, known: Record<string, deinflect.WordClass[]>) =>
    extract.extractFromText({ text, known: new Map(Object.entries(known)) }),
);

// ---------- difficulty ----------
const grade = () => pick([null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0]);
save(
  "kanji_cost",
  inputs(1200, () => [chance(0.02) ? null : { grade: grade(), frequencyRank: chance(0.2) ? null : int(6000) }], [
    [null],
    [{ grade: null, frequencyRank: 200 }],
    [{ grade: null, frequencyRank: null }],
  ]),
  difficulty.kanjiCost,
);
save(
  "kanji_in",
  texts([""], () => soup(20), 1500),
  difficulty.kanjiIn,
);
save(
  "sentence_difficulty",
  inputs(1500, () => {
    const text = chance(0.5) ? paste() : soup(20);
    return [text, Object.fromEntries(many(6, () => [pick([...text, "水", "字"]), int(25)]))];
  }),
  (text: string, costs: Record<string, number>) => difficulty.sentenceDifficulty(text, new Map(Object.entries(costs))),
);

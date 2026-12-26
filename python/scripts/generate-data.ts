// Writes the tables the Python package reads, from the TypeScript source, and copies the licence beside them.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { JAPANESE_ERAS } from "../../src/wareki.ts";

const root = new URL("../../", import.meta.url);
const out = new URL("../src/hikidashi/data/", import.meta.url);
mkdirSync(out, { recursive: true });

/** The code points a JavaScript class matches, as [first, last] pairs. */
function ranges(pattern: RegExp): [number, number][] {
  const found: [number, number][] = [];
  for (let code = 0; code <= 0x10ffff; code++) {
    if (!pattern.test(String.fromCodePoint(code))) continue;
    const last = found.at(-1);
    if (last && last[1] === code - 1) last[1] = code;
    else found.push([code, code]);
  }
  return found;
}

const tables = {
  eras: JAPANESE_ERAS,
  classes: {
    han: ranges(/\p{Script=Han}/u),
    hiragana: ranges(/\p{Script=Hiragana}/u),
    katakana: ranges(/\p{Script=Katakana}/u),
    mark: ranges(/\p{M}/u),
    control: ranges(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u),
    selector: ranges(/\p{Variation_Selector}/u),
  },
};
writeFileSync(new URL("tables.json", out), JSON.stringify(tables));
copyFileSync(new URL("LICENSE", root), new URL("../LICENSE", import.meta.url));
console.log("hikidashi tables written");

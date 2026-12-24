// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  defineEra,
  defineFurigana,
  defineNumerals,
  HikidashiEra,
  HikidashiFurigana,
  HikidashiNumerals,
} from "./element-define.ts";

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute("lang");
});

describe("registering the text tools", () => {
  it("defines each default tag through the auto-registering entry point", () => {
    expect(customElements.get("hikidashi-furigana")).toBe(HikidashiFurigana);
    expect(customElements.get("hikidashi-era")).toBe(HikidashiEra);
    expect(customElements.get("hikidashi-numerals")).toBe(HikidashiNumerals);
  });

  it("supports host tag names without overwriting an existing definition", () => {
    class HostEra extends HTMLElement {}
    customElements.define("article-era", HostEra);
    defineEra("article-era");
    defineEra("article-japanese-era");
    defineFurigana("article-furigana");
    defineNumerals("article-numerals");
    const numerals = customElements.get("article-numerals");
    defineNumerals("article-numerals");

    expect(customElements.get("article-era")).toBe(HostEra);
    expect(customElements.get("article-numerals")).toBe(numerals);
    expect(document.createElement("article-japanese-era")).toBeInstanceOf(HikidashiEra);
    expect(document.createElement("article-furigana")).toBeInstanceOf(HikidashiFurigana);
    expect(document.createElement("article-numerals")).toBeInstanceOf(HikidashiNumerals);
  });
});

describe("using the text-tool elements", () => {
  it("renders native ruby and sends a structured result to the host callback", () => {
    const tool = new HikidashiFurigana();
    const onChange = vi.fn();
    const notifications: { type: string; detail: unknown }[] = [];
    tool.options = { onChange };
    for (const type of ["hikidashi-change", "hikidashi-load"]) {
      document.body.addEventListener(
        type,
        (event) => notifications.push({ type, detail: (event as CustomEvent).detail }),
        {
          once: true,
        },
      );
    }

    tool.text = "形が合う";
    tool.reading = "かたちがあう";
    expect(tool.getAttribute("text")).toBe("形が合う");
    expect(tool.getAttribute("reading")).toBe("かたちがあう");
    expect(onChange).not.toHaveBeenCalled();
    document.body.append(tool);

    expect([...tool.querySelectorAll("ruby rt")].map((rt) => rt.textContent)).toEqual(["かたち", "あ"]);
    expect(tool.querySelector(".hk-result")?.textContent).toBe("形(かたち)が合(あ)う");
    expect(tool.result).toEqual([
      { kind: "kanji", text: "形", reading: "かたち" },
      { kind: "kana", text: "が", reading: "が" },
      { kind: "kanji", text: "合", reading: "あ" },
      { kind: "okurigana", text: "う", reading: "う" },
    ]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(tool.result);
    expect(notifications).toEqual([
      { type: "hikidashi-change", detail: { kind: "furigana", valid: true } },
      { type: "hikidashi-load", detail: { kind: "furigana", valid: true } },
    ]);
  });

  it("distinguishes an exact date from a western year and accepts a named era year", () => {
    const tool = new HikidashiEra();
    document.body.append(tool);
    expect(tool.querySelector(".hk-result")?.textContent).toBe("令和元年");

    tool.value = "1989-01-07";
    expect(tool.result).toMatchObject({ era: { kanji: "昭和" }, year: 64, westernYear: 1989 });
    tool.value = "1989";
    expect(tool.result).toMatchObject({ era: { kanji: "平成" }, year: 1, westernYear: 1989 });
    tool.gannen = false;
    expect(tool.querySelector(".hk-result")?.textContent).toBe("平成1年");
    tool.value = "令和6年";
    tool.format = "romaji";
    expect(tool.querySelector(".hk-result")?.textContent).toBe("Reiwa 6");
    expect([tool.value, tool.format, tool.gannen]).toEqual(["令和6年", "romaji", "false"]);
  });

  it("writes formal numerals, reads irregular pronunciations and parses English words", () => {
    const tool = new HikidashiNumerals();
    document.body.append(tool);

    tool.value = 123;
    tool.formal = true;
    expect(tool.result).toBe("百弐拾参");
    tool.mode = "read";
    tool.value = "三百";
    expect(tool.result).toBe("さんびゃく");
    tool.mode = "parse";
    tool.value = "two thousand";
    expect(tool.result).toBe(2_000);
    expect(tool.querySelector(".hk-result")?.textContent).toBe("2000");
    expect([tool.value, tool.mode, tool.formal]).toEqual(["two thousand", "parse", "true"]);
  });

  it("announces invalid input in English, Japanese or French, by the page language and clears the error after correction", () => {
    const tool = new HikidashiEra();
    const onError = vi.fn();
    const errors: unknown[] = [];
    tool.addEventListener("hikidashi-error", (event) => errors.push((event as CustomEvent).detail));
    tool.options = { onError };
    document.documentElement.lang = "ja-JP";
    document.body.append(tool);
    tool.value = "2026-02-30";

    const japanese = "入力を読み取れません。値を確認してください。";
    expect(tool.result).toBeNull();
    expect(tool.querySelector('[role="status"]')?.textContent).toBe(japanese);
    expect(onError).toHaveBeenCalledExactlyOnceWith({ message: japanese });
    expect(errors).toEqual([{ kind: "era", message: japanese }]);

    tool.lang = "en";
    expect(tool.querySelector('[role="status"]')?.textContent).toBe("The input could not be read. Check the value.");
    tool.lang = "fr-CA";
    const french = "La saisie n'a pas pu être lue. Vérifiez la valeur.";
    expect(tool.querySelector('[role="status"]')?.textContent).toBe(french);
    expect(errors.at(-1)).toEqual({ kind: "era", message: french });
    tool.value = "2019-05-01";
    expect(tool.querySelector('[role="status"]')).toBeNull();
    expect(tool.querySelector('[aria-live="polite"]')?.textContent).toBe("令和元年");
  });

  it("restores the host's accessible name and width when presentation attributes are removed", () => {
    const tool = new HikidashiFurigana();
    tool.style.width = "270px";
    tool.setAttribute("role", "note");
    document.body.append(tool);

    tool.size = "medium";
    expect(tool.style.width).toBe("480px");
    tool.width = 5_000;
    expect(tool.style.width).toBe("2000px");
    tool.width = null;
    tool.size = "large";
    expect(tool.style.width).toBe("640px");
    tool.size = "small";
    expect(tool.style.width).toBe("320px");
    tool.size = null;
    expect(tool.style.width).toBe("270px");

    tool.theme = "dark";
    expect(tool.style.colorScheme).toBe("dark");
    tool.theme = null;
    expect(tool.style.colorScheme).toBe("light dark");
    tool.label = "Article reading";
    expect(tool.getAttribute("role")).toBe("group");
    expect(tool.getAttribute("aria-label")).toBe("Article reading");
    tool.label = null;
    expect(tool.getAttribute("role")).toBe("note");
    expect(tool.hasAttribute("aria-label")).toBe(false);
  });
});

describe("mistakes found in review", () => {
  it("keeps properties set before the element was registered", () => {
    const early = document.createElement("late-era") as HikidashiEra;
    const onChange = vi.fn();
    early.options = { onChange };
    early.value = "1989-01-07";
    early.gannen = false;
    document.body.append(early);
    defineEra("late-era");
    customElements.upgrade(early);

    expect(early.getAttribute("value")).toBe("1989-01-07");
    expect(early.querySelector(".hk-result")?.textContent).toBe("昭和64年");
    expect(onChange).toHaveBeenLastCalledWith(early.result);
  });

  it("does not take a mistake in the host's callback for input it cannot read", () => {
    const tool = new HikidashiEra();
    const errors = vi.fn();
    tool.addEventListener("hikidashi-error", errors);
    document.body.append(tool);
    tool.options = {
      onChange: () => {
        throw new Error("host");
      },
    };
    expect(() => tool.connectedCallback()).toThrow("host");
    expect(tool.result).toMatchObject({ year: 1 });
    expect(tool.querySelector(".hk-result")?.textContent).toBe("令和元年");
    expect(errors).not.toHaveBeenCalled();
  });
});

describe("a listener that changes the value", () => {
  it("leaves the host's callback with the newest result only", () => {
    const tool = new HikidashiEra();
    document.body.append(tool);
    const onChange = vi.fn();
    tool.options = { onChange };
    tool.addEventListener("hikidashi-change", () => {
      if (tool.value !== "1989-01-07") tool.value = "1989-01-07";
    });
    tool.value = "2019-05-01";
    expect(onChange.mock.calls.map(([result]) => result.year)).toEqual([64]);
  });

  it("does not report an input that has already been corrected", () => {
    const tool = new HikidashiEra();
    document.body.append(tool);
    const onError = vi.fn();
    tool.options = { onError };
    tool.addEventListener("hikidashi-error", () => {
      if (tool.value !== "1989") tool.value = "1989";
    });
    tool.value = "no";
    expect(onError).not.toHaveBeenCalled();
  });
});

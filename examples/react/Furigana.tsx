import "@johnmorrisdotca/hikidashi/element/define";
import { createElement } from "react";

export function JapaneseFurigana() {
  return createElement("hikidashi-furigana", {
    text: "食べる",
    reading: "たべる",
    size: "medium",
  });
}

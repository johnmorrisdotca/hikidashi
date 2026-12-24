import "@johnmorrisdotca/hikidashi/element/define";
import { createApp, h } from "vue";

createApp({
  render: () => h("hikidashi-furigana", {
    text: "食べる",
    reading: "たべる",
    size: "medium",
  }),
}).mount("#tool");

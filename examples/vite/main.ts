import "@johnmorrisdotca/hikidashi/element/define";

const tool = document.createElement("hikidashi-furigana");
for (const [name, value] of Object.entries({
  text: "食べる",
  reading: "たべる",
  size: "medium",
}))
  tool.setAttribute(name, value);
document.querySelector("#tool")!.append(tool);

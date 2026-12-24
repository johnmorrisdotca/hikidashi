import { createRoot } from "react-dom/client";
import { JapaneseFurigana } from "./Furigana";

createRoot(document.querySelector("#tool")!).render(<JapaneseFurigana />);

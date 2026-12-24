import { eraOnDate, formatEraYearJapanese } from "@johnmorrisdotca/hikidashi/wareki";

const day = eraOnDate("2019-05-01");
console.log(day === null ? "" : formatEraYearJapanese(day, { gannen: true }));

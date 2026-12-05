// يولّد @font-face لخط ثمانية من الملفات الموجودة في src/fonts/thmanyah/
// حمّل الخط من الموقع الرسمي فقط: https://font.thmanyah.com
import { readdirSync, writeFileSync, readFileSync } from "node:fs";

const dir = "src/fonts/thmanyah";
const files = readdirSync(dir).filter((f) => /\.(woff2|woff|otf|ttf)$/i.test(f));
const weights = { thin: 100, light: 300, regular: 400, book: 400, medium: 500, semibold: 600, bold: 700, black: 900, heavy: 900 };
const fmt = { woff2: "woff2", woff: "woff", otf: "opentype", ttf: "truetype" };
const pick = {};
for (const f of files) {
  const low = f.toLowerCase().replace(/[\s_]/g, "-");
  let family = null;
  if (low.includes("serif") && low.includes("display")) family = "Thmanyah Serif Display";
  else if (low.includes("serif") && low.includes("text")) family = "Thmanyah Serif Text";
  else if (low.includes("sans")) family = "Thmanyah Sans";
  if (!family) continue;
  const wKey = Object.keys(weights).sort((a, b) => b.length - a.length).find((k) => low.includes(k)) || "regular";
  const ext = f.split(".").pop().toLowerCase();
  const key = family + weights[wKey];
  const rank = ["woff2", "woff", "otf", "ttf"].indexOf(ext);
  if (!pick[key] || rank < pick[key].rank) pick[key] = { family, weight: weights[wKey], f, ext, rank };
}
const header = readFileSync("src/fonts.css", "utf8").split("*/")[0] + "*/\n";
const faces = Object.values(pick).map(({ family, weight, f, ext }) =>
  `@font-face {\n  font-family: "${family}";\n  src: url("./fonts/thmanyah/${f}") format("${fmt[ext]}");\n  font-weight: ${weight};\n  font-display: swap;\n}`
).join("\n\n");
writeFileSync("src/fonts.css", header + "\n" + faces + "\n");
console.log(`تمت إضافة ${Object.keys(pick).length} وزن:`, Object.keys(pick).join(", ") || "لا شي — حط الملفات في " + dir);

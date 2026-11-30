import fs from "fs";

const xml = fs.readFileSync("C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/document.xml", "utf8");
console.log("Length of document.xml:", xml.length);

// Print text content snippet
const matches = xml.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
if (matches) {
  console.log("Total text nodes:", matches.length);
  const textSample = matches.slice(0, 30).map(m => m.replace(/<\/?[^>]+(>|$)/g, "")).join(" | ");
  console.log("Sample text:\n", textSample);
}

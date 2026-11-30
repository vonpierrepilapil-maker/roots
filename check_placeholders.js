import fs from "fs";

const footerXml = fs.readFileSync("C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/footer1.xml", "utf8");
console.log("Footer text matches:", footerXml.match(/<w:t[^>]*>(.*?)<\/w:t>/g));

const docXml = fs.readFileSync("C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/document.xml", "utf8");

// Print all text nodes with indices
const regex = /<w:t[^>]*>(.*?)<\/w:t>/g;
let match;
let i = 0;
while ((match = regex.exec(docXml)) !== null) {
  console.log(`[${i++}] ${match[1]}`);
}

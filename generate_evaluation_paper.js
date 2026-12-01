import fs from "fs";
import path from "path";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
} from "docx";

const CELL_BORDER = {
  top: { style: BorderStyle.SINGLE, size: 4, color: "BFCCBE" },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: "BFCCBE" },
  left: { style: BorderStyle.SINGLE, size: 4, color: "BFCCBE" },
  right: { style: BorderStyle.SINGLE, size: 4, color: "BFCCBE" },
};

function cell(text, { bold = false, width = 20, center = false, bg } = {}) {
  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    shading: bg ? { fill: bg } : undefined,
    borders: CELL_BORDER,
    children: [
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { before: 60, after: 60 },
        children: [
          new TextRun({
            text,
            bold,
            size: 20,
            font: "Calibri",
            color: "18261E",
          }),
        ],
      }),
    ],
  });
}

function heading(text) {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 24,
        font: "Calibri",
        color: "1B3A2B",
      }),
    ],
  });
}

const ISO_ITEMS = [
  ["Functional Suitability", "1. The Ormoc City GIS map accurately displays parcels, allows hectare measurement, and restricts pins within Ormoc City."],
  ["Functional Suitability", "2. The AI Ecological Intelligence Engine provides clear species recommendations, carbon, stormwater, and budget estimates."],
  ["Functional Suitability", "3. The CENRO Forester approval/decline workflow, QR volunteer check-in, and Canopy & Survival photo analyzer work as intended."],
  ["Performance Efficiency", "4. The web portal loads quickly and updates map layers, charts, and Supabase records without noticeable lag."],
  ["Usability", "5. The interface, navigation tabs, and labels are clear, intuitive, and easy to learn without technical training."],
  ["Usability", "6. The system provides helpful feedback messages (toasts, validation warnings, and status badges)."],
  ["Reliability", "7. Submitted proposals, QR attendance logs, and canopy audits persist accurately across page reloads and cloud sync."],
  ["Reliability", "8. The system prevents invalid actions such as duplicate QR check-ins or out-of-bounds pins."],
  ["Security", "9. Supabase Authentication and Role-Based Access Control properly separate Resident/Volunteer and CENRO Forester permissions."],
  ["Security", "10. Volunteer and proposal records are handled securely in compliance with RA 10173 (Data Privacy Act)."],
];

const SUS_ITEMS = [
  "1. I think that I would like to use this system frequently.",
  "2. I found the system unnecessarily complex.",
  "3. I thought the system was easy to use.",
  "4. I think that I would need the support of a technical person to be able to use this system.",
  "5. I found the various functions in this system were well integrated.",
  "6. I thought there was too much inconsistency in this system.",
  "7. I would imagine that most people would learn to use this system very quickly.",
  "8. I found the system very cumbersome to use.",
  "9. I felt very confident using the system.",
  "10. I needed to learn a lot of things before I could get going with this system.",
];

async function buildEvaluationDoc() {
  const doc = new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 900, bottom: 900, left: 1000, right: 1000 } },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "WESTERN LEYTE COLLEGE OF ORMOC CITY, INC.", bold: true, size: 26, font: "Calibri", color: "1B3A2B" }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 140 },
            children: [
              new TextRun({ text: "College of Information and Communications Technology Education (CICTE)\nA. Bonifacio St., Ormoc City, Leyte", size: 20, font: "Calibri", color: "4A5A50" }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 80, after: 160 },
            children: [
              new TextRun({
                text: "SYSTEM EVALUATION QUESTIONNAIRE (ISO/IEC 25010 & SUS)\nROOTS: Tree Survival & Ecological Intelligence Portal (Ormoc City)",
                bold: true,
                size: 22,
                font: "Calibri",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({
                text: "Informed Consent (RA 10173 – Data Privacy Act of 2012): Participation in this evaluation is voluntary. Your responses will be kept strictly confidential and used solely for academic capstone evaluation of the ROOTS platform.",
                italics: true,
                size: 19,
                font: "Calibri",
                color: "3A4B3E",
              }),
            ],
          }),

          heading("Part I. Respondent Profile"),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({ text: "Name (Optional): ____________________________________   Date: ___________________", size: 20, font: "Calibri" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 160 },
            children: [
              new TextRun({ text: "Role:   [  ] CENRO / Municipal Forester     [  ] IT Faculty / Specialist     [  ] WLC Student / Volunteer / NGO", size: 20, font: "Calibri" }),
            ],
          }),

          heading("Part II. ISO/IEC 25010 Software Quality Evaluation"),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: "Scale:  5 = Very Acceptable (Excellent)   4 = Acceptable (Good)   3 = Moderately Acceptable (Fair)   2 = Slightly Acceptable (Poor)   1 = Not Acceptable",
                size: 19,
                bold: true,
                font: "Calibri",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell("Criteria", { bold: true, width: 20, bg: "EAF2EC" }),
                  cell("Evaluation Statement", { bold: true, width: 55, bg: "EAF2EC" }),
                  cell("5", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("4", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("3", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("2", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("1", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                ],
              }),
              ...ISO_ITEMS.map(
                ([cat, stmt]) =>
                  new TableRow({
                    children: [
                      cell(cat, { bold: true, width: 20 }),
                      cell(stmt, { width: 55 }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                    ],
                  })
              ),
            ],
          }),

          heading("Part III. System Usability Scale (SUS)"),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: "Scale:  1 = Strongly Disagree   2 = Disagree   3 = Neutral   4 = Agree   5 = Strongly Agree",
                size: 19,
                bold: true,
                font: "Calibri",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell("SUS Statement", { bold: true, width: 75, bg: "EAF2EC" }),
                  cell("1", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("2", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("3", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("4", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                  cell("5", { bold: true, width: 5, center: true, bg: "EAF2EC" }),
                ],
              }),
              ...SUS_ITEMS.map(
                (stmt) =>
                  new TableRow({
                    children: [
                      cell(stmt, { width: 75 }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                      cell("", { width: 5, center: true }),
                    ],
                  })
              ),
            ],
          }),

          heading("Part IV. Comments & Recommendations"),
          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({ text: "_____________________________________________________________________________________________", size: 20, font: "Calibri" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({ text: "_____________________________________________________________________________________________", size: 20, font: "Calibri" }),
            ],
          }),
          new Paragraph({
            spacing: { before: 120 },
            children: [
              new TextRun({ text: "Evaluator Signature: _____________________________", size: 20, font: "Calibri" }),
            ],
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = path.resolve("C:/Users/pilap/OneDrive/Desktop/ROOTS/ROOTS_Evaluation_Paper_ISO25010_SUS.docx");
  fs.writeFileSync(outPath, buffer);
  console.log("Generated:", outPath);
}

buildEvaluationDoc();

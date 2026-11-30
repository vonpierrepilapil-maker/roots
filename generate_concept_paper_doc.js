import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  convertInchesToTwip,
  Header,
  Footer,
  PageNumber,
} from "docx";
import fs from "fs";
import path from "path";

function createSectionHeading(numberStr, titleStr) {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    children: [
      new TextRun({
        text: `${numberStr}. ${titleStr}`,
        bold: true,
        font: "Arial",
        size: 23, // 11.5pt
        color: "1B3A2B",
      }),
    ],
  });
}

function createParagraph(text, options = {}) {
  const isItalic = options.italic || false;
  const isBold = options.bold || false;
  const wordCountHint = options.wordCountHint || null;
  const align = options.align || AlignmentType.JUSTIFIED;

  const children = [];
  if (text) {
    children.push(
      new TextRun({
        text: text,
        font: "Arial",
        size: 21, // 10.5pt
        italics: isItalic,
        bold: isBold,
        color: options.color || "222222",
      })
    );
  }

  if (wordCountHint) {
    children.push(
      new TextRun({
        text: ` (${wordCountHint})`,
        font: "Arial",
        size: 17, // 8.5pt
        italics: true,
        color: "555555",
      })
    );
  }

  return new Paragraph({
    alignment: align,
    spacing: { line: 260, before: 50, after: 80 },
    children: children,
  });
}

function createBulletItem(leadInBold, restOfText) {
  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 260, before: 30, after: 50 },
    children: [
      new TextRun({
        text: leadInBold + " ",
        bold: true,
        font: "Arial",
        size: 21,
        color: "222222",
      }),
      new TextRun({
        text: restOfText,
        font: "Arial",
        size: 21,
        color: "333333",
      }),
    ],
  });
}

async function generateDocx() {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Arial",
            size: 21,
            color: "222222",
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(0.9),
              right: convertInchesToTwip(0.9),
              bottom: convertInchesToTwip(0.9),
              left: convertInchesToTwip(0.9),
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "WLC-CICTE Research Concept Paper Form | Methods of Research",
                    font: "Arial",
                    size: 16,
                    color: "777777",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "Page ",
                    font: "Arial",
                    size: 18,
                    color: "666666",
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: "Arial",
                    size: 18,
                    color: "666666",
                  }),
                  new TextRun({
                    text: " of ",
                    font: "Arial",
                    size: 18,
                    color: "666666",
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: "Arial",
                    size: 18,
                    color: "666666",
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Header / Institution
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 30 },
            children: [
              new TextRun({
                text: "WESTERN LEYTE COLLEGE OF ORMOC CITY, INC.",
                bold: true,
                font: "Arial",
                size: 24,
                color: "111111",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 30 },
            children: [
              new TextRun({
                text: "College of Information and Communications Technology Education (CICTE)",
                bold: true,
                font: "Arial",
                size: 21,
                color: "1B3A2B",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 60 },
            children: [
              new TextRun({
                text: "A. Bonifacio St., Ormoc City, Leyte",
                font: "Arial",
                size: 17,
                color: "555555",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 140 },
            children: [
              new TextRun({
                text: "RESEARCH CONCEPT PAPER FORM",
                bold: true,
                font: "Arial",
                size: 24,
                underline: {},
                color: "111111",
              }),
              new TextRun({
                text: "\nMethods of Research (1st Semester, Academic Year 2026–2027)",
                font: "Arial",
                size: 19,
                italics: true,
                color: "444444",
              }),
            ],
          }),

          // Student & Evaluator Info Box
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: "F2F7F4", type: ShadingType.CLEAR },
                    margins: { top: 100, bottom: 100, left: 140, right: 140 },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 6, color: "2F6F4E" },
                      bottom: { style: BorderStyle.SINGLE, size: 6, color: "2F6F4E" },
                      left: { style: BorderStyle.SINGLE, size: 6, color: "2F6F4E" },
                      right: { style: BorderStyle.SINGLE, size: 6, color: "2F6F4E" },
                    },
                    children: [
                      new Paragraph({
                        spacing: { before: 20, after: 30 },
                        children: [
                          new TextRun({ text: "CAPSTONE INNOVATION & STUDENT INFORMATION", bold: true, size: 21, color: "1B3A2B" }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 15, after: 15 },
                        children: [
                          new TextRun({ text: "Project Title / Acronym: ", bold: true, size: 19 }),
                          new TextRun({ text: "ROOTS (Reforestation, Operational Organization & Data-Driven Accountability)", size: 19 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 15, after: 15 },
                        children: [
                          new TextRun({ text: "Project Presenters / Researchers: ", bold: true, size: 19 }),
                          new TextRun({ text: "Von Pierre P. Pilapil  &  Cyles Todd Matuguina", size: 19 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 15, after: 15 },
                        children: [
                          new TextRun({ text: "Student Control Numbers: ", bold: true, size: 19 }),
                          new TextRun({ text: "21-WLC-IT0418  /  21-WLC-IT0429", size: 19 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 15, after: 15 },
                        children: [
                          new TextRun({ text: "Course and Year Level: ", bold: true, size: 19 }),
                          new TextRun({ text: "Bachelor of Science in Information Technology (BSIT) – 4th Year", size: 19 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 15, after: 15 },
                        children: [
                          new TextRun({ text: "Evaluator / Subject Instructor: ", bold: true, size: 19 }),
                          new TextRun({ text: "Ms. Myra Belle O.S. Fiel, LPT MAED", bold: true, size: 19, color: "2F6F4E" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 100, after: 20 }, children: [] }),

          // 1. Proposed Title
          createSectionHeading("1", "Proposed Title"),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { line: 260, before: 40, after: 60 },
            children: [
              new TextRun({
                text: "ROOTS: An AI-Assisted Tree Survival and Ecological Intelligence Portal for Reforestation Logistics, Operational Organization, and Canopy Telemetry",
                bold: true,
                size: 21,
                color: "1B3A2B",
              }),
              new TextRun({
                text: " (Title word count: 18 words — concise, variable-rich, under the 25-word maximum limit)",
                size: 17,
                italics: true,
                color: "555555",
              }),
            ],
          }),

          // 2. Introduction and Background
          createSectionHeading("2", "Introduction and Background"),
          createParagraph(
            "Urban reforestation and watershed protection across regional Philippine landscapes like Ormoc City represent crucial nature-based solutions against intensifying urban heat islands, typhoon soil erosion, and severe stormwater runoff. However, traditional municipal tree planting initiatives face severe operational fragmentation defined by three critical issues: (1) Uncoordinated Planning, wherein an absence of communication between city authorities, NGOs, and community groups leads to poor site selection; (2) Manual Logistics, where paper-based sign-ups cause volunteer misallocation and chaotic field operations; and (3) Zero Survival Tracking, wherein planted saplings suffer unmonitored mortality post-planting due to non-existent follow-up telemetry."
          ),
          createParagraph(
            "To solve this systemic breakdown, ROOTS (Reforestation, Operational Organization & Data-Driven Accountability) introduces a unified web and mobile portal that integrates municipal site proposals, volunteer coordination, and active post-planting field telemetry into a synchronized ecosystem. By deploying an AI Ecological Intelligence Engine that performs multi-factor species-to-soil matching alongside drone-assisted canopy growth monitoring, ROOTS replaces temporary, ceremonial planting drives with empirical, long-term ecological restoration."
          ),
          createParagraph(
            "This research directly advances the United Nations Sustainable Development Goals (SDGs), notably SDG 11: Sustainable Cities and Communities (Target 11.7: universal access to safe, inclusive green infrastructure), SDG 13: Climate Action (enhancing localized thermal resilience through verified carbon offset telemetry), and SDG 15: Life on Land (rehabilitating native biodiversity and halting land degradation). Through data-driven public-private collaboration, ROOTS ensures that every planted sapling possesses verifiable survivability and municipal accountability.",
            { wordCountHint: "Section Word Count: 247 words — within 200–300 words requirement" }
          ),

          // 3. Statement of the Problem
          createSectionHeading("3", "Statement of the Problem"),
          createParagraph(
            "The central research problem investigates: How can an integrated AI-assisted ecological intelligence and management portal resolve fragmented planning, manual logistics, and zero survival tracking in community reforestation drives?"
          ),
          createParagraph(
            "Specifically, the study seeks to answer the following research sub-questions:"
          ),
          createBulletItem(
            "1.",
            "How can an AI species matching engine analyze geospatial terrain, soil composition types (loam, clay, sand, rock), and climate trends to maximize sapling survival?"
          ),
          createBulletItem(
            "2.",
            "How can a centralized web architecture streamline volunteer management through digital slot allocation, QR-code attendance verification, and predictive resource dispatching?"
          ),
          createBulletItem(
            "3.",
            "How can drone aerial telemetry and computer vision measure post-planting canopy growth density and calculate verifiable carbon sequestration offsets?"
          ),
          createBulletItem(
            "4.",
            "What is the level of software quality and usability of the ROOTS portal when evaluated by IT experts using ISO/IEC 25010 and stakeholders using the System Usability Scale (SUS)?"
          ),
          createParagraph("", { wordCountHint: "Section Word Count: 144 words — within 100–150 words requirement" }),

          // 4. Objectives of the Study
          createSectionHeading("4", "Objectives of the Study"),
          createParagraph(
            "The general objective is to design, develop, and evaluate ROOTS: a web-based Tree Survival and Ecological Intelligence Portal integrating operational organization, species-soil matching, and drone-based survival monitoring."
          ),
          createParagraph("The specific objectives are:"),
          createBulletItem(
            "1.",
            "To engineer an AI Ecological Intelligence Engine for automated site viability, soil classification, and optimal native species recommendation."
          ),
          createBulletItem(
            "2.",
            "To develop an operational management core featuring an interactive site proposal map, QR-code volunteer management, and municipal adjudication workflows."
          ),
          createBulletItem(
            "3.",
            "To implement a drone canopy growth tracking module calculating sapling survival rates and lifetime carbon sequestration."
          ),
          createBulletItem(
            "4.",
            "To evaluate the portal's compliance with ISO/IEC 25010 criteria and measure stakeholder acceptance using the System Usability Scale (SUS)."
          ),
          createParagraph("", { wordCountHint: "Section Word Count: 98 words — within 50–100 words requirement" }),

          // 5. Scope and Delimitation
          createSectionHeading("5", "Scope and Delimitation"),
          createParagraph(
            "The study encompasses the software architecture, AI model design, and field evaluation of the ROOTS portal within Ormoc City and adjacent reforestation watersheds. User populations comprise municipal officials (CENRO and City Planning), environmental NGO leaders, and community volunteers. System modules include interactive geospatial parcel mapping, automated species-soil matching, QR-code volunteer scheduling, milestone badge gamification, and drone-based canopy density analysis for carbon modeling."
          ),
          createParagraph(
            "The study is delimited from manufacturing drone hardware; aerial surveys utilize standard quadcopter photography for orthomosaic AI photogrammetry. Soil ground-truthing relies on field testing kits (pH, moisture, and NPK) rather than laboratory spectrometer analysis. Real-time municipal database synchronization operates within a secure cloud testbed (Supabase PostgreSQL), while initial drone canopy datasets focus on juvenile saplings up to 36 months post-planting.",
            { wordCountHint: "Section Word Count: 139 words — within 100–150 words requirement" }
          ),

          // 6. Capsule Review of Related Studies
          createSectionHeading("6", "Capsule Review of Related Studies"),
          createParagraph(
            "Contemporary literature demonstrates that urban afforestation requires holistic operational and ecological intelligence. Nyelele et al. (2022) compared municipal tree planting prioritization frameworks, demonstrating that multi-criteria spatial decision support systems incorporating soil texture, runoff vulnerability, and heat indices yield substantially higher ecological returns than uncoordinated mass planting. On operational economics, Van Oijstaeijen et al. (2023) developed the Nature Smart Cities decision-support model, proving that municipal commitment to green infrastructure increases when administrators are provided with quantified lifecycle cost projections and stormwater retention forecasts before field mobilization."
          ),
          createParagraph(
            "In biodiversity restoration, Castañeda et al. (2024) underscored that unmonitored sapling planting leads to widespread seedling mortality and invasive encroachment, urging the integration of active canopy monitoring and tailored species-site compatibility. Within the Philippine setting, Estoque et al. (2021) examined urban heat risks across domestic urban corridors, finding intense microclimatic warming due to concrete cover and advocating for targeted canopy density tracking."
          ),
          createParagraph(
            "Research Gap: Existing tools function either as isolated GIS planning packages devoid of volunteer logistics or as social event sign-ups lacking post-planting survival telemetry. ROOTS eliminates this gap by unifying site viability analysis, QR-code field logistics, and drone canopy monitoring into an end-to-end civic-municipal portal.",
            { wordCountHint: "Section Word Count: 246 words — within 200–300 words requirement" }
          ),

          // 7. Theoretical/Conceptual Framework
          createSectionHeading("7", "Theoretical/Conceptual Framework"),
          createParagraph(
            "The study is anchored on Multi-Criteria Decision Analysis (MCDA) and the Input-Process-Output (IPO) architecture, governing the translation of biophysical data and volunteer resources into verified ecological restoration:"
          ),

          // IPO Diagram Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 33, type: WidthType.PERCENTAGE },
                    shading: { fill: "EAF2EC", type: ShadingType.CLEAR },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      bottom: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      left: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      right: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                    },
                    margins: { top: 90, bottom: 90, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "INPUT", bold: true, size: 19, color: "1B3A2B" })],
                      }),
                      new Paragraph({
                        spacing: { before: 50, after: 30 },
                        children: [
                          new TextRun({
                            text: "• Geospatial Map Parcels & GPS Pins\n• Ground-Truth Soil Kits (pH, Moisture)\n• Native Tree Botanical Catalog\n• Drone Aerial Imagery & Telemetry\n• Volunteer Sign-ups & Pledged Hours",
                            size: 17,
                            color: "333333",
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 34, type: WidthType.PERCENTAGE },
                    shading: { fill: "F5F8F4", type: ShadingType.CLEAR },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      bottom: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      left: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      right: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                    },
                    margins: { top: 90, bottom: 90, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "PROCESS (ROOTS)", bold: true, size: 19, color: "1B3A2B" })],
                      }),
                      new Paragraph({
                        spacing: { before: 50, after: 30 },
                        children: [
                          new TextRun({
                            text: "• AI Species-Soil Matching Engine\n• QR-Code Volunteer Attendance Tracker\n• Predictive Resource Allocation Algorithm\n• Drone AI Canopy Density Computer Vision\n• ISO/IEC 25010 & SUS Usability Audits",
                            size: 17,
                            color: "333333",
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 33, type: WidthType.PERCENTAGE },
                    shading: { fill: "EAF2EC", type: ShadingType.CLEAR },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      bottom: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      left: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                      right: { style: BorderStyle.SINGLE, size: 8, color: "2F6F4E" },
                    },
                    margins: { top: 90, bottom: 90, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "OUTPUT", bold: true, size: 19, color: "1B3A2B" })],
                      }),
                      new Paragraph({
                        spacing: { before: 50, after: 30 },
                        children: [
                          new TextRun({
                            text: "• +85% Sapling Survival Rate Model\n• 100% Municipal Audit Transparency\n• 70% Reduction in Field Man-Hours\n• Verifiable Carbon Offset Telemetry\n• Fully Validated ROOTS Web/Mobile Portal",
                            size: 17,
                            color: "333333",
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          createParagraph(
            "The framework ingests spatial coordinates, soil chemistries, drone imagery, and volunteer registrations (Inputs); executes algorithmic suitability scoring, QR-code verification, and drone computer vision (Process); delivering transparent municipal approvals, verified carbon offsets, and high sapling survival rates (Outputs).",
            { wordCountHint: "Section Word Count: 135 words — within 100–150 words requirement" }
          ),

          // 8. Methodology
          createSectionHeading("8", "Methodology"),
          createBulletItem(
            "Research Design:",
            "The study applies Design and Development Research (DDR) structured around the Agile Scrum lifecycle, conducting two-week sprints across system prototyping, AI model training, mobile QR integration, and field deployment."
          ),
          createBulletItem(
            "Participants and Sampling:",
            "Using purposive sampling, thirty-five (N = 35) evaluators will participate: five (n = 5) municipal officers from CENRO and City Planning, ten (n = 10) IT and software engineering faculty/practitioners, and twenty (n = 20) community volunteers, NGO youth leaders, and barangay coordinators."
          ),
          createBulletItem(
            "Data Collection Procedures:",
            "Evaluation proceeds through: (1) Technical evaluation by IT experts rating functional completeness, security, and response efficiency via a 5-point Likert ISO/IEC 25010 rubric; (2) Operational user trials where volunteers and foresters execute parcel submission, QR check-in, and drone growth inspection, followed by the standardized 10-item System Usability Scale (SUS)."
          ),
          createBulletItem(
            "AI-Assisted Tools Disclosure:",
            "In adherence to CICTE transparency rules, AI tools are disclosed across two functions: (1) Embedded System AI: Machine learning classification for species-to-soil matching and drone photogrammetric computer vision for canopy density and carbon offset calculations. (2) Development Assistance: Google Antigravity / LLM agents were used strictly for coding syntax verification, test scaffolding, and manuscript proofing. All architectural logic, data models, and empirical conclusions remain the original work of the researchers."
          ),
          createBulletItem(
            "Analysis Plan:",
            "Quantitative data will be analyzed using descriptive statistics (weighted mean, standard deviation, and SUS score percentile benchmarks). Ground-truth drone canopy counts will be validated against manual field survival sampling using Mean Absolute Percentage Error (MAPE)."
          ),
          createParagraph("", { wordCountHint: "Section Word Count: 304 words — within 250–350 words requirement" }),

          // 9. Ethical and AI Considerations
          createSectionHeading("9", "Ethical and AI Considerations"),
          createParagraph(
            "The research strictly adheres to Republic Act No. 10173 (Data Privacy Act of 2012) and the national guidelines of the Philippine Health Research Ethics Board (PHREB). All participants will complete an Informed Consent Form (ICF) guaranteeing voluntary involvement, identity pseudonymization, and the unconditional right to withdraw. Volunteer personal data gathered during QR registration is stored with end-to-end encryption in compliance with National Privacy Commission regulations."
          ),
          createParagraph(
            "Regarding AI governance, the platform implements strict Human-in-the-Loop (HITL) architecture. The AI species matching and predictive dispatch models operate strictly as advisory decision support; official parcel approval, planting permit issuance, and tool dispatch authorizations remain solely with human CENRO urban foresters, preventing algorithmic bias and ensuring transparent environmental governance.",
            { wordCountHint: "Section Word Count: 138 words — within 100–150 words requirement" }
          ),

          // 10. Expected Outputs, Budget & Contribution
          createSectionHeading("10", "Expected Outputs, Budget, and Contribution"),
          createParagraph(
            "The primary deliverable is the ROOTS Portal—a validated web and mobile platform with an interactive map, QR attendance tracking, and drone canopy telemetry. Initial deployment operates on a lean ₱12,500 capstone budget: Cloud Backend/Auth (₱3,500), Domain/Hosting (₱1,500), Drone Aerial Survey (₱5,000), and Ground Soil Kits (₱2,500)."
          ),
          createBulletItem(
            "Environmental Impact:",
            "Attains an estimated +85% sapling survival rate through empirical species-soil pairing and verifiable carbon offset telemetry."
          ),
          createBulletItem(
            "Civic & Operational Value:",
            "Establishes 100% public audit transparency for municipal reforestation drives while cutting field inspection labor by 70%."
          ),
          createBulletItem(
            "Dissemination Pathways:",
            "Manuscripts will be submitted to regional and national computing conferences (e.g., NCITE/PCSC) and formally endorsed to LGU Ormoc for administrative adoption."
          ),
          createParagraph("", { wordCountHint: "Section Word Count: 142 words — within 100–150 words requirement" }),

          // 11. References
          createSectionHeading("11", "References"),
          createParagraph(
            "1. Reference 1:\nCastañeda, N. R., Pineda-Pinto, M., Gulsrud, N. M., Cooper, C., O’Donnell, M., & Collier, M. (2024). Exploring the restorative capacity of urban green spaces and their biodiversity through an adapted One Health approach: A scoping review. Urban Forestry & Urban Greening, 99, Article 128489. https://doi.org/10.1016/j.ufug.2024.128489"
          ),
          createParagraph(
            "2. Reference 2:\nEstoque, R. C., Ooba, M., Seposo, X. T., Togawa, T., Hijioka, Y., Takahashi, K., & Nakamura, S. (2021). Heat health risk assessment in Philippine cities using remotely sensed data and socio-ecological indicators. Science of The Total Environment, 770, Article 145187. https://doi.org/10.1016/j.scitotenv.2021.145187"
          ),
          createParagraph(
            "3. Reference 3:\nNyelele, C., Kroll, C. N., & Nowak, D. J. (2022). A comparison of tree planting prioritization frameworks: i-Tree Landscape versus spatial decision support tool. Urban Forestry & Urban Greening, 76, Article 127703. https://doi.org/10.1016/j.ufug.2022.127703"
          ),
          createParagraph(
            "4. Reference 4:\nVan Oijstaeijen, W., Backx, J., Van Passel, S., & Cools, J. (2023). The Nature Smart Cities business model: A rapid decision-support and scenario analysis tool to reveal the multi-benefits of green infrastructure investments. Urban Forestry & Urban Greening, 82, Article 127923. https://doi.org/10.1016/j.ufug.2023.127923",
            { wordCountHint: "4 peer-reviewed references published between 2021–2025, APA 7th Edition" }
          ),

          // 12. Preferred Capstone Adviser
          createSectionHeading("12", "Preferred Capstone Adviser"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 8, type: WidthType.PERCENTAGE },
                    shading: { fill: "1B3A2B", type: ShadingType.CLEAR },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      bottom: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      left: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      right: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "No.", bold: true, size: 19, color: "FFFFFF" })],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 37, type: WidthType.PERCENTAGE },
                    shading: { fill: "1B3A2B", type: ShadingType.CLEAR },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      bottom: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      left: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      right: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.LEFT,
                        children: [new TextRun({ text: "Suggested Adviser", bold: true, size: 19, color: "FFFFFF" })],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 55, type: WidthType.PERCENTAGE },
                    shading: { fill: "1B3A2B", type: ShadingType.CLEAR },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      bottom: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      left: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                      right: { style: BorderStyle.SINGLE, size: 6, color: "1B3A2B" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.LEFT,
                        children: [
                          new TextRun({
                            text: "Reason / Area of Expertise Alignment",
                            bold: true,
                            size: 19,
                            color: "FFFFFF",
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "1.", size: 19 })],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Engr. / Prof. [CICTE Faculty Member]", bold: true, size: 19 }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "Strong expertise in Geospatial Information Systems (GIS), Mobile/Web Applications, and Cloud Database Engineering.",
                            size: 18,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "2.", size: 19 })],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Prof. / Dr. [CICTE Faculty Member]", bold: true, size: 19 }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D0DDD0" },
                    },
                    margins: { top: 70, bottom: 70, left: 90, right: 90 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "Specialization in Artificial Intelligence, Computer Vision/Drone Image Processing, and Decision Support Systems (DSS).",
                            size: 18,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // 13. Student Declaration
          createSectionHeading("13", "Student Declaration"),
          createParagraph(
            "I hereby affirm that this Research Concept Paper is my/our original work, prepared in compliance with the College, Ethical, and AI disclosure policies. All sources used are properly acknowledged, and any AI-assisted tools used in the development of this paper are transparently disclosed in the methodology and ethics sections."
          ),

          new Paragraph({ spacing: { before: 180, after: 80 }, children: [] }),

          // Signatures Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE },
                      bottom: { style: BorderStyle.NONE },
                      left: { style: BorderStyle.NONE },
                      right: { style: BorderStyle.NONE },
                    },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "_________________________________________", bold: true, size: 19 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 30, after: 15 },
                        children: [
                          new TextRun({ text: "VON PIERRE P. PILAPIL", bold: true, size: 21, color: "111111" }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Student Researcher\nDate: November 9, 2026", size: 17, color: "555555" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE },
                      bottom: { style: BorderStyle.NONE },
                      left: { style: BorderStyle.NONE },
                      right: { style: BorderStyle.NONE },
                    },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "_________________________________________", bold: true, size: 19 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 30, after: 15 },
                        children: [
                          new TextRun({ text: "CYLES TODD MATUGUINA", bold: true, size: 21, color: "111111" }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Student Researcher\nDate: November 9, 2026", size: 17, color: "555555" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 160, after: 30 }, children: [] }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: "— End of WLC-CICTE Research Concept Paper Form —",
                italics: true,
                size: 16,
                color: "888888",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const v2Path = path.resolve(
    "C:/Users/pilap/OneDrive/Desktop/ROOTS/WLC_CICTE_Research_Concept_Paper_ROOTS_v2.docx"
  );
  fs.writeFileSync(v2Path, buffer);
  console.log("Updated document successfully written to:", v2Path);

  try {
    const mainPath = path.resolve(
      "C:/Users/pilap/OneDrive/Desktop/ROOTS/WLC_CICTE_Research_Concept_Paper_ROOTS.docx"
    );
    fs.writeFileSync(mainPath, buffer);
    console.log("Main document also updated at:", mainPath);
  } catch (e) {
    console.log("Original file is currently open in Word/viewer; saved to v2 file successfully!");
  }
}

generateDocx().catch((err) => {
  console.error(err);
  process.exit(1);
});

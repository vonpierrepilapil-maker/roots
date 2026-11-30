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

function createSectionHeading(title) {
  return new Paragraph({
    spacing: { before: 240, after: 80 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: "Arial",
        size: 24, // 12pt
        color: "111111",
      }),
    ],
  });
}

function createSubSectionHeading(title) {
  return new Paragraph({
    spacing: { before: 160, after: 60 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: "Arial",
        size: 22, // 11pt
        color: "1B3A2B",
      }),
    ],
  });
}

function createParagraph(text, options = {}) {
  const isItalic = options.italic || false;
  const isBold = options.bold || false;
  const indent = options.indent ? 720 : 0; // 0.5 inch first-line indent

  return new Paragraph({
    alignment: options.align || AlignmentType.JUSTIFIED,
    indent: { firstLine: indent },
    spacing: { line: 276, before: 40, after: 80 },
    children: [
      new TextRun({
        text: text,
        font: "Arial",
        size: 22, // 11pt
        italics: isItalic,
        bold: isBold,
        color: options.color || "222222",
      }),
    ],
  });
}

function createBulletItem(leadInBold, restOfText) {
  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 260, before: 30, after: 50 },
    children: [
      new TextRun({
        text: leadInBold ? leadInBold + " " : "",
        bold: true,
        font: "Arial",
        size: 22,
        color: "222222",
      }),
      new TextRun({
        text: restOfText,
        font: "Arial",
        size: 22,
        color: "333333",
      }),
    ],
  });
}

function createNumberedItem(numStr, leadInBold, restOfText) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 260, before: 40, after: 60 },
    indent: { left: 360, hanging: 360 },
    children: [
      new TextRun({
        text: `${numStr}\t`,
        bold: true,
        font: "Arial",
        size: 22,
        color: "111111",
      }),
      new TextRun({
        text: leadInBold ? leadInBold + " " : "",
        bold: true,
        font: "Arial",
        size: 22,
        color: "222222",
      }),
      new TextRun({
        text: restOfText,
        font: "Arial",
        size: 22,
        color: "333333",
      }),
    ],
  });
}

async function generateTemplateDocx() {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Arial",
            size: 22,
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
              top: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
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
                    text: "WLC-CICTE Methods of Research | Research Concept Paper",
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
                  new TextRun({ text: "Page ", font: "Arial", size: 18, color: "666666" }),
                  new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 18, color: "666666" }),
                  new TextRun({ text: " of ", font: "Arial", size: 18, color: "666666" }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: "Arial", size: 18, color: "666666" }),
                ],
              }),
            ],
          }),
        },
        children: [
          // =================== TITLE BLOCK ===================
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({
                text: "ROOTS: AN AI-ASSISTED TREE SURVIVAL AND ECOLOGICAL INTELLIGENCE PORTAL FOR REFORESTATION LOGISTICS AND CANOPY TELEMETRY",
                bold: true,
                font: "Arial",
                size: 24,
                color: "111111",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 60 },
            children: [
              new TextRun({
                text: "A Research Concept Paper Presented to the\nFaculty of the College of ICT and Engineering\nWestern Leyte College of Ormoc Inc.\nOrmoc City, Leyte",
                font: "Arial",
                size: 20,
                color: "333333",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 40 },
            children: [
              new TextRun({
                text: "In Partial Fulfillment of the\nRequirements for the Subject\nMethods of Research",
                font: "Arial",
                size: 20,
                italics: true,
                color: "333333",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 20 },
            children: [
              new TextRun({
                text: "By:\nPilapil, Von Pierre P. - 21-WLC-IT0418\nMatuguina, Cyles Todd - 21-WLC-IT0429",
                bold: true,
                font: "Arial",
                size: 22,
                color: "111111",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 20, after: 60 },
            children: [
              new TextRun({
                text: "Bachelor of Science in Information Technology – 4th Year (BSIT 4A)",
                font: "Arial",
                size: 20,
                color: "444444",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 200 },
            children: [
              new TextRun({
                text: "Cheryl M. Tarre",
                bold: true,
                font: "Arial",
                size: 22,
                color: "1B3A2B",
              }),
              new TextRun({
                text: "\nInstructor",
                font: "Arial",
                size: 19,
                color: "555555",
              }),
            ],
          }),

          // =================== 1. INTRODUCTION AND BACKGROUND ===================
          createSectionHeading("Introduction and Background"),
          createParagraph(
            "Urban reforestation and watershed protection across regional Philippine ecosystems represent vital nature-based strategies to counter escalating microclimatic degradation, typhoon-induced landslides, and severe stormwater runoff. In Ormoc City, the City Environment and Natural Resources Office (CENRO), in partnership with educational institutions such as Western Leyte College (WLC), civic non-government organizations (NGOs), and youth volunteers, regularly organizes community tree planting initiatives to restore green cover and protect vital river basins. Currently, municipal reforestation planning and community coordination are carried out through manual, fragmented methods: potential planting areas are nominated via physical letters, site evaluations rely on subjective ocular inspections without scientific soil profiling, volunteer attendance is recorded on paper sign-up sheets, and post-planting sapling survival is unmonitored once planting day concludes. Specific administrative workflows and field approval protocols will be further confirmed through structured interviews with CENRO personnel and observations of scheduled WLC National Service Training Program (NSTP) planting activities.",
            { indent: true }
          ),
          createParagraph(
            "This prevailing manual setup causes severe operational and ecological bottlenecks. For municipal administrators and foresters, processing paper-based site requests is labor-intensive, slow, and prone to communication lapses between city planners and grassroots organizers. For volunteer groups and student participants, paper registrations result in logistical misallocations, unbalanced volunteer-to-acreage ratios, and lack of verifiable civic service records. Most critically, because sapling survival is never digitally tracked post-planting, unmonitored saplings suffer high mortality rates (often exceeding 60–80%) caused by improper species-to-soil pairing, lack of weeding, and moisture stress. These recurring failures waste public funds, sapling nursery stocks, and community goodwill, transforming what should be permanent ecological restoration into temporary ceremonial exercises.",
            { indent: true }
          ),
          createParagraph(
            "To solve these challenges, this study proposes ROOTS: Tree Survival & Ecological Intelligence Portal, a hybrid web and mobile-based platform engineered to unite municipal site proposals, volunteer logistics, and long-term tree survival tracking into a single synchronized ecosystem. The platform features an interactive cartographic map for proposing and adjudicating planting parcels, an AI Ecological Intelligence Engine that evaluates soil profiles (loam, clay, sand, rock) to recommend optimal native tree species, mobile QR-code attendance scanning for field volunteers, and drone-assisted aerial photogrammetry to monitor canopy growth density and calculate 30-year carbon sequestration. As an important boundary, the system will not manufacture custom drone hardware—utilizing commercial quadcopters for flight sessions—nor will it perform laboratory-grade chemical soil spectrometry, relying instead on field testing kits (pH, moisture) and validated municipal soil classification layers. The platform also delimits from adjudicating legal land cadastre disputes.",
            { indent: true }
          ),
          createParagraph(
            "The study provides substantial benefits to key stakeholders: CENRO Ormoc gains a transparent, digitized approval queue and verified canopy records; Western Leyte College and civic volunteers receive automated service hour accounting and empirical environmental data; and future researchers acquire a replicable model of computer vision and participatory GIS. Furthermore, the study directly advances three United Nations Sustainable Development Goals (SDGs): SDG 11 (Sustainable Cities and Communities) by expanding accessible, climate-resilient urban green spaces; SDG 13 (Climate Action) by producing verified carbon offset telemetry to strengthen local disaster mitigation; and SDG 15 (Life on Land) by prioritizing indigenous tree species to rehabilitate native biodiversity corridors.",
            { indent: true }
          ),

          // =================== 2. STATEMENT OF THE PROBLEM ===================
          createSectionHeading("Statement of the Problem"),
          createParagraph(
            "Central question: How can a hybrid web and mobile-based ecological intelligence and management portal improve reforestation site selection, volunteer coordination, and sapling survival tracking in Ormoc City?",
            { isBold: true }
          ),
          createParagraph("Specifically, the study seeks to answer the following:"),
          createNumberedItem("1.", "How are reforestation site selection, municipal parcel approval, and volunteer tree planting drives currently conducted in Ormoc City?", ""),
          createNumberedItem("2.", "What problems do municipal foresters, NGO coordinators, and student volunteers encounter in the current manual setup regarding planning, logistics, and follow-up monitoring?", ""),
          createNumberedItem("3.", "What functional and non-functional requirements do the stakeholders need to streamline site proposals, volunteer slot management, and ecological tracking?", ""),
          createNumberedItem("4.", "How can an AI species-to-soil matching engine and drone aerial canopy telemetry be integrated into the portal to ensure optimal sapling survival and verifiable carbon sequestration while maintaining strict Human-in-the-Loop administrative oversight?", ""),
          createNumberedItem("5.", "How acceptable is the developed ROOTS portal in terms of functional suitability, performance efficiency, usability, reliability, and security based on ISO/IEC 25010?", ""),

          // =================== 3. OBJECTIVES OF THE STUDY ===================
          createSectionHeading("Objectives of the Study"),
          createParagraph(
            "General objective: To develop and evaluate ROOTS: a hybrid web and mobile-based Tree Survival and Ecological Intelligence Portal for managing reforestation site proposals, volunteer operations, and drone-assisted survival tracking in Ormoc City.",
            { isBold: true }
          ),
          createParagraph("Specific objectives:"),
          createNumberedItem("1.", "To describe the current reforestation site proposal, volunteer coordination, and tree monitoring processes in Ormoc City and determine the difficulties encountered by stakeholders.", ""),
          createNumberedItem("2.", "To identify the functional and non-functional requirements of municipal foresters, NGO coordinators, and student volunteers for an integrated digital reforestation system.", ""),
          createNumberedItem("3.", "To design and develop the ROOTS portal with an interactive cartographic map, an AI species-soil matching engine, QR-code volunteer attendance tracking, and a drone-assisted canopy growth telemetry dashboard.", ""),
          createNumberedItem("4.", "To evaluate the system using the ISO/IEC 25010 Software Product Quality Model across functional suitability, performance efficiency, usability, reliability, and security.", ""),

          // =================== 4. SCOPE AND DELIMITATION ===================
          createSectionHeading("Scope and Delimitation"),
          createParagraph(
            "Coverage: The study focuses on the design, development, and evaluation of ROOTS within the municipal territory of Ormoc City, Leyte, in coordination with CENRO Ormoc and Western Leyte College during Academic Year 2026–2027. The participant population comprises thirty-five (N = 35) respondents: five (n = 5) municipal foresters and city planning officers, ten (n = 10) IT faculty and software specialists, and twenty (n = 20) community volunteers, NGO youth leaders, and WLC students. The system includes five primary modules: (1) Interactive Cartographic Map for parcel nomination and custom GPS pin placement; (2) AI Species-Soil Matching Engine evaluating loam, clay, sand, and rock textures; (3) Mobile Volunteer Management with dynamic QR check-in; (4) Municipal Forester Adjudication Pipeline for official approval/rejection with condition remarks; and (5) Drone Telemetry Canopy Dashboard calculating survival rates and lifetime carbon yields.",
            { indent: true }
          ),
          createParagraph(
            "Delimitation: The study and system do not cover manufacturing unmanned aerial vehicle (UAV) hardware; flight sessions utilize existing commercial quadcopters equipped with 4K cameras. Soil agronomic data is obtained through municipal soil maps and portable digital chemical test kits (pH, moisture, NPK) rather than real-time embedded in-situ IoT telemetry or laboratory spectrometer analysis. The system does not resolve judicial land titles or cadastral boundary disputes, focusing strictly on biophysical planting feasibility. Mobile deployment is developed in React Native / Expo, optimized for Android devices; iOS release is scheduled for future work. The findings, soil weights, and species recommendations apply specifically to Ormoc City and Western Leyte College.",
            { indent: true }
          ),

          // =================== 5. CAPSULE REVIEW OF RELATED STUDIES ===================
          createSectionHeading("Capsule Review of Related Studies"),
          createParagraph(
            "Contemporary literature demonstrates that urban greening initiatives require structured decision-support tools to prevent high sapling mortality. Nyelele et al. (2022) conducted a comparative assessment between traditional canopy evaluation tools (such as i-Tree Landscape) and multi-criteria spatial decision support systems, surveying municipal urban forestry outcomes and finding that integrating biophysical indicators—including soil permeability, stormwater runoff vulnerability, and thermal deficits—generated substantially higher ecosystem returns than uniform, uncoordinated spatial distribution. Similarly, in a multi-city European investigation on green infrastructure economics, Van Oijstaeijen et al. (2023) introduced the Nature Smart Cities decision-support model and found that local government commitment to afforestation increases significantly when administrators are provided with quantified projections of stormwater interception and 25-to-30-year lifecycle maintenance costs prior to field mobilization.",
            { indent: true }
          ),
          createParagraph(
            "In related research on urban biodiversity, Castañeda et al. (2024) conducted a comprehensive scoping review on the restorative capacity of green spaces and emphasized that haphazard sapling planting without ecological compatibility modeling fosters invasive species vulnerability and diminishes native biodiversity. In the Philippine setting, Estoque et al. (2021) examined heat health risks across Philippine metropolitan hubs using remote sensing and socio-ecological indicators, finding severe microclimatic warming driven by the rapid expansion of impervious concrete surfaces and strongly advocating for data-driven urban canopy expansion aligned with geographic heat anomalies.",
            { indent: true }
          ),
          createParagraph(
            "Research gap: Still, the reviewed systems and studies exhibit significant operational gaps. Existing tools function either as highly technical, closed GIS software packages (e.g., ArcGIS, i-Tree) accessible solely to specialized researchers and entirely disconnected from public volunteer mobilization, or as basic social sign-up forms that offer zero post-planting survival telemetry. No reviewed study has developed an end-to-end, dual-role hybrid web and mobile platform that links grassroots citizens with municipal foresters, pairs real-time AI species-soil matching with QR-code field logistics, and verifies multi-year tree survival through drone canopy telemetry.",
            { indent: true }
          ),

          // =================== 6. THEORETICAL/CONCEPTUAL FRAMEWORK ===================
          createSectionHeading("Theoretical/Conceptual Framework"),
          createParagraph(
            "The study is guided by the Input-Process-Output (IPO) model, which explains how system requirements and empirical environmental data are transformed through software engineering and algorithmic processing into a functional, validated platform.",
            { indent: true }
          ),
          createParagraph(
            "The input consists of knowledge requirements (soil classification criteria, native tree botany, urban heat island indices, ISO/IEC 25010 metrics), software requirements (React, Vite, React Native/Expo, Supabase PostgreSQL, Python OpenCV photogrammetry), and hardware requirements (client PCs, smartphones with cameras, commercial quadcopter drone, and digital soil test kits). The process covers the Agile Scrum development lifecycle, including requirements gathering, UI/UX prototyping, database schema engineering, algorithmic scoring development, QR-code mobile scanner integration, drone aerial surveying, and ISO/IEC 25010 software quality evaluation. The output is the functional ROOTS Web and Mobile Portal, certified proposal dossiers, live survival telemetry dashboards, and the capstone manuscript. Continuous user feedback from foresters and volunteers during sprint testing returns to the input stage to drive iterative system refinements.",
            { indent: true }
          ),

          // Framework Table Diagram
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
                    margins: { top: 100, bottom: 100, left: 120, right: 120 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "INPUT", bold: true, size: 20, color: "1B3A2B" })],
                      }),
                      new Paragraph({
                        spacing: { before: 50, after: 30 },
                        children: [
                          new TextRun({
                            text: "• Knowledge Requirements:\n  - Soil agronomic parameters (loam, clay, sand, rock)\n  - Native species botanical profiles\n  - Heat island mitigation indices\n  - ISO/IEC 25010 quality model\n• Software Requirements:\n  - React 19, Vite 8, Node.js\n  - React Native / Expo\n  - Supabase PostgreSQL / Auth\n  - Python OpenCV / photogrammetry\n• Hardware Requirements:\n  - Admin PC & Android phones\n  - Commercial quadcopter drone\n  - Field soil test kits (pH/moisture)",
                            size: 18,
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
                    margins: { top: 100, bottom: 100, left: 120, right: 120 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "PROCESS", bold: true, size: 20, color: "1B3A2B" })],
                      }),
                      new Paragraph({
                        spacing: { before: 50, after: 30 },
                        children: [
                          new TextRun({
                            text: "• Requirements Gathering & Backlog\n• UI/UX Wireframing & Storyboarding\n• Agile Scrum Iterative Sprints:\n  - Interactive SVG map engine\n  - AI Species-Soil Matching engine\n  - Mobile QR attendance scanner\n  - Municipal adjudication queue\n  - Drone orthomosaic telemetry\n• Unit & Integration Testing (Vitest)\n• ISO/IEC 25010 & SUS Evaluation",
                            size: 18,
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
                    margins: { top: 100, bottom: 100, left: 120, right: 120 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "OUTPUT", bold: true, size: 20, color: "1B3A2B" })],
                      }),
                      new Paragraph({
                        spacing: { before: 50, after: 30 },
                        children: [
                          new TextRun({
                            text: "• ROOTS Portal Ecosystem:\n  - Responsive Web Admin Portal\n  - Android Volunteer Mobile App\n• Verified +85% Sapling Survival Rate Model\n• 100% Transparent Municipal Audit Queue\n• 70% Reduction in Field Man-Hours\n• Verifiable Carbon Offset Telemetry\n• Evaluated Software Quality Report",
                            size: 18,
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
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 80, after: 160 },
            children: [
              new TextRun({
                text: "Figure 1. Conceptual Framework of the Study (Input-Process-Output Model with Feedback Loop)",
                bold: true,
                size: 20,
                color: "1B3A2B",
              }),
            ],
          }),

          // =================== 7. METHODOLOGY ===================
          createSectionHeading("Methodology"),
          createSubSectionHeading("Research design"),
          createParagraph(
            "The study utilizes a descriptive-developmental research design governed by the Agile Scrum software engineering model. The descriptive aspect investigates the operational bottlenecks, paper-based logistics, and survival tracking deficiencies of current tree planting drives. The developmental aspect produces the functional ROOTS web and mobile portal through two-week iterative sprints covering planning, backlog prioritization, software design, programming, automated unit testing, and empirical evaluation.",
            { indent: true }
          ),

          createSubSectionHeading("Participants"),
          createParagraph(
            "A purposive sampling technique will be applied to select thirty-five (N = 35) participants representing key domain actors: five (n = 5) municipal foresters and city planning officers from CENRO Ormoc to evaluate operational feasibility and adjudication flows; ten (n = 10) IT faculty and software engineering practitioners to evaluate software architecture, security, and performance; and twenty (n = 20) community volunteers, WLC students, and NGO youth leaders to test site proposal submission, QR check-in, and canopy tracking.",
            { indent: true }
          ),

          createSubSectionHeading("Data collection"),
          createParagraph("Data will be gathered through the following steps:"),
          createNumberedItem("1.", "Permission:", "A formal permission letter will be submitted to the Office of the City Mayor and the CENRO Department Head requesting authorization to study current planting processes, conduct soil testing, and perform drone aerial survey sessions in Ormoc City."),
          createNumberedItem("2.", "Interviews and surveys:", "Structured interviews will be conducted with CENRO personnel regarding municipal zoning, permitting criteria, and common causes of sapling mortality. Baseline surveys will be administered to volunteer coordinators regarding paper logistics difficulties."),
          createNumberedItem("3.", "Observation and document review:", "The researchers will observe actual planting activities and review existing manual seedling dispatch forms, paper attendance sheets, and municipal reforestation records."),
          createNumberedItem("4.", "Follow-up and validation:", "Prototype walkthroughs and interactive usability sessions will be conducted with participants to confirm workflow logic and refine system wireframes."),
          createNumberedItem("5.", "Evaluation:", "Following system deployment and testbed trials, an ISO/IEC 25010 evaluation questionnaire using a 5-point Likert scale and the standardized 10-item System Usability Scale (SUS) will be administered to all participants."),

          createSubSectionHeading("AI-assisted tools"),
          createParagraph(
            "In compliance with CICTE academic policies, AI tools are disclosed across two functions: (1) Embedded System AI: The ROOTS portal integrates deterministic Multi-Criteria Decision Analysis (MCDA) algorithms to calculate soil compatibility scores (0–100) and OpenCV computer vision photogrammetry to estimate canopy growth density and carbon sequestration from drone imagery. The AI operates strictly as an advisory decision support tool with full Human-in-the-Loop oversight; final approval authority remains exclusively with human CENRO foresters. (2) Development Assistance: Google Antigravity / LLM agents (Claude by Anthropic and Gemini by Google) were utilized to assist in syntax verification, automated test scaffolding (Vitest), and grammatical refinement. The researchers independently reviewed all outputs, tested all algorithms, verified all source code, and checked every academic reference against original peer-reviewed journal sources.",
            { indent: true }
          ),

          createSubSectionHeading("Analysis plan"),
          createParagraph(
            "Qualitative data from interviews and field observations will be analyzed through thematic analysis to identify recurring operational hurdles. Quantitative evaluation data from the ISO/IEC 25010 instruments will be analyzed using descriptive statistics, specifically weighted mean and standard deviation, interpreted via a 5-point verbal scale (4.21–5.00: Very Acceptable / Excellent; 3.41–4.20: Acceptable / Good; 2.61–3.40: Moderately Acceptable / Fair; 1.81–2.60: Slightly Acceptable / Poor; 1.00–1.80: Not Acceptable). SUS survey responses will be scored on the standard 0–100 percentile scale (target benchmark > 75). Technical verification will report the pass rate of automated test cases (currently 32/32 tests passing across scoring logic, storage lifecycles, and component integration).",
            { indent: true }
          ),

          // =================== 8. ETHICAL AND AI CONSIDERATIONS ===================
          createSectionHeading("Ethical and AI Considerations"),
          createParagraph(
            "Data privacy: The study strictly complies with Republic Act No. 10173 (Data Privacy Act of 2012). Personal information collected during account registration and volunteer QR check-in (names, student ID numbers, contact information, and affiliation) will be used solely for platform authorization and service hour crediting. All stored data is protected using role-based access control, hashed passwords (bcrypt), and TLS-encrypted connections. Synthetic dummy data will be utilized during developmental testing. All personal test data will be permanently anonymized or securely purged upon study completion in accordance with National Privacy Commission regulations.",
            { indent: true }
          ),
          createParagraph(
            "Research ethics: The research follows the Philippine Health Research Ethics Board (PHREB) National Ethical Guidelines for Research Involving Human Participants. Ethics review and institutional clearance will be secured prior to field administration. All respondents will receive an Informed Consent Form (ICF) written in clear English and Cebuano, guaranteeing voluntary participation, confidentiality, and the unconditional right to withdraw without prejudice.",
            { indent: true }
          ),
          createParagraph(
            "AI considerations: In alignment with the methodology disclosure, the AI Ecological Intelligence Engine will be clearly labeled as an advisory decision-support mechanism. The AI will not autonomously issue or deny municipal planting permits, nor will it ingest sensitive personal volunteer records. Final adjudication authority is retained solely by authorized CENRO foresters.",
            { indent: true }
          ),

          // =================== 9. EXPECTED OUTPUTS AND CONTRIBUTION ===================
          createSectionHeading("Expected Outputs and Contribution"),
          createParagraph(
            "The primary concrete output is the fully functional ROOTS Web and Mobile Portal, accompanied by a comprehensive User Manual, System Architecture Documentation, and documented software requirements. For CENRO Ormoc, the platform provides a digitized, audit-compliant municipal proposal queue that eliminates paper-based backlog and provides verifiable historical records of urban canopy expansion.",
            { indent: true }
          ),
          createParagraph(
            "For Western Leyte College, student volunteers, and partner NGOs, the system eliminates chaotic sign-ups through mobile QR attendance tracking, ensuring fair volunteer allocation and reliable NSTP/CWTS service crediting. For the broader community, precision species-to-soil matching increases sapling survival from < 40% to an estimated +85%, while drone telemetry delivers verifiable carbon offset data to support municipal climate resilience reporting.",
            { indent: true }
          ),
          createParagraph(
            "Dissemination: Research findings will be defended at the WLC Capstone Defense, presented at the WLC College Research Colloquium, and formally turned over to CENRO Ormoc for local municipal adoption. A peer-reviewed manuscript will be submitted to regional or national computing conferences, such as the National Conference on IT Education (NCITE) or the Philippine Computing Science Congress (PCSC).",
            { indent: true }
          ),

          // =================== 10. REFERENCES ===================
          createSectionHeading("References"),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { left: 720, hanging: 720 },
            spacing: { line: 260, before: 60, after: 80 },
            children: [
              new TextRun({
                text: "Castañeda, N. R., Pineda-Pinto, M., Gulsrud, N. M., Cooper, C., O’Donnell, M., & Collier, M. (2024). Exploring the restorative capacity of urban green spaces and their biodiversity through an adapted One Health approach: A scoping review. ",
                size: 21,
              }),
              new TextRun({
                text: "Urban Forestry & Urban Greening",
                italics: true,
                size: 21,
              }),
              new TextRun({
                text: ", 99, Article 128489. https://doi.org/10.1016/j.ufug.2024.128489",
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { left: 720, hanging: 720 },
            spacing: { line: 260, before: 60, after: 80 },
            children: [
              new TextRun({
                text: "Estoque, R. C., Ooba, M., Seposo, X. T., Togawa, T., Hijioka, Y., Takahashi, K., & Nakamura, S. (2021). Heat health risk assessment in Philippine cities using remotely sensed data and socio-ecological indicators. ",
                size: 21,
              }),
              new TextRun({
                text: "Science of The Total Environment",
                italics: true,
                size: 21,
              }),
              new TextRun({
                text: ", 770, Article 145187. https://doi.org/10.1016/j.scitotenv.2021.145187",
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { left: 720, hanging: 720 },
            spacing: { line: 260, before: 60, after: 80 },
            children: [
              new TextRun({
                text: "Nyelele, C., Kroll, C. N., & Nowak, D. J. (2022). A comparison of tree planting prioritization frameworks: i-Tree Landscape versus spatial decision support tool. ",
                size: 21,
              }),
              new TextRun({
                text: "Urban Forestry & Urban Greening",
                italics: true,
                size: 21,
              }),
              new TextRun({
                text: ", 76, Article 127703. https://doi.org/10.1016/j.ufug.2022.127703",
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { left: 720, hanging: 720 },
            spacing: { line: 260, before: 60, after: 80 },
            children: [
              new TextRun({
                text: "Van Oijstaeijen, W., Backx, J., Van Passel, S., & Cools, J. (2023). The Nature Smart Cities business model: A rapid decision-support and scenario analysis tool to reveal the multi-benefits of green infrastructure investments. ",
                size: 21,
              }),
              new TextRun({
                text: "Urban Forestry & Urban Greening",
                italics: true,
                size: 21,
              }),
              new TextRun({
                text: ", 82, Article 127923. https://doi.org/10.1016/j.ufug.2023.127923",
                size: 21,
              }),
            ],
          }),

          // =================== 11. PREFERRED CAPSTONE ADVISER ===================
          createSectionHeading("Preferred Capstone Adviser"),
          new Paragraph({
            spacing: { before: 40, after: 60 },
            children: [
              new TextRun({
                text: "Table 2. Suggested Capstone Advisers",
                bold: true,
                size: 20,
                color: "111111",
              }),
            ],
          }),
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "No.", bold: true, size: 20, color: "FFFFFF" })],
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.LEFT,
                        children: [new TextRun({ text: "Suggested Adviser", bold: true, size: 20, color: "FFFFFF" })],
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.LEFT,
                        children: [
                          new TextRun({
                            text: "Reason / Area of Expertise Alignment",
                            bold: true,
                            size: 20,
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "1.", size: 20 })],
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Engr. / Prof. [CICTE Faculty Member]", bold: true, size: 20 }),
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "Extensive expertise in Geospatial Information Systems (GIS), Web Application Engineering, and Mobile/Cloud Integration.",
                            size: 19,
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "2.", size: 20 })],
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Prof. / Dr. [CICTE Faculty Member]", bold: true, size: 20 }),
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
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: "Specialization in Artificial Intelligence, Computer Vision/Drone Image Processing, and Decision Support Systems (DSS).",
                            size: 19,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // =================== 12. STUDENT DECLARATION ===================
          createSectionHeading("STUDENT DECLARATION"),
          createParagraph(
            "I hereby affirm that this Research Concept Paper is my/our original work, prepared in compliance with the College, Ethical, and AI disclosure policies. All sources used are properly acknowledged, and any AI-assisted tools used in the development of this paper are transparently disclosed in the methodology and ethics sections."
          ),

          new Paragraph({ spacing: { before: 200, after: 80 }, children: [] }),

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
                          new TextRun({ text: "_________________________________________", bold: true, size: 20 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 30, after: 15 },
                        children: [
                          new TextRun({ text: "PILAPIL, VON PIERRE P.", bold: true, size: 22, color: "111111" }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Student Signature over Printed Name\nDate: November 10, 2026", size: 18, color: "555555" }),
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
                          new TextRun({ text: "_________________________________________", bold: true, size: 20 }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { before: 30, after: 15 },
                        children: [
                          new TextRun({ text: "MATUGUINA, CYLES TODD", bold: true, size: 22, color: "111111" }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Student Signature over Printed Name\nDate: November 10, 2026", size: 18, color: "555555" }),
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
                text: "— End of Research Concept Paper —",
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
  const outputPath = path.resolve(
    "C:/Users/pilap/OneDrive/Desktop/ROOTS/WLC_CICTE_Research_Concept_Paper_Template_ROOTS.docx"
  );
  fs.writeFileSync(outputPath, buffer);
  console.log("Document successfully written to:", outputPath);
}

generateTemplateDocx().catch((err) => {
  console.error("Error generating template docx:", err);
  process.exit(1);
});

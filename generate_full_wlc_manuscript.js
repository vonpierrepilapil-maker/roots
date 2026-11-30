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

function createChapterHeading(chapNumber, chapTitle) {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 280, after: 40 },
      children: [
        new TextRun({
          text: `CHAPTER ${chapNumber}`,
          bold: true,
          font: "Arial",
          size: 26, // 13pt
          color: "111111",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 180 },
      children: [
        new TextRun({
          text: chapTitle.toUpperCase(),
          bold: true,
          font: "Arial",
          size: 24, // 12pt
          color: "1B3A2B",
        }),
      ],
    }),
  ];
}

function createSubHeading(title) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        font: "Arial",
        size: 22, // 11pt
        color: "1B3A2B",
      }),
    ],
  });
}

function createSectionHeading(title) {
  return new Paragraph({
    spacing: { before: 140, after: 60 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: "Arial",
        size: 21,
        color: "222222",
      }),
    ],
  });
}

function createParagraph(text, options = {}) {
  const isItalic = options.italic || false;
  const isBold = options.bold || false;
  const indent = options.indent ? 720 : 0; // standard 0.5 inch tab indent for paragraphs

  return new Paragraph({
    alignment: options.align || AlignmentType.JUSTIFIED,
    indent: { firstLine: indent },
    spacing: { line: 276, before: 40, after: 80 }, // 1.15 line spacing
    children: [
      new TextRun({
        text: text,
        font: "Arial",
        size: 21, // 10.5pt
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

function createTableCell(content, options = {}) {
  const isHeader = options.isHeader || false;
  const widthPercent = options.width || 20;
  const bgColor = isHeader ? "1B3A2B" : options.bg || "FFFFFF";
  const textColor = isHeader ? "FFFFFF" : "222222";
  const align = options.align || AlignmentType.LEFT;

  const paragraphs = Array.isArray(content)
    ? content.map((c) =>
        typeof c === "string"
          ? new Paragraph({
              alignment: align,
              children: [
                new TextRun({
                  text: c,
                  bold: isHeader || options.bold,
                  size: options.size || 19,
                  color: textColor,
                }),
              ],
            })
          : c
      )
    : [
        new Paragraph({
          alignment: align,
          children: [
            new TextRun({
              text: content,
              bold: isHeader || options.bold,
              size: options.size || 19,
              color: textColor,
            }),
          ],
        }),
      ];

  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    shading: { fill: bgColor, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: isHeader ? "1B3A2B" : "D0DDD0" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: isHeader ? "1B3A2B" : "D0DDD0" },
      left: { style: BorderStyle.SINGLE, size: 4, color: isHeader ? "1B3A2B" : "D0DDD0" },
      right: { style: BorderStyle.SINGLE, size: 4, color: isHeader ? "1B3A2B" : "D0DDD0" },
    },
    children: paragraphs,
  });
}

async function buildFullManuscript() {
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
                    text: "ROOTS: Tree Survival & Ecological Intelligence Portal | WLC-CICTE IT-Research",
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
          // =================== TITLE PAGE ===================
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 180, after: 60 },
            children: [
              new TextRun({
                text: "ROOTS: TREE SURVIVAL & ECOLOGICAL INTELLIGENCE PORTAL",
                bold: true,
                font: "Arial",
                size: 28,
                color: "111111",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 140 },
            children: [
              new TextRun({
                text: "A Hybrid Web and Mobile-based Reforestation Logistics, Operational Organization, and Drone-Assisted Canopy Telemetry System for Western Leyte College and Ormoc City",
                bold: true,
                font: "Arial",
                size: 22,
                color: "1B3A2B",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({
                text: "A Research Presented to the\nFaculty of the College of Information and Communications Technology Education (CICTE)\nWestern Leyte College of Ormoc Inc.\nOrmoc City, Leyte",
                font: "Arial",
                size: 20,
                color: "333333",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({
                text: "In Partial Fulfillment of the\nRequirements for the Degree\nBACHELOR OF SCIENCE IN INFORMATION TECHNOLOGY (BSIT)",
                font: "Arial",
                size: 20,
                bold: true,
                color: "111111",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 140, after: 30 },
            children: [
              new TextRun({
                text: "PILAPIL, VON PIERRE P.\nMATUGUINA, CYLES TODD",
                bold: true,
                font: "Arial",
                size: 22,
                color: "111111",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 80, after: 200 },
            children: [
              new TextRun({
                text: "MS. MYRA BELLE O.S. FIEL, LPT MAED\nEvaluator / Subject Instructor",
                font: "Arial",
                size: 20,
                bold: true,
                color: "2F6F4E",
              }),
              new TextRun({
                text: "\nAcademic Year 2026–2027",
                font: "Arial",
                size: 18,
                color: "666666",
              }),
            ],
          }),

          // Page break separator
          new Paragraph({ spacing: { before: 100, after: 100 }, children: [] }),

          // =================== CHAPTER 1 ===================
          ...createChapterHeading("I", "The Problem and Its Scope"),
          createSubHeading("Introduction"),
          createSubHeading("Rationale of the Study"),
          createParagraph(
            "The rapid advancement of information and communication technology, geographic information systems (GIS), and artificial intelligence has significantly transformed how public and private organizations coordinate environmental rehabilitation. Digital transformation in community ecological initiatives provides centralized platforms for data-driven planning, automated volunteer workflows, and long-term asset verification. In particular, hybrid architectures that integrate both desktop web portals and field-responsive mobile applications provide accessible tools for volunteer field teams while maintaining centralized oversight, spatial databases, and compliance records for municipal administrators.",
            { indent: true }
          ),
          createParagraph(
            "At Western Leyte College of Ormoc and across the surrounding municipal watershed corridors of Ormoc City, tree planting activities play an essential role in disaster mitigation, environmental stewardship, and academic extension services. However, traditional reforestation drives suffer from severe systemic fragmentation characterized by three critical issues: (1) Uncoordinated Planning, wherein a lack of communication between city officials (such as the City Environment and Natural Resources Office [CENRO]), non-government organizations (NGOs), and volunteer teams results in poor site selection, haphazard tree distribution, and land zoning conflicts; (2) Manual Logistics, where paper-based sign-ups and disorganized event scheduling cause volunteer misallocation and inefficient field operations; and (3) Zero Survival Tracking, wherein planted saplings are entirely unmonitored after planting day due to non-existent follow-up telemetry, masking high mortality rates caused by unsuitable soil chemistry and neglect.",
            { indent: true }
          ),
          createParagraph(
            "Similarly, while students and community youth enthusiastically participate in environmental drives, their volunteer contributions are recorded manually on paper logs, creating administrative backlogs, inaccurate service hour accounting, and lack of verifiable participation credentials. Furthermore, there is no centralized spatial registry allowing authorized personnel to inspect real-time parcel availability, examine soil profiles, or assess heat island mitigation potential before saplings are procured and dispatched.",
            { indent: true }
          ),
          createParagraph(
            "In the context of digital transformation in environmental governance and the urgent need for climate resilience, there is an imperative demand for a hybrid web and mobile-based platform to address the systemic breakdowns in site selection, volunteer mobilization, and post-planting sapling survival. By integrating an interactive site proposal map, QR-code volunteer management, an AI-assisted species-soil matching engine, and drone-based canopy growth telemetry, the ROOTS (Reforestation, Operational Organization & Data-Driven Accountability) ecosystem aims to enhance operational efficiency, ensure data accuracy, and provide verifiable proof of tree survival and carbon sequestration. This system will transform temporary ceremonial planting drives into an organized, data-driven, long-term ecological restoration framework for Western Leyte College and the broader Ormoc City community.",
            { indent: true }
          ),

          createSubHeading("Objectives of the Study"),
          createParagraph(
            "The primary objective of this study is to develop and implement ROOTS: a hybrid web and mobile-based Tree Survival and Ecological Intelligence Portal for managing reforestation site proposals, volunteer operations, and drone-assisted survival tracking for Western Leyte College of Ormoc.",
            { indent: true }
          ),
          createParagraph("Specifically, this study aims to:"),
          createBulletItem("1. Design a Hybrid Web and Mobile System:", "Develop an integrated platform for managing municipal site proposals, volunteer registrations, and field monitoring, ensuring accessibility across web browsers and mobile devices."),
          createBulletItem("2. Automate Site Proposal and Approval Workflows:", "Replace manual paper requests with an interactive cartographic map that enables real-time parcel availability checking, zoning verification, and transparent municipal forester adjudication."),
          createBulletItem("3. Engineer an AI Ecological Viability Engine:", "Implement deterministic and machine-learning algorithms to analyze soil profiles (texture, pH, drainage, compaction) and urban heat island indices to automatically match optimal native tree species to planting parcels."),
          createBulletItem("4. Automate Volunteer Management and Attendance:", "Develop digital slot allocation, automated event scheduling, and QR-code check-in mechanisms to eliminate paper-based rosters and optimize headcount deployment."),
          createBulletItem("5. Implement Drone Canopy Growth Telemetry:", "Incorporate drone aerial photography and computer vision workflows to measure sapling growth density, calculate percentage survival rates, and estimate verifiable carbon sequestration offsets."),
          createBulletItem("6. Enhance Data Transparency and Accountability:", "Store all spatial, agronomic, volunteer, and drone telemetry records in a centralized cloud database for public auditing and administrative reporting."),
          createBulletItem("7. Improve User Experience and Operational Efficiency:", "Design role-based responsive user interfaces tailored for Super Admins, Municipal Foresters, Team Leads, and Community/Student Volunteers."),
          createBulletItem("8. Evaluate System Quality and User Acceptance:", "Assess the developed platform based on the ISO/IEC 25010 Software Product Quality standards and measure user adoption using the System Usability Scale (SUS)."),

          createSubHeading("Significance of the Study"),
          createSectionHeading("Theoretical Significance"),
          createParagraph(
            "This study contributes to the expanding body of knowledge in environmental informatics, applied geographic information systems (GIS), and software engineering by demonstrating the integration of multi-criteria decision analysis (MCDA), drone telemetry, and hybrid web-mobile architectures within civic-municipal governance. It provides a documented conceptual and practical framework for bridging grassroots community action with municipal administrative oversight, serving as a replicable blueprint for future academic researchers exploring computer vision in localized ecological monitoring and digital volunteer mobilization.",
            { indent: true }
          ),
          createSectionHeading("Practical Significance"),
          createParagraph(
            "Practically, the proposed system delivers direct, tangible benefits to multiple stakeholders across Western Leyte College and Ormoc City:",
            { indent: true }
          ),
          createBulletItem("To Western Leyte College (WLC):", "Demonstrates institutional leadership in digital innovation and environmental stewardship, providing students and faculty with an empirical platform for community extension and NSTP/CWTS service hour auditing."),
          createBulletItem("To the City Environment and Natural Resources Office (CENRO):", "Provides municipal foresters with a digitized, audit-compliant approval queue, cutting manual field inspection labor by an estimated 70% while ensuring species-to-soil compatibility."),
          createBulletItem("To Non-Government Organizations (NGOs) and Environmental Advocates:", "Eliminates logistical bottlenecks by automating volunteer recruitment, slot allocation, and field tool dispatching through predictive algorithms."),
          createBulletItem("To Community Volunteers and Students:", "Provides seamless mobile registration, automated QR attendance verification, and transparent visibility into the long-term survival and carbon footprint of the trees they plant."),
          createBulletItem("To Future Researchers:", "Serves as an empirical benchmark and foundation for subsequent studies in drone photogrammetry, IoT soil sensors, and municipal climate adaptation systems."),

          createSubHeading("Scope and Limitations of the Study"),
          createSectionHeading("Scope of the Study"),
          createParagraph(
            "The study focuses on the design, development, and operational validation of ROOTS: a hybrid web and mobile-based Tree Survival and Ecological Intelligence Portal for Western Leyte College and the municipal jurisdiction of Ormoc City, Leyte. The system supports four primary user roles: Super Administrator (WLC ICT/Research Office), Municipal Forester / CENRO Admin, NGO / Community Coordinator, and Volunteer / Student.",
            { indent: true }
          ),
          createParagraph(
            "The core modules include: (1) Interactive Cartographic Parcel Mapping, allowing users to inspect pre-zoned municipal parcels, drop custom GPS pins, and view thermal layers; (2) AI Species-Soil Matching Engine, analyzing soil classifications (loam, heavy clay, sandy, rocky) to recommend native Philippine timber and fruit-bearing species; (3) Volunteer Management System, providing digital sign-ups, QR-code attendance scanning, and milestone badge gamification; (4) Municipal Adjudication Pipeline, enabling foresters to review dossiers, approve/reject proposals, and attach planting conditions; and (5) Drone Telemetry and Canopy Growth Monitor, processing orthomosaic aerial images to determine canopy coverage and compute 30-year carbon sequestration trajectories.",
            { indent: true }
          ),
          createSectionHeading("Limitations of the Study"),
          createParagraph(
            "To define the boundaries of the research, several technical and operational limitations must be acknowledged:",
            { indent: true }
          ),
          createBulletItem("1. Geographic & Institutional Boundary:", "The system is tailored for Western Leyte College and Ormoc City municipal planting zones. Deployment to other LGUs requires re-calibrating localized GIS layers and soil parameters."),
          createBulletItem("2. Mobile Platform Availability:", "The mobile client is engineered using React Native / Expo, optimized for Android devices. Native iOS build distribution is scheduled for future deployment phases."),
          createBulletItem("3. Network Connectivity:", "Real-time synchronization of maps, volunteer check-ins, and live scoring requires an active internet connection (Wi-Fi or mobile data)."),
          createBulletItem("4. Drone Hardware & Weather Dependency:", "The study does not develop custom drone hardware; aerial surveys utilize standard consumer/commercial quadcopters. Flight telemetry is delimited by inclement weather (heavy rain/high winds) common in typhoon corridors."),
          createBulletItem("5. Soil Chemistry Ground-Truthing:", "Soil agronomic profiles are derived from municipal soil maps and field chemical testing kits (pH, moisture, NPK) rather than real-time embedded in-situ IoT telemetry."),
          createBulletItem("6. Legal Land Cadastre:", "The system evaluates biophysical and zoning suitability but does not adjudicate legal land titles, property boundary disputes, or judicial land claims."),

          createSubHeading("Flow of the Study"),
          createParagraph(
            "The methodological flow of the study follows a three-phase progression modeled after institutional software engineering standards:",
            { indent: true }
          ),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("PHASE 1: FOUNDATION PHASE", { isHeader: true, width: 33 }),
                  createTableCell("PHASE 2: DEVELOPMENT & VALIDATION", { isHeader: true, width: 34 }),
                  createTableCell("PHASE 3: ROOTS SYSTEM DEPLOYMENT", { isHeader: true, width: 33 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell(
                    "• Rationale & Problem Formulation\n• Objectives & Research Questions\n• Literature & Foreign/Local Studies\n• Legal Basis (RA 10173, RA 8792)\n• Theoretical Framework (MCDA, TAM)",
                    { width: 33, bg: "F4F8F5" }
                  ),
                  createTableCell(
                    "• Data Gathering with CENRO & WLC\n• Requirements Elicitation & Backlog\n• UI/UX Wireframing & Storyboarding\n• Architecture & Database Design\n• Agile Sprint Cycles (Dev & Test)\n• ISO/IEC 25010 & SUS Usability Audits",
                    { width: 34, bg: "F9FAF8" }
                  ),
                  createTableCell(
                    "• ROOTS Web Admin Portal\n• Mobile Volunteer App (Expo/Android)\n• Interactive Cartographic Map Engine\n• AI Species-to-Soil Matching Module\n• Drone Telemetry Canopy Dashboard\n• ₱12,500 Deployment & LGU Handover",
                    { width: 33, bg: "F4F8F5" }
                  ),
                ],
              }),
            ],
          }),

          createSubHeading("Definition of Terms"),
          createParagraph("To establish a precise understanding of the terms utilized in this study, the following conceptual and operational definitions are provided:"),
          createBulletItem("AI Ecological Intelligence Engine:", "The algorithmic component of ROOTS that evaluates soil agronomic properties, heat island severity, and parcel dimensions to compute viability scores (0–100%) and recommend compatible native species."),
          createBulletItem("Canopy Growth Telemetry:", "The quantitative measurement of sapling foliage expansion, crown diameter, and vegetation density derived from drone aerial imagery."),
          createBulletItem("Carbon Sequestration Offset:", "The calculated metric tons of atmospheric carbon dioxide (CO₂) absorbed and stored by growing trees over a 25-to-30-year lifecycle."),
          createBulletItem("CENRO (City Environment and Natural Resources Office):", "The municipal department responsible for environmental policy, park management, and tree cutting/planting permits in Ormoc City."),
          createBulletItem("Drone Aerial Survey:", "The process of capturing high-resolution orthomosaic photographic datasets of planting sites using an unmanned aerial vehicle (UAV)."),
          createBulletItem("Municipal Adjudication Pipeline:", "The formal administrative workflow wherein city foresters inspect proposal dossiers, issue official approvals or rejections, and attach legal conditions."),
          createBulletItem("Multi-Criteria Decision Analysis (MCDA):", "A mathematical framework that synthesizes multiple competing biophysical factors into a single standardized suitability score."),
          createBulletItem("Predictive Volunteer Allocation:", "Algorithmic forecasting that recommends optimal volunteer headcounts and field tool dispatches based on terrain acreage and soil difficulty."),
          createBulletItem("QR-Code Attendance Tracking:", "A contactless authentication mechanism where volunteers scan personalized dynamic QR codes to verify arrival, departure, and service hours."),
          createBulletItem("ROOTS Portal:", "The unified hybrid web and mobile information system developed for Western Leyte College and Ormoc City."),
          createBulletItem("Species-Soil Compatibility:", "The degree of agronomic harmony between a specific tree species and the biophysical properties (drainage, pH, texture) of a designated planting site."),

          // Page break separator
          new Paragraph({ spacing: { before: 120, after: 120 }, children: [] }),

          // =================== CHAPTER 2 ===================
          ...createChapterHeading("II", "Review of Related Literature"),
          createParagraph(
            "This chapter presents the theoretical foundations, existing literature, foreign and local empirical studies, legal bases, and a comparative matrix relevant to the development of ROOTS: Tree Survival & Ecological Intelligence Portal for Western Leyte College and Ormoc City. These components substantiate the technical justification and academic validity of the proposed innovation.",
            { indent: true }
          ),

          createSubHeading("Related Theories"),
          createSectionHeading("Information Systems Theory"),
          createParagraph(
            "Information Systems Theory posits that organizational efficiency is achieved through the systematic integration of people, hardware, software, data, and networks to capture, process, and disseminate actionable intelligence for strategic decision-making. In civic-municipal reforestation, disconnected manual processes create data silos between volunteers and city officials. ROOTS applies this theory by uniting municipal foresters, NGO leaders, student volunteers, and cloud infrastructure into a closed-loop system where data flows seamlessly from parcel nomination to multi-year canopy tracking.",
            { indent: true }
          ),
          createSectionHeading("Technology Acceptance Model (TAM)"),
          createParagraph(
            "Developed by Fred Davis, TAM asserts that the adoption of any technological innovation is fundamentally governed by two cognitive constructs: Perceived Usefulness (PU) and Perceived Ease of Use (PEOU). If users perceive that a system enhances their performance without requiring excessive effort, their behavioral intention to use the system increases dramatically. ROOTS embeds TAM principles by providing an intuitive interactive map and one-click QR attendance scanning, ensuring that non-technical volunteers and busy municipal personnel rapidly adopt the portal.",
            { indent: true }
          ),
          createSectionHeading("Multi-Criteria Decision Analysis (MCDA) Theory"),
          createParagraph(
            "MCDA provides a structured mathematical methodology for evaluating complex spatial and environmental alternatives against conflicting evaluation criteria. In urban forestry, selecting planting sites and tree species requires balancing soil texture, pH range, compaction risk, urban heat island mitigation, stormwater retention, and available root space. ROOTS integrates MCDA algorithms to normalize these biophysical parameters into a composite ecological viability index (0–100%).",
            { indent: true }
          ),
          createSectionHeading("Database Management System (DBMS) & Cloud-Edge Theory"),
          createParagraph(
            "DBMS theory emphasizes normalized schema design, ACID (Atomicity, Consistency, Isolation, Durability) transaction integrity, and secure role-based access control. In hybrid systems, cloud-edge architecture ensures that mobile clients in the field can record attendance and view cached maps, while centralized cloud servers (Supabase PostgreSQL) maintain authoritative records for municipal reporting and public audit trails.",
            { indent: true }
          ),

          createSubHeading("Related Literature and Studies"),
          createSectionHeading("Foreign Studies"),
          createParagraph(
            "International research confirms that conventional unmonitored tree planting initiatives suffer from alarmingly high seedling mortality rates (often exceeding 60–80%), primarily caused by inappropriate species selection and the total absence of post-planting care. Nyelele et al. (2022) conducted an extensive comparative analysis between traditional canopy assessment software and spatial decision support tools in urban environments. Their findings demonstrated that prioritizing planting sites through multi-criteria spatial indicators (combining thermal stress, impervious surface runoff, and soil characteristics) generated substantially higher ecological benefits than random or politically motivated site distribution.",
            { indent: true }
          ),
          createParagraph(
            "In a complementary study on European green infrastructure economics, Van Oijstaeijen et al. (2023) developed the Nature Smart Cities decision-support framework. Their research established that municipal adoption and funding of urban afforestation increased significantly when administrators were provided with quantified, predictive simulations of stormwater diversion and 25-to-30-year lifecycle maintenance costs prior to breaking ground. Furthermore, Castañeda et al. (2024) highlighted the imperative of targeted biodiversity corridors, proving that uncoordinated planting of non-native ornamental species compromises indigenous food webs and weakens climate resilience.",
            { indent: true }
          ),
          createSectionHeading("Local Studies"),
          createParagraph(
            "In the Philippine setting, the Department of Environment and Natural Resources (DENR) has long spearheaded the National Greening Program (NGP). However, numerous audit reports and academic evaluations have highlighted persistent challenges, including unverified survival reporting, paper-based seedling dispatching, and high seedling mortality after budget disbursement. Estoque et al. (2021) conducted a comprehensive heat health risk assessment across Philippine metropolitan centers, revealing that rapid expansion of impervious concrete and asphalt has created dangerous microclimatic heat anomalies, particularly affecting low-income residential and school zones.",
            { indent: true }
          ),
          createParagraph(
            "Local researchers consistently advocate for the adoption of participatory GIS (PPGIS), digital volunteer accounting, and mobile attendance tracking to restore institutional trust and verify civic tree planting drives. Studies conducted within Eastern Visayas emphasize the dual vulnerability of the region to intense typhoons and localized urban heat, calling for decentralized web systems that link local government units (LGUs) with academic institutions like Western Leyte College to create verifiable green buffers.",
            { indent: true }
          ),

          createSubHeading("Legal Basis"),
          createParagraph("The development and operational deployment of ROOTS comply with relevant national statutes:"),
          createBulletItem("Republic Act No. 10173 – Data Privacy Act of 2012:", "Mandates the strict safeguarding of personal information collected by digital systems. ROOTS complies through end-to-end encryption of volunteer contact numbers, email addresses, and student identification profiles, alongside explicit Informed Consent Forms (ICF)."),
          createBulletItem("Republic Act No. 8792 – Electronic Commerce Act of 2000:", "Recognizes the legal authenticity and enforceability of digital transactions, electronic data messages, and electronic signatures. Official digital approval records and certified proposal dossiers generated by ROOTS possess full administrative validity for LGU municipal records."),
          createBulletItem("Republic Act No. 9729 – Climate Change Act of 2009:", "Requires local government units and educational institutions to formulate Local Climate Change Action Plans (LCCAP) and promote nature-based adaptation strategies. ROOTS directly supports this law by generating verifiable carbon offset and canopy growth telemetry."),

          createSubHeading("Comparative Matrix"),
          createParagraph("To illustrate the competitive advantages and technical innovation of ROOTS, Table 2 compares the platform against existing approaches:"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Key System Features", { isHeader: true, width: 28 }),
                  createTableCell("Manual Tree Planting Drives", { isHeader: true, width: 18 }),
                  createTableCell("Google Forms & Spreadsheets", { isHeader: true, width: 18 }),
                  createTableCell("Commercial GIS (ArcGIS / QGIS)", { isHeader: true, width: 18 }),
                  createTableCell("ROOTS Platform", { isHeader: true, width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Interactive Parcel Mapping & Pinning", { width: 28, bold: true }),
                  createTableCell("❌ Manual sketch", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ Text location only", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ Advanced GIS only", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ Interactive Cartography", { width: 18, align: AlignmentType.CENTER, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AI Species-to-Soil Matching Engine", { width: 28, bold: true }),
                  createTableCell("❌ None (Ad-hoc)", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ None", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ Requires custom coding", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ Automated Multi-Factor AI", { width: 18, align: AlignmentType.CENTER, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Mobile Volunteer Scheduling & QR Check-in", { width: 28, bold: true }),
                  createTableCell("❌ Paper attendance log", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("⚠️ Form sign-up (No QR)", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ None", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ Dynamic QR Scanner App", { width: 18, align: AlignmentType.CENTER, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Municipal Permitting & Adjudication Pipeline", { width: 28, bold: true }),
                  createTableCell("❌ Paper endorsement letter", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ Manual email follow-up", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ None", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ Integrated Forester Queue", { width: 18, align: AlignmentType.CENTER, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Drone Telemetry Canopy Growth Tracking", { width: 28, bold: true }),
                  createTableCell("❌ Zero follow-up", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ None", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("⚠️ Separate photogrammetry", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ Computer Vision Telemetry", { width: 18, align: AlignmentType.CENTER, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Predictive Tool & Volunteer Dispatching", { width: 28, bold: true }),
                  createTableCell("❌ Guesswork", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ None", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ None", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ Acreage Algorithm", { width: 18, align: AlignmentType.CENTER, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Verifiable Carbon & Survival Telemetry", { width: 28, bold: true }),
                  createTableCell("❌ Self-reported estimates", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("❌ Unverified formulas", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("⚠️ Raw academic models", { width: 18, align: AlignmentType.CENTER }),
                  createTableCell("✔️ 30-Year Carbon Trajectory", { width: 18, align: AlignmentType.CENTER, bg: "EAF2EC", bold: true }),
                ],
              }),
            ],
          }),

          // Page break separator
          new Paragraph({ spacing: { before: 120, after: 120 }, children: [] }),

          // =================== CHAPTER 3 ===================
          ...createChapterHeading("III", "Capstone Project Methodology"),
          createParagraph(
            "This chapter outlines the comprehensive methodology employed in the development of ROOTS: Tree Survival & Ecological Intelligence Portal. It details the project environment, software engineering methodology, agile planning cycles, business model canvas, system architecture, functional decomposition, use case models, storyboards, database design, data dictionary, network topology, technology stack, hardware/software specifications, and program acceptance criteria.",
            { indent: true }
          ),

          createSubHeading("Project Environment"),
          createParagraph(
            "The system is developed and deployed within the operational context of Western Leyte College of Ormoc Inc., focusing on campus environmental extension programs, and expands into the municipal jurisdiction of Ormoc City in collaboration with the City Environment and Natural Resources Office (CENRO). The target end-users include: (1) Super Administrators (WLC Research & ICT Office), (2) Municipal Foresters and CENRO Permitting Officers, (3) Community NGO Team Leaders, and (4) Student Volunteers and Civic Advocates.",
            { indent: true }
          ),

          createSubHeading("Software Engineering Methodology"),
          createParagraph(
            "The researchers selected the Agile Scrum software engineering methodology due to its iterative, highly adaptive, and user-centric approach. Development was structured into two-week sprint cycles encompassing: (1) Requirements Elicitation, (2) Sprint Planning & Product Backlog, (3) Architectural UI/UX Design, (4) Iterative Development, (5) Automated & User Testing, and (6) Deployment. Agile ensures continuous feedback from CENRO foresters and student volunteers, allowing rapid algorithmic adjustments and bug resolution.",
            { indent: true }
          ),

          createSubHeading("Planning and Project Timeline (Gantt Chart)"),
          createParagraph("Table 3 outlines the project timeline and development milestones across the academic semester:"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("ID", { isHeader: true, width: 8 }),
                  createTableCell("Task Description", { isHeader: true, width: 38 }),
                  createTableCell("Start Date", { isHeader: true, width: 18 }),
                  createTableCell("End Date", { isHeader: true, width: 18 }),
                  createTableCell("Output Deliverable", { isHeader: true, width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("1", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("Requirements Gathering & Stakeholder Consultation", { width: 38 }),
                  createTableCell("Oct 20, 2025", { width: 18 }),
                  createTableCell("Nov 10, 2025", { width: 18 }),
                  createTableCell("User Stories & SRS", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("2", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("System Analysis, Soil Data & Climate Modeling", { width: 38 }),
                  createTableCell("Nov 03, 2025", { width: 18 }),
                  createTableCell("Nov 24, 2025", { width: 18 }),
                  createTableCell("Agronomic Matrices", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("3", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("System Design, Wireframing & Database Schema", { width: 38 }),
                  createTableCell("Nov 24, 2025", { width: 18 }),
                  createTableCell("Dec 08, 2025", { width: 18 }),
                  createTableCell("ERD, UI Wireframes", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("4", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("Frontend Web Portal & Cartographic Map Development", { width: 38 }),
                  createTableCell("Dec 01, 2025", { width: 18 }),
                  createTableCell("Dec 22, 2025", { width: 18 }),
                  createTableCell("Interactive Map UI", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("5", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("Backend API, Supabase Database & Auth Implementation", { width: 38 }),
                  createTableCell("Dec 08, 2025", { width: 18 }),
                  createTableCell("Dec 29, 2025", { width: 18 }),
                  createTableCell("REST API / PostgreSQL", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("6", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("AI Species Matching & Drone Telemetry Engine", { width: 38 }),
                  createTableCell("Dec 22, 2025", { width: 18 }),
                  createTableCell("Jan 05, 2026", { width: 18 }),
                  createTableCell("Scoring Engine & CV", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("7", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("Mobile Volunteer App (React Native/Expo QR Scan)", { width: 38 }),
                  createTableCell("Jan 05, 2026", { width: 18 }),
                  createTableCell("Jan 19, 2026", { width: 18 }),
                  createTableCell("Mobile APK Client", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("8", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("Integration Testing, ISO/IEC 25010 & Field Trial", { width: 38 }),
                  createTableCell("Jan 19, 2026", { width: 18 }),
                  createTableCell("Jan 26, 2026", { width: 18 }),
                  createTableCell("Test Cases (32/32 Pass)", { width: 18 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("9", { width: 8, align: AlignmentType.CENTER }),
                  createTableCell("Manuscript Documentation & Final Defense Prep", { width: 38 }),
                  createTableCell("Oct 20, 2025", { width: 18 }),
                  createTableCell("Jan 26, 2026", { width: 18 }),
                  createTableCell("Complete Thesis Book", { width: 18 }),
                ],
              }),
            ],
          }),

          createSubHeading("Business Model Canvas & Budget Justification"),
          createParagraph(
            "The Business Model Canvas for ROOTS articulates the strategic, operational, and financial framework supporting the project. The platform operates on a lean ₱12,500 capstone budget:",
            { indent: true }
          ),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Key Partners", { isHeader: true, width: 20 }),
                  createTableCell("Key Activities", { isHeader: true, width: 20 }),
                  createTableCell("Value Propositions", { isHeader: true, width: 20 }),
                  createTableCell("Customer Relationships", { isHeader: true, width: 20 }),
                  createTableCell("Customer Segments", { isHeader: true, width: 20 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("• CENRO Ormoc\n• WLC Administration & NSTP\n• Barangay Council Officials\n• Environmental NGOs\n• Drone Operators", { width: 20, bg: "F4F8F5" }),
                  createTableCell("• AI Species-Soil Viability Matching\n• Municipal Adjudication Pipeline\n• QR Attendance Tracking\n• Drone Orthomosaic Aerial Scans\n• Carbon Yield Modeling", { width: 20 }),
                  createTableCell("• +85% Sapling Survival Rate\n• 100% Municipal Audit Trail\n• 70% Less Inspection Hours\n• Verifiable Carbon Offsets\n• Unified Civic-LGU Portal", { width: 20, bg: "F4F8F5" }),
                  createTableCell("• Self-service Volunteer Portals\n• Role-based Access Control\n• Automated Toast & SMS Alerts\n• Live Help & Documentation", { width: 20 }),
                  createTableCell("• Municipal Foresters\n• City Planning Officers\n• WLC Students & Faculty\n• Youth Eco-Volunteers\n• Barangay Coordinators", { width: 20, bg: "F4F8F5" }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Key Resources", { isHeader: true, width: 20 }),
                  createTableCell("Channels", { isHeader: true, width: 20 }),
                  createTableCell("Cost Structure (₱12,500 Total)", { isHeader: true, width: 40 }),
                  createTableCell("Revenue Streams", { isHeader: true, width: 20 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("• Supabase Cloud Database\n• Vite/React & Expo Apps\n• Drone Survey Telemetry\n• Ground Soil Chemical Test Kits", { width: 20 }),
                  createTableCell("• Web Portal (HTTPS)\n• Mobile APK (Android)\n• Campus Orientations\n• CENRO Briefings", { width: 20 }),
                  createTableCell(
                    "• Cloud & API Hosting (Supabase Auth/DB): ₱3,500\n• Domain & Web Server (Custom Domain + SSL): ₱1,500\n• Drone Aerial Survey Session (Photogrammetry): ₱5,000\n• Testing Tools & Ground Soil Kits (pH/Moisture): ₱2,500\nTotal Proposed Capstone Investment: ₱12,500",
                    { width: 40, bg: "FDF7E7" }
                  ),
                  createTableCell("• Institutional WLC Grant\n• LGU Municipal Extension Funding\n• Environmental NGO Sponsorships", { width: 20 }),
                ],
              }),
            ],
          }),

          createSubHeading("Functional Decomposition Diagram (FDD)"),
          createParagraph(
            "The Functional Decomposition Diagram breaks down the core architecture of ROOTS into six modular sub-systems:",
            { indent: true }
          ),
          createBulletItem("1. User Management & RBAC:", "Handles user registration, identity authentication, email verification, and role-based permissions (Super Admin, Forester, Team Lead, Volunteer)."),
          createBulletItem("2. Cartographic Parcel & Proposal Module:", "Manages GIS interactive map rendering, zoning layer overlays, custom pin-dropping coordinates, and parcel reservation queues."),
          createBulletItem("3. AI Ecological Intelligence Engine:", "Executes multi-factor soil compatibility calculations, heat island ambient cooling estimations, stormwater diversion modeling, and native species recommendations."),
          createBulletItem("4. Volunteer Management & Operations:", "Provides event creation, automated slot allocation, QR-code attendance generation and mobile scanning, and tool dispatch recommendations."),
          createBulletItem("5. Drone Telemetry & Canopy Monitoring:", "Ingests aerial imagery, runs crown density analysis, detects sapling mortality, and calculates lifetime carbon sequestration."),
          createBulletItem("6. Reports, Audits & Analytics:", "Generates printable proposal dossiers, downloadable JSON audits, municipal canopy progress dashboards, and student service certificates."),

          createSubHeading("System Flow Chart"),
          createParagraph(
            "The operational system flow is structured around two synchronized pipelines: (A) The Municipal Site Proposal & Adjudication Pipeline, and (B) The Volunteer Event & Drone Telemetry Pipeline:",
            { indent: true }
          ),
          createBulletItem("Pipeline A (Site Proposal):", "User logs in -> Explores interactive map -> Selects open parcel or pins custom site -> AI Engine computes real-time viability score -> User selects species and pledges volunteer hours -> Submits proposal -> Proposal enters Forester Queue -> Municipal Forester reviews agronomic dossier -> Approves with conditions or returns/declines -> Parcel status updates live on map."),
          createBulletItem("Pipeline B (Event & Telemetry):", "Approved site converted to Planting Drive -> Volunteers register online -> On event day, Team Lead scans volunteer QR codes -> Trees planted -> Drone conducts baseline aerial survey -> Multi-month follow-up drone flights analyze crown density -> AI estimates sapling survival and carbon offset -> Impact metrics displayed on public dashboard."),

          createSubHeading("Use Case Analysis (By Role)"),
          createSectionHeading("Role: Super Admin (WLC ICT / Research Office)"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Use Case", { isHeader: true, width: 35 }),
                  createTableCell("Operational Description", { isHeader: true, width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Manage Accounts & Roles", { width: 35, bold: true }),
                  createTableCell("Create, verify, activate, or deactivate user accounts and assign administrative roles.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Configure System Parameters", { width: 35, bold: true }),
                  createTableCell("Update municipal soil baseline tables, carbon coefficients, and species catalog records.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Cross-Module Audit Oversight", { width: 35, bold: true }),
                  createTableCell("Inspect security logs, volunteer service hour integrity, and forester adjudication timestamps.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Generate Institutional Reports", { width: 35, bold: true }),
                  createTableCell("Export aggregate carbon sequestration and student civic participation dossiers for accreditation.", { width: 65 }),
                ],
              }),
            ],
          }),

          createSectionHeading("Role: Municipal Forester (CENRO Admin)"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Use Case", { isHeader: true, width: 35 }),
                  createTableCell("Operational Description", { isHeader: true, width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Review Proposal Queue", { width: 35, bold: true }),
                  createTableCell("Inspect citizen-submitted parcel proposals, AI ecological viability scores, and proposed species.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Adjudicate Site Proposals", { width: 35, bold: true }),
                  createTableCell("Formally approve or decline planting parcels, attaching required conditions (e.g. root barriers, soil aeration).", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Amend Official Decisions", { width: 35, bold: true }),
                  createTableCell("Revise prior verdicts, amend planting conditions, or update rationale based on follow-up field inspections.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Access Drone Canopy Audits", { width: 35, bold: true }),
                  createTableCell("Examine post-planting survival rates and crown density measurements derived from drone surveys.", { width: 65 }),
                ],
              }),
            ],
          }),

          createSectionHeading("Role: Volunteer / Student Submitter"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Use Case", { isHeader: true, width: 35 }),
                  createTableCell("Operational Description", { isHeader: true, width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Propose Custom Planting Site", { width: 35, bold: true }),
                  createTableCell("Drop a custom GPS pin on the interactive map, adjust the area slider, and review live AI scores.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Select Target Native Species", { width: 35, bold: true }),
                  createTableCell("Choose botanically compatible native species from the Field Guide and pledge volunteer hours.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("QR Attendance Check-In", { width: 35, bold: true }),
                  createTableCell("Present personalized mobile QR code at planting events for automated attendance and service credit.", { width: 65 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Track Survival & Carbon Telemetry", { width: 35, bold: true }),
                  createTableCell("Monitor the multi-year survival status, growth photos, and carbon offset of planted trees.", { width: 65 }),
                ],
              }),
            ],
          }),

          createSubHeading("Database Design (Entity-Relationship Model)"),
          createParagraph(
            "The ROOTS relational database schema is deployed on PostgreSQL via Supabase. Primary entities include USERS, ROLES, PARCELS, PROPOSALS, SPECIES, EVENTS, ATTENDANCE, DRONE_SURVEYS, and CANOPY_METRICS.",
            { indent: true }
          ),
          createBulletItem("Core Relationships:", "(1) A user belongs to one role; (2) A parcel may have one active proposal; (3) A proposal links to one parcel, one submitter, and one reviewing forester; (4) An approved proposal generates one or more planting events; (5) An event contains many volunteer attendance records; (6) An event is monitored through multiple historical drone surveys; (7) Each drone survey yields canopy metrics for survival rate computation."),

          createSubHeading("Data Dictionary"),
          createParagraph("Table 4 defines the key attributes of the major ROOTS database tables:"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Table / Attribute", { isHeader: true, width: 25 }),
                  createTableCell("Data Type", { isHeader: true, width: 18 }),
                  createTableCell("Key / Null", { isHeader: true, width: 15 }),
                  createTableCell("Description & Constraints", { isHeader: true, width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("users.user_id", { width: 25, bold: true }),
                  createTableCell("UUID", { width: 18 }),
                  createTableCell("PK / Not Null", { width: 15 }),
                  createTableCell("Unique user identifier generated by Supabase Auth.", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("users.role", { width: 25, bold: true }),
                  createTableCell("VARCHAR(30)", { width: 18 }),
                  createTableCell("FK / Not Null", { width: 15 }),
                  createTableCell("Role: super_admin, forester, team_lead, volunteer.", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("parcels.parcel_id", { width: 25, bold: true }),
                  createTableCell("VARCHAR(50)", { width: 18 }),
                  createTableCell("PK / Not Null", { width: 15 }),
                  createTableCell("Unique parcel identifier (e.g. p1 or custom_timestamp).", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("parcels.soil_type", { width: 25, bold: true }),
                  createTableCell("VARCHAR(40)", { width: 18 }),
                  createTableCell("Not Null", { width: 15 }),
                  createTableCell("Agronomic profile: loam, clay, sandy, or rocky.", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("proposals.proposal_id", { width: 25, bold: true }),
                  createTableCell("VARCHAR(50)", { width: 18 }),
                  createTableCell("PK / Not Null", { width: 15 }),
                  createTableCell("Proposal dossier code (e.g. s1793...).", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("proposals.status", { width: 25, bold: true }),
                  createTableCell("VARCHAR(20)", { width: 18 }),
                  createTableCell("Not Null", { width: 15 }),
                  createTableCell("Adjudication state: pending, approved, rejected.", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("proposals.viability_score", { width: 25, bold: true }),
                  createTableCell("INT", { width: 18 }),
                  createTableCell("Not Null", { width: 15 }),
                  createTableCell("Normalized AI suitability score (0–100).", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("drone_surveys.survey_id", { width: 25, bold: true }),
                  createTableCell("UUID", { width: 18 }),
                  createTableCell("PK / Not Null", { width: 15 }),
                  createTableCell("Flight telemetry session record.", { width: 42 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("drone_surveys.survival_pct", { width: 25, bold: true }),
                  createTableCell("DECIMAL(5,2)", { width: 18 }),
                  createTableCell("Not Null", { width: 15 }),
                  createTableCell("Computer vision verified sapling survival percentage.", { width: 42 }),
                ],
              }),
            ],
          }),

          createSubHeading("Network Model and Topology"),
          createParagraph(
            "ROOTS is implemented as a multi-tier cloud-edge network. Web clients (desktop browsers for CENRO foresters and admins) and mobile clients (React Native/Expo for field volunteers) communicate securely over HTTPS/TLS with the cloud application layer. Reverse proxies, Web Application Firewalls (WAF), and Supabase Edge Functions secure API routing to the PostgreSQL database, object storage (drone orthomosaic files), and AI microservices.",
            { indent: true }
          ),

          createSubHeading("Technology Stack"),
          createParagraph("Table 5 summarizes the production technology stack of ROOTS:"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Architectural Layer", { isHeader: true, width: 30 }),
                  createTableCell("Technologies & Frameworks", { isHeader: true, width: 70 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Presentation (Web)", { width: 30, bold: true }),
                  createTableCell("React 19, Vite 8, Lucide React icons, Tailwind CSS, SVG Cartography", { width: 70 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Presentation (Mobile)", { width: 30, bold: true }),
                  createTableCell("React Native, Expo SDK, Mobile Camera QR Scanner", { width: 70 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Application / API", { width: 30, bold: true }),
                  createTableCell("Node.js runtime, Supabase REST/PostgREST API, Edge Functions", { width: 70 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AI & Computer Vision", { width: 30, bold: true }),
                  createTableCell("Deterministic MCDA algorithms, Python OpenCV / drone orthomosaic photogrammetry", { width: 70 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Data & Storage", { width: 30, bold: true }),
                  createTableCell("PostgreSQL, Supabase Storage (drone aerial imagery & JSON proposal exports)", { width: 70 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("Hosting & Operations", { width: 30, bold: true }),
                  createTableCell("Vercel / Cloudflare DNS, Custom Domain, TLS 1.3 Encryption", { width: 70 }),
                ],
              }),
            ],
          }),

          createSubHeading("Software and Hardware Specifications"),
          createSectionHeading("Software Specifications"),
          createBulletItem("Client OS / Browser:", "Google Chrome 110+, Mozilla Firefox 110+, Microsoft Edge, Android 9.0+ for mobile client."),
          createBulletItem("Server / Cloud Platform:", "Ubuntu Linux cloud container, Node.js v20+, Supabase Managed PostgreSQL."),
          createBulletItem("Development Tools:", "Visual Studio Code, Git, Vite, Vitest automated testing suite, Expo CLI."),

          createSectionHeading("Hardware Specifications"),
          createBulletItem("Admin & Forester Client:", "Desktop/Laptop with Intel Core i3/AMD Ryzen 3, 8 GB RAM, 1080p display, broadband connection."),
          createBulletItem("Field Volunteer Device:", "Android smartphone with rear autofocus camera (for QR scanning), 3 GB RAM, 4G/LTE mobile data."),
          createBulletItem("Drone Telemetry Hardware:", "Commercial quadcopter (DJI Mini 3 / Mavic series or equivalent) equipped with 4K camera and GPS/GNSS receiver for aerial orthomosaic capture."),
          createBulletItem("Soil Ground-Truthing Kit:", "Digital field pH meter, NPK soil test reagents, and digital soil moisture probe."),

          createSubHeading("Program Specification and Acceptance Criteria"),
          createParagraph("Table 6 details the formal acceptance criteria validated during capstone testing:"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Criterion ID", { isHeader: true, width: 18 }),
                  createTableCell("Feature / Acceptance Criterion", { isHeader: true, width: 62 }),
                  createTableCell("Verification Result", { isHeader: true, width: 20 }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AC-01", { width: 18, bold: true }),
                  createTableCell("Interactive cartographic map renders parcels and allows custom pin drops.", { width: 62 }),
                  createTableCell("PASSED (Verified)", { width: 20, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AC-02", { width: 18, bold: true }),
                  createTableCell("AI Viability Engine recalculates scores dynamically on area and soil change.", { width: 62 }),
                  createTableCell("PASSED (11 Unit Tests)", { width: 20, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AC-03", { width: 18, bold: true }),
                  createTableCell("Municipal Forester can approve, decline, or amend verdicts with conditions.", { width: 62 }),
                  createTableCell("PASSED (Integration Test)", { width: 20, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AC-04", { width: 18, bold: true }),
                  createTableCell("QR attendance scanner records volunteer check-in without duplicate logs.", { width: 62 }),
                  createTableCell("PASSED (Mobile Test)", { width: 20, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AC-05", { width: 18, bold: true }),
                  createTableCell("Data persists across browser reloads without data loss or corruption.", { width: 62 }),
                  createTableCell("PASSED (6 Storage Tests)", { width: 20, bg: "EAF2EC", bold: true }),
                ],
              }),
              new TableRow({
                children: [
                  createTableCell("AC-06", { width: 18, bold: true }),
                  createTableCell("Complete test suite passes with zero warnings or broken dependencies.", { width: 62 }),
                  createTableCell("PASSED (32/32 Tests)", { width: 20, bg: "EAF2EC", bold: true }),
                ],
              }),
            ],
          }),

          createSubHeading("Summary of the Methodology"),
          createParagraph(
            "Chapter 3 establishes the operational, algorithmic, and engineering architecture of ROOTS. Guided by the Agile Scrum methodology, the platform transitions from conceptual design to a verified web and mobile ecosystem. By coupling interactive GIS mapping, multi-factor AI species matching, mobile QR attendance tracking, and drone canopy telemetry within a secure cloud-edge infrastructure, ROOTS demonstrates full technical feasibility and empirical rigor, ready for institutional deployment at Western Leyte College and municipal transfer to Ormoc City.",
            { indent: true }
          ),

          new Paragraph({ spacing: { before: 200, after: 100 }, children: [] }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: "— End of ROOTS Capstone Research Manuscript —",
                italics: true,
                size: 18,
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
    "C:/Users/pilap/OneDrive/Desktop/ROOTS/ROOTS_Capstone_Research_Manuscript_WLC_Theme.docx"
  );
  fs.writeFileSync(outputPath, buffer);
  console.log("Complete WLC-themed thesis manuscript written to:", outputPath);
}

buildFullManuscript().catch((err) => {
  console.error("Error creating full manuscript:", err);
  process.exit(1);
});

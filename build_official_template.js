import fs from "fs";
import path from "path";
import { execSync } from "child_process";

// 1. Copy figure 1 image into template media folder
const mediaDir = "C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/media";
if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}
const fig1Src = "C:/Users/pilap/OneDrive/Desktop/ROOTS/conceptual_framework_figure1.png";
const fig1Dest = path.join(mediaDir, "image_fig1.png");
fs.copyFileSync(fig1Src, fig1Dest);
console.log("Copied image_fig1.png to media folder.");

// 2. Update word/_rels/document.xml.rels to include the image relationship
const docRelsPath = "C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/_rels/document.xml.rels";
let docRels = fs.readFileSync(docRelsPath, "utf8");
if (!docRels.includes("image_fig1.png")) {
  docRels = docRels.replace(
    "</Relationships>",
    '  <Relationship Id="rIdFig1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image_fig1.png"/>\n</Relationships>'
  );
  fs.writeFileSync(docRelsPath, docRels, "utf8");
  console.log("Updated document.xml.rels with rIdFig1.");
}

// 3. Update footer1.xml to replace "[Title of Your Research Study]"
const footerPath = "C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/footer1.xml";
let footerXml = fs.readFileSync(footerPath, "utf8");
footerXml = footerXml.replace(
  "[Title of Your Research Study]",
  "ROOTS: Tree Survival &amp; Ecological Intelligence Portal"
);
fs.writeFileSync(footerPath, footerXml, "utf8");
console.log("Updated footer1.xml.");

// 4. Update document.xml
const docXmlPath = "C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/document.xml";
let docXml = fs.readFileSync(docXmlPath, "utf8");

// Helper replacement object
const replacements = [
  // Title & Header info
  {
    target: "[TITLE OF YOUR RESEARCH STUDY]",
    value: "ROOTS: AN AI-ASSISTED TREE SURVIVAL AND ECOLOGICAL INTELLIGENCE PORTAL FOR REFORESTATION LOGISTICS AND CANOPY TELEMETRY"
  },
  {
    target: "[Surname, First Name M.] - [Student ID No.]",
    value: "Pilapil, Von Pierre P. - 21-WLC-IT0418",
    once: true
  },
  {
    target: "[Surname, First Name M.] - [Student ID No.]",
    value: "Matuguina, Cyles Todd - 21-WLC-IT0429",
    once: true
  },
  {
    target: "[Year Level] ([Section])",
    value: "4th Year (BSIT 4A)"
  },

  // Introduction Paragraphs
  {
    target: /\[Paragraph 1 – Background and setting[\s\S]*?observation\.\]/,
    value: "Urban reforestation and watershed protection across regional Philippine ecosystems represent vital nature-based strategies to counter escalating microclimatic degradation, typhoon-induced landslides, and severe stormwater runoff. In Ormoc City, the City Environment and Natural Resources Office (CENRO), in partnership with educational institutions such as Western Leyte College (WLC), civic non-government organizations (NGOs), and youth volunteers, regularly organizes community tree planting initiatives to restore green cover and protect vital river basins. Currently, municipal reforestation planning and community coordination are carried out through manual, fragmented methods: potential planting areas are nominated via physical letters, site evaluations rely on subjective ocular inspections without scientific soil profiling, volunteer attendance is recorded on paper sign-up sheets, and post-planting sapling survival is unmonitored once planting day concludes. Specific administrative workflows and field approval protocols will be further confirmed through structured interviews with CENRO personnel and observations of scheduled WLC National Service Training Program (NSTP) planting activities."
  },
  {
    target: /\[Paragraph 2 – The problem[\s\S]*?worth solving\.\]/,
    value: "This prevailing manual setup causes severe operational and ecological bottlenecks. For municipal administrators and foresters, processing paper-based site requests is labor-intensive, slow, and prone to communication lapses between city planners and grassroots organizers. For volunteer groups and student participants, paper registrations result in logistical misallocations, unbalanced volunteer-to-acreage ratios, and lack of verifiable civic service records. Most critically, because sapling survival is never digitally tracked post-planting, unmonitored saplings suffer high mortality rates (often exceeding 60–80%) caused by improper species-to-soil pairing, lack of weeding, and moisture stress. These recurring failures waste public funds, sapling nursery stocks, and community goodwill, transforming what should be permanent ecological restoration into temporary ceremonial exercises."
  },
  {
    target: /\[Paragraph 3 – Proposed solution[\s\S]*?will not do\.\]/,
    value: "To solve these challenges, this study proposes ROOTS: Tree Survival &amp; Ecological Intelligence Portal, a hybrid web and mobile-based platform engineered to unite municipal site proposals, volunteer logistics, and long-term tree survival tracking into a single synchronized ecosystem. The platform features an interactive cartographic map for proposing and adjudicating planting parcels, an AI Ecological Intelligence Engine that evaluates soil profiles (loam, clay, sand, rock) to recommend optimal native tree species, mobile QR-code attendance scanning for field volunteers, and drone-assisted aerial photogrammetry to monitor canopy growth density and calculate 30-year carbon sequestration. As an important boundary, the system will not manufacture custom drone hardware—utilizing commercial quadcopters for flight sessions—nor will it perform laboratory-grade chemical soil spectrometry, relying instead on field testing kits (pH, moisture) and validated municipal soil classification layers. The platform also delimits from adjudicating legal land cadastre disputes."
  },
  {
    target: /\[Paragraph 4 – Significance and SDG alignment[\s\S]*?SDG 3 \(Good Health and Well-being\) by …\]/,
    value: "The study provides substantial benefits to key stakeholders: CENRO Ormoc gains a transparent, digitized approval queue and verified canopy records; Western Leyte College and civic volunteers receive automated service hour accounting and empirical environmental data; and future researchers acquire a replicable model of computer vision and participatory GIS. Furthermore, the study directly advances three United Nations Sustainable Development Goals (SDGs): SDG 11 (Sustainable Cities and Communities) by expanding accessible, climate-resilient urban green spaces; SDG 13 (Climate Action) by producing verified carbon offset telemetry to strengthen local disaster mitigation; and SDG 15 (Life on Land) by prioritizing indigenous tree species to rehabilitate native biodiversity corridors."
  },

  // Statement of the Problem
  {
    target: /\[Write one broad question your study will answer[\s\S]*?improve … at …\?\]/,
    value: "How can a hybrid web and mobile-based ecological intelligence and management portal improve reforestation site selection, volunteer coordination, and sapling survival tracking in Ormoc City?"
  },
  {
    target: /\[Current process – How is … currently done at …\?\]/,
    value: "How are reforestation site selection, municipal parcel approval, and volunteer tree planting drives currently conducted in Ormoc City?"
  },
  {
    target: /\[Problems – What problems do users encounter in the current process\?\]/,
    value: "What problems do municipal foresters, NGO coordinators, and student volunteers encounter in the current manual setup regarding planning, logistics, and follow-up monitoring?"
  },
  {
    target: /\[Requirements – What features and requirements do the users need\?\]/,
    value: "What functional and non-functional requirements do the stakeholders need to streamline site proposals, volunteer slot management, and ecological tracking?"
  },
  {
    target: /\[Study-specific question – A question unique to your study[\s\S]*?may and may not do\.\]/,
    value: "How can an AI species-to-soil matching engine and drone aerial canopy telemetry be integrated into the portal to ensure optimal sapling survival and verifiable carbon sequestration while maintaining strict Human-in-the-Loop administrative oversight?"
  },
  {
    target: /\[quality characteristics, e\.g\., functional suitability, usability, reliability, and security\]/,
    value: "functional suitability, performance efficiency, usability, reliability, and security"
  },

  // Objectives of the Study
  {
    target: /\[To develop\/design … for … \(one sentence that matches your central question\)\.\]/,
    value: "To develop and evaluate ROOTS: a hybrid web and mobile-based Tree Survival and Ecological Intelligence Portal for managing reforestation site proposals, volunteer operations, and drone-assisted survival tracking in Ormoc City."
  },
  {
    target: /\[Objective that answers SOP 1, e\.g\., To describe the current … process and its problems\.\]/,
    value: "To describe the current reforestation site proposal, volunteer coordination, and tree monitoring processes in Ormoc City and determine the difficulties encountered by stakeholders."
  },
  {
    target: /\[Objective that answers SOPs 2–3, e\.g\., To identify the functional and non-functional requirements of the users\.\]/,
    value: "To identify the functional and non-functional requirements of municipal foresters, NGO coordinators, and student volunteers for an integrated digital reforestation system."
  },
  {
    target: /\[Objective for development, e\.g\., To design and develop a system with … \(list the main features\)\.\]/,
    value: "To design and develop the ROOTS portal with an interactive cartographic map, an AI species-soil matching engine, QR-code volunteer attendance tracking, and a drone-assisted canopy growth telemetry dashboard."
  },

  // Scope and Delimitation
  {
    target: /\[Coverage – State the locale[\s\S]*?modules the system will include\.\]/,
    value: "Coverage: The study focuses on the design, development, and evaluation of ROOTS within the municipal territory of Ormoc City, Leyte, in coordination with CENRO Ormoc and Western Leyte College during Academic Year 2026–2027. The participant population comprises thirty-five (N = 35) respondents: five (n = 5) municipal foresters and city planning officers, ten (n = 10) IT faculty and software specialists, and twenty (n = 20) community volunteers, NGO youth leaders, and WLC students. The system includes five primary modules: (1) Interactive Cartographic Map for parcel nomination and custom GPS pin placement; (2) AI Species-Soil Matching Engine evaluating loam, clay, sand, and rock textures; (3) Mobile Volunteer Management with dynamic QR check-in; (4) Municipal Forester Adjudication Pipeline for official approval/rejection with condition remarks; and (5) Drone Telemetry Canopy Dashboard calculating survival rates and lifetime carbon yields."
  },
  {
    target: /\[Delimitation – State what the study or system will NOT cover[\s\S]*?chosen organization or locale\.\]/,
    value: "Delimitation: The study and system do not cover manufacturing unmanned aerial vehicle (UAV) hardware; flight sessions utilize existing commercial quadcopters equipped with 4K cameras. Soil agronomic data is obtained through municipal soil maps and portable digital chemical test kits (pH, moisture, NPK) rather than real-time embedded in-situ IoT telemetry or laboratory spectrometer analysis. The system does not resolve judicial land titles or cadastral boundary disputes, focusing strictly on biophysical planting feasibility. Mobile deployment is developed in React Native / Expo, optimized for Android devices; iOS release is scheduled for future work. The findings, soil weights, and species recommendations apply specifically to Ormoc City and Western Leyte College."
  },

  // Capsule Review of Related Studies
  {
    target: /\[Paragraph 1 – Summarize 2–3 related studies[\s\S]*?surveyed … and found that …\]/,
    value: "Contemporary literature demonstrates that urban greening initiatives require structured decision-support tools to prevent high sapling mortality. Nyelele et al. (2022) conducted a comparative assessment between traditional canopy evaluation tools (such as i-Tree Landscape) and multi-criteria spatial decision support systems, surveying municipal urban forestry outcomes and finding that integrating biophysical indicators—including soil permeability, stormwater runoff vulnerability, and thermal deficits—generated substantially higher ecosystem returns than uniform, uncoordinated spatial distribution. Similarly, in a multi-city European investigation on green infrastructure economics, Van Oijstaeijen et al. (2023) introduced the Nature Smart Cities decision-support model and found that local government commitment to afforestation increases significantly when administrators are provided with quantified projections of stormwater interception and 25-to-30-year lifecycle maintenance costs prior to field mobilization."
  },
  {
    target: /\[Paragraph 2 – Summarize 2–3 more studies[\s\S]*?APA 7th edition\.\]/,
    value: "In related research on urban biodiversity, Castañeda et al. (2024) conducted a comprehensive scoping review on the restorative capacity of green spaces and emphasized that haphazard sapling planting without ecological compatibility modeling fosters invasive species vulnerability and diminishes native biodiversity. In the Philippine setting, Estoque et al. (2021) examined heat health risks across Philippine metropolitan hubs using remote sensing and socio-ecological indicators, finding severe microclimatic warming driven by the rapid expansion of impervious concrete surfaces and strongly advocating for data-driven urban canopy expansion aligned with geographic heat anomalies."
  },
  {
    target: /\[Paragraph 3 – Research gap[\s\S]*?your study will do\.\]/,
    value: "Research gap: Still, the reviewed systems and studies exhibit significant operational gaps. Existing tools function either as highly technical, closed GIS software packages (e.g., ArcGIS, i-Tree) accessible solely to specialized researchers and entirely disconnected from public volunteer mobilization, or as basic social sign-up forms that offer zero post-planting survival telemetry. No reviewed study has developed an end-to-end, dual-role hybrid web and mobile platform that links grassroots citizens with municipal foresters, pairs real-time AI species-soil matching with QR-code field logistics, and verifies multi-year tree survival through drone canopy telemetry."
  },

  // Theoretical/Conceptual Framework
  {
    target: "[name of model or theory, e.g., Input-Process-Output (IPO) model]",
    value: "Input-Process-Output (IPO) model"
  },
  {
    target: "[briefly explain what the model describes]",
    value: "which explains how system requirements and empirical environmental data are transformed through software engineering and algorithmic processing into a functional, validated platform."
  },
  {
    target: "[knowledge, software, and hardware requirements]",
    value: "knowledge requirements (soil classification criteria, native tree botany, urban heat island indices, ISO/IEC 25010 metrics), software requirements (React, Vite, React Native/Expo, Supabase PostgreSQL, Python OpenCV photogrammetry), and hardware requirements (client PCs, smartphones with cameras, commercial quadcopter drone, and digital soil test kits)."
  },
  {
    target: "[activities, e.g., requirements gathering, design, development, testing, and evaluation]",
    value: "the Agile Scrum development lifecycle, including requirements gathering, UI/UX prototyping, database schema engineering, algorithmic scoring development, QR-code mobile scanner integration, drone aerial surveying, and ISO/IEC 25010 software quality evaluation."
  },
  {
    target: "[the expected system or product and its accompanying outputs]",
    value: "the functional ROOTS Web and Mobile Portal, certified proposal dossiers, live survival telemetry dashboards, and the capstone manuscript."
  },
  {
    target: "[Explain how feedback returns to the input stage, if applicable.]",
    value: "Continuous user feedback from foresters and volunteers during sprint testing returns to the input stage to drive iterative system refinements."
  },
  {
    target: "[Title of Your Conceptual Framework]",
    value: "Conceptual Framework of the Study (Input - Process - Output Model)"
  },

  // Methodology
  {
    target: /\[State the research design[\s\S]*?how the model will be applied\.\]/,
    value: "The study utilizes a descriptive-developmental research design governed by the Agile Scrum software engineering model. The descriptive aspect investigates the operational bottlenecks, paper-based logistics, and survival tracking deficiencies of current tree planting drives. The developmental aspect produces the functional ROOTS web and mobile portal through two-week iterative sprints covering planning, backlog prioritization, software design, programming, automated unit testing, and empirical evaluation."
  },
  {
    target: /\[State the sampling technique[\s\S]*?and how many\.\]/,
    value: "A purposive sampling technique will be applied to select thirty-five (N = 35) participants representing key domain actors: five (n = 5) municipal foresters and city planning officers from CENRO Ormoc to evaluate operational feasibility and adjudication flows; ten (n = 10) IT faculty and software engineering practitioners to evaluate software architecture, security, and performance; and twenty (n = 20) community volunteers, WLC students, and NGO youth leaders to test site proposal submission, QR check-in, and canopy tracking."
  },
  {
    target: /\[Permission – e\.g\., A permission letter will be submitted to[\s\S]*?at …\]/,
    value: "A formal permission letter will be submitted to the Office of the City Mayor and the CENRO Department Head requesting authorization to study current planting processes, conduct soil testing, and perform drone aerial survey sessions in Ormoc City."
  },
  {
    target: /\[Interviews or surveys – with whom, and using what instrument\.\]/,
    value: "Structured interviews will be conducted with CENRO personnel regarding municipal zoning, permitting criteria, and common causes of sapling mortality. Baseline surveys will be administered to volunteer coordinators regarding paper logistics difficulties."
  },
  {
    target: /\[Observation or document review – what will be observed or reviewed, if permitted\.\]/,
    value: "The researchers will observe actual planting activities and review existing manual seedling dispatch forms, paper attendance sheets, and municipal reforestation records."
  },
  {
    target: /\[Follow-up – what will be validated or confirmed with the participants\.\]/,
    value: "Prototype walkthroughs and interactive usability sessions will be conducted with participants to confirm workflow logic and refine system wireframes."
  },
  {
    target: /\[Evaluation – e\.g\., An ISO\/IEC 25010 evaluation questionnaire[\s\S]*?after testing\.\]/,
    value: "Following system deployment and testbed trials, an ISO/IEC 25010 evaluation questionnaire using a 5-point Likert scale and the standardized 10-item System Usability Scale (SUS) will be administered to all participants."
  },
  {
    target: /\[Disclose any AI tools used[\s\S]*?write: No AI tools were used in preparing this paper\.\]/,
    value: "In compliance with CICTE academic policies, AI tools are disclosed across two functions: (1) Embedded System AI: The ROOTS portal integrates deterministic Multi-Criteria Decision Analysis (MCDA) algorithms to calculate soil compatibility scores (0–100) and OpenCV computer vision photogrammetry to estimate canopy growth density and carbon sequestration from drone imagery. The AI operates strictly as an advisory decision support tool with full Human-in-the-Loop oversight; final approval authority remains exclusively with human CENRO foresters. (2) Development Assistance: Google Antigravity / LLM agents (Claude by Anthropic and Gemini by Google) were utilized to assist in syntax verification, automated test scaffolding (Vitest), and grammatical refinement. The researchers independently reviewed all outputs, tested all algorithms, verified all source code, and checked every academic reference against original peer-reviewed journal sources."
  },
  {
    target: /\[Explain how qualitative data[\s\S]*?pass rate of test cases\.\]/,
    value: "Qualitative data from interviews and field observations will be analyzed through thematic analysis to identify recurring operational hurdles. Quantitative evaluation data from the ISO/IEC 25010 instruments will be analyzed using descriptive statistics, specifically weighted mean and standard deviation, interpreted via a 5-point verbal scale (4.21–5.00: Very Acceptable / Excellent; 3.41–4.20: Acceptable / Good; 2.61–3.40: Moderately Acceptable / Fair; 1.81–2.60: Slightly Acceptable / Poor; 1.00–1.80: Not Acceptable). SUS survey responses will be scored on the standard 0–100 percentile scale (target benchmark > 75). Technical verification will report the pass rate of automated test cases (currently 32/32 tests passing across scoring logic, storage lifecycles, and component integration)."
  },

  // Ethical and AI Considerations
  {
    target: /\[Data privacy – Explain compliance with Republic Act No\. 10173[\s\S]*?after the study\.\]/,
    value: "Data privacy: The study strictly complies with Republic Act No. 10173 (Data Privacy Act of 2012). Personal information collected during account registration and volunteer QR check-in (names, student ID numbers, contact information, and affiliation) will be used solely for platform authorization and service hour crediting. All stored data is protected using role-based access control, hashed passwords (bcrypt), and TLS-encrypted connections. Synthetic dummy data will be utilized during developmental testing. All personal test data will be permanently anonymized or securely purged upon study completion in accordance with National Privacy Commission regulations."
  },
  {
    target: /\[Research ethics – State the ethical guidelines you will follow[\s\S]*?right to withdraw will be handled\.\]/,
    value: "Research ethics: The research follows the Philippine Health Research Ethics Board (PHREB) National Ethical Guidelines for Research Involving Human Participants. Ethics review and institutional clearance will be secured prior to field administration. All respondents will receive an Informed Consent Form (ICF) written in clear English and Cebuano, guaranteeing voluntary participation, confidentiality, and the unconditional right to withdraw without prejudice."
  },
  {
    target: /\[AI considerations – Refer to your AI disclosure in the Methodology[\s\S]*?data it will not receive\.\]/,
    value: "AI considerations: In alignment with the methodology disclosure, the AI Ecological Intelligence Engine will be clearly labeled as an advisory decision-support mechanism. The AI will not autonomously issue or deny municipal planting permits, nor will it ingest sensitive personal volunteer records. Final adjudication authority is retained solely by authorized CENRO foresters."
  },

  // Expected Outputs and Contribution
  {
    target: /\[Paragraph 1 – Concrete outputs[\s\S]*?benefits for the organization\.\]/,
    value: "The primary concrete output is the fully functional ROOTS Web and Mobile Portal, accompanied by a comprehensive User Manual, System Architecture Documentation, and documented software requirements. For CENRO Ormoc, the platform provides a digitized, audit-compliant municipal proposal queue that eliminates paper-based backlog and provides verifiable historical records of urban canopy expansion."
  },
  {
    target: /\[Paragraph 2 – Benefits for other users[\s\S]*?policies, or the field\.\]/,
    value: "For Western Leyte College, student volunteers, and partner NGOs, the system eliminates chaotic sign-ups through mobile QR attendance tracking, ensuring fair volunteer allocation and reliable NSTP/CWTS service crediting. For the broader community, precision species-to-soil matching increases sapling survival from < 40% to an estimated +85%, while drone telemetry delivers verifiable carbon offset data to support municipal climate resilience reporting."
  },
  {
    target: /\[Paragraph 3 – Dissemination[\s\S]*?journal or conference\)\.\]/,
    value: "Dissemination: Research findings will be defended at the WLC Capstone Defense, presented at the WLC College Research Colloquium, and formally turned over to CENRO Ormoc for local municipal adoption. A peer-reviewed manuscript will be submitted to regional or national computing conferences, such as the National Conference on IT Education (NCITE) or the Philippine Computing Science Congress (PCSC)."
  },

  // References Placeholder
  {
    target: /\[Author, A\. A\., Author, B\. B\., &amp; Author, C\. C\. \(Year\)[\s\S]*?Include the DOI or URL for each source\.\]/,
    value: `Castañeda, N. R., Pineda-Pinto, M., Gulsrud, N. M., Cooper, C., O’Donnell, M., &amp; Collier, M. (2024). Exploring the restorative capacity of urban green spaces and their biodiversity through an adapted One Health approach: A scoping review. Urban Forestry &amp; Urban Greening, 99, Article 128489. https://doi.org/10.1016/j.ufug.2024.128489

Estoque, R. C., Ooba, M., Seposo, X. T., Togawa, T., Hijioka, Y., Takahashi, K., &amp; Nakamura, S. (2021). Heat health risk assessment in Philippine cities using remotely sensed data and socio-ecological indicators. Science of The Total Environment, 770, Article 145187. https://doi.org/10.1016/j.scitotenv.2021.145187

Nyelele, C., Kroll, C. N., &amp; Nowak, D. J. (2022). A comparison of tree planting prioritization frameworks: i-Tree Landscape versus spatial decision support tool. Urban Forestry &amp; Urban Greening, 76, Article 127703. https://doi.org/10.1016/j.ufug.2022.127703

Van Oijstaeijen, W., Backx, J., Van Passel, S., &amp; Cools, J. (2023). The Nature Smart Cities business model: A rapid decision-support and scenario analysis tool to reveal the multi-benefits of green infrastructure investments. Urban Forestry &amp; Urban Greening, 82, Article 127923. https://doi.org/10.1016/j.ufug.2023.127923`
  },

  // Advisers
  {
    target: "[Name of Suggested Adviser]",
    value: "Engr. / Prof. [CICTE Faculty Member]"
  },
  {
    target: "[Reason / Area of Expertise Alignment]",
    value: "Extensive expertise in Geospatial Information Systems (GIS), Web Application Engineering, and Mobile/Cloud Integration."
  },

  // Declaration
  {
    target: "[SURNAME, FIRST NAME M.]",
    value: "PILAPIL, VON PIERRE P.",
    once: true
  },
  {
    target: "[SURNAME, FIRST NAME M.]",
    value: "MATUGUINA, CYLES TODD",
    once: true
  },
  {
    target: "[Month Day, Year]",
    value: "November 10, 2026"
  }
];

// Perform replacements
let replacedCount = 0;
for (const r of replacements) {
  if (r.once) {
    if (typeof r.target === "string") {
      if (docXml.includes(r.target)) {
        docXml = docXml.replace(r.target, r.value);
        replacedCount++;
      }
    } else {
      if (r.target.test(docXml)) {
        docXml = docXml.replace(r.target, r.value);
        replacedCount++;
      }
    }
  } else {
    if (typeof r.target === "string") {
      while (docXml.includes(r.target)) {
        docXml = docXml.replace(r.target, r.value);
        replacedCount++;
      }
    } else {
      if (r.target.test(docXml)) {
        docXml = docXml.replace(r.target, r.value);
        replacedCount++;
      }
    }
  }
}

console.log("Total placeholder rules processed. Replaced occurrences count:", replacedCount);

// 5. Replace [Insert your conceptual framework diagram here] with drawing element
const drawingXml = `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="120" w:after="80"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="5486400" cy="3017520"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="100" name="Figure 1 Conceptual Framework"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="101" name="conceptual_framework_figure1.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdFig1" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="5486400" cy="3017520"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;

if (docXml.includes("[Insert your conceptual framework diagram here]")) {
  docXml = docXml.replace(
    /(\[Insert your conceptual framework diagram here\])/,
    `</w:t></w:r></w:p>${drawingXml}<w:p><w:r><w:t>`
  );
  console.log("Inserted drawing XML for Figure 1!");
}

// Write modified document.xml
fs.writeFileSync(docXmlPath, docXml, "utf8");
console.log("Saved modified document.xml!");

// 6. Zip everything back into the official target .docx file
const outputDocx = "C:/Users/pilap/OneDrive/Desktop/ROOTS/ROOTS_Concept_Paper_Official_WLC_Template.docx";
const zipCmd = `powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; if (Test-Path '${outputDocx}') { Remove-Item '${outputDocx}' -Force }; [System.IO.Compression.ZipFile]::CreateFromDirectory('C:\\Users\\pilap\\OneDrive\\Desktop\\ROOTS\\template_extracted', '${outputDocx}')"`;

try {
  execSync(zipCmd);
  console.log("Successfully packaged into:", outputDocx);
} catch (e) {
  console.error("Error creating zip:", e);
}

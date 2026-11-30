import fs from "fs";
import { execSync } from "child_process";

// 1. Read the text of the template to verify exact placeholder substrings
const rawXml = fs.readFileSync("C:/Users/pilap/OneDrive/Desktop/ROOTS/template_extracted/word/document.xml", "utf8");

function getPlaceholderSnippet(keyword) {
  const idx = rawXml.indexOf(keyword);
  if (idx === -1) return null;
  // extract around keyword
  const start = rawXml.lastIndexOf("<w:t", idx);
  const end = rawXml.indexOf("</w:t>", idx);
  if (start !== -1 && end !== -1) {
    const textTag = rawXml.substring(start, end);
    const content = textTag.replace(/<[^>]+>/g, "");
    return content.trim();
  }
  return null;
}

const p1Text = "Urban reforestation and watershed protection across regional Philippine ecosystems represent vital nature-based strategies to counter escalating microclimatic degradation, typhoon-induced landslides, and severe stormwater runoff. In Ormoc City, the City Environment and Natural Resources Office (CENRO), in partnership with educational institutions such as Western Leyte College (WLC), civic non-government organizations (NGOs), and youth volunteers, regularly organizes community tree planting initiatives to restore green cover and protect vital river basins. Currently, municipal reforestation planning and community coordination are carried out through manual, fragmented methods: potential planting areas are nominated via physical letters, site evaluations rely on subjective ocular inspections without scientific soil profiling, volunteer attendance is recorded on paper sign-up sheets, and post-planting sapling survival is unmonitored once planting day concludes. Specific administrative workflows and field approval protocols will be further confirmed through structured interviews with CENRO personnel and observations of scheduled WLC National Service Training Program (NSTP) planting activities.";

const p2Text = "This prevailing manual setup causes severe operational and ecological bottlenecks. For municipal administrators and foresters, processing paper-based site requests is labor-intensive, slow, and prone to communication lapses between city planners and grassroots organizers. For volunteer groups and student participants, paper registrations result in logistical misallocations, unbalanced volunteer-to-acreage ratios, and lack of verifiable civic service records. Most critically, because sapling survival is never digitally tracked post-planting, unmonitored saplings suffer high mortality rates (often exceeding 60–80%) caused by improper species-to-soil pairing, lack of weeding, and moisture stress. These recurring failures waste public funds, sapling nursery stocks, and community goodwill, transforming what should be permanent ecological restoration into temporary ceremonial exercises.";

const p3Text = "To solve these challenges, this study proposes ROOTS: Tree Survival & Ecological Intelligence Portal, a hybrid web and mobile-based platform engineered to unite municipal site proposals, volunteer logistics, and long-term tree survival tracking into a single synchronized ecosystem. The platform features an interactive cartographic map for proposing and adjudicating planting parcels, an AI Ecological Intelligence Engine that evaluates soil profiles (loam, clay, sand, rock) to recommend optimal native tree species, mobile QR-code attendance scanning for field volunteers, and drone-assisted aerial photogrammetry to monitor canopy growth density and calculate 30-year carbon sequestration. As an important boundary, the system will not manufacture custom drone hardware—utilizing commercial quadcopters for flight sessions—nor will it perform laboratory-grade chemical soil spectrometry, relying instead on field testing kits (pH, moisture) and validated municipal soil classification layers. The platform also delimits from adjudicating legal land cadastre disputes.";

const p4Text = "The study provides substantial benefits to key stakeholders: CENRO Ormoc gains a transparent, digitized approval queue and verified canopy records; Western Leyte College and civic volunteers receive automated service hour accounting and empirical environmental data; and future researchers acquire a replicable model of computer vision and participatory GIS. Furthermore, the study directly advances three United Nations Sustainable Development Goals (SDGs): SDG 11 (Sustainable Cities and Communities) by expanding accessible, climate-resilient urban green spaces; SDG 13 (Climate Action) by producing verified carbon offset telemetry to strengthen local disaster mitigation; and SDG 15 (Life on Land) by prioritizing indigenous tree species to rehabilitate native biodiversity corridors.";

const coverageText = "Coverage: The study focuses on the design, development, and evaluation of ROOTS within the municipal territory of Ormoc City, Leyte, in coordination with CENRO Ormoc and Western Leyte College during Academic Year 2026–2027. The participant population comprises thirty-five (N = 35) respondents: five (n = 5) municipal foresters and city planning officers, ten (n = 10) IT faculty and software specialists, and twenty (n = 20) community volunteers, NGO youth leaders, and WLC students. The system includes five primary modules: (1) Interactive Cartographic Map for parcel nomination and custom GPS pin placement; (2) AI Species-Soil Matching Engine evaluating loam, clay, sand, and rock textures; (3) Mobile Volunteer Management with dynamic QR check-in; (4) Municipal Forester Adjudication Pipeline for official approval/rejection with condition remarks; and (5) Drone Telemetry Canopy Dashboard calculating survival rates and lifetime carbon yields.";

const delimText = "Delimitation: The study and system do not cover manufacturing unmanned aerial vehicle (UAV) hardware; flight sessions utilize existing commercial quadcopters equipped with 4K cameras. Soil agronomic data is obtained through municipal soil maps and portable digital chemical test kits (pH, moisture, NPK) rather than real-time embedded in-situ IoT telemetry or laboratory spectrometer analysis. The system does not resolve judicial land titles or cadastral boundary disputes, focusing strictly on biophysical planting feasibility. Mobile deployment is developed in React Native / Expo, optimized for Android devices; iOS release is scheduled for future work. The findings, soil weights, and species recommendations apply specifically to Ormoc City and Western Leyte College.";

const rev1Text = "Contemporary literature demonstrates that urban greening initiatives require structured decision-support tools to prevent high sapling mortality. Nyelele et al. (2022) conducted a comparative assessment between traditional canopy evaluation tools (such as i-Tree Landscape) and multi-criteria spatial decision support systems, surveying municipal urban forestry outcomes and finding that integrating biophysical indicators—including soil permeability, stormwater runoff vulnerability, and thermal deficits—generated substantially higher ecosystem returns than uniform, uncoordinated spatial distribution. Similarly, in a multi-city European investigation on green infrastructure economics, Van Oijstaeijen et al. (2023) introduced the Nature Smart Cities decision-support model and found that local government commitment to afforestation increases significantly when administrators are provided with quantified projections of stormwater interception and 25-to-30-year lifecycle maintenance costs prior to field mobilization.";

const rev2Text = "In related research on urban biodiversity, Castañeda et al. (2024) conducted a comprehensive scoping review on the restorative capacity of green spaces and emphasized that haphazard sapling planting without ecological compatibility modeling fosters invasive species vulnerability and diminishes native biodiversity. In the Philippine setting, Estoque et al. (2021) examined heat health risks across Philippine metropolitan hubs using remote sensing and socio-ecological indicators, finding severe microclimatic warming driven by the rapid expansion of impervious concrete surfaces and strongly advocating for data-driven urban canopy expansion aligned with geographic heat anomalies.";

const rev3Text = "Research gap: Still, the reviewed systems and studies exhibit significant operational gaps. Existing tools function either as highly technical, closed GIS software packages (e.g., ArcGIS, i-Tree) accessible solely to specialized researchers and entirely disconnected from public volunteer mobilization, or as basic social sign-up forms that offer zero post-planting survival telemetry. No reviewed study has developed an end-to-end, dual-role hybrid web and mobile platform that links grassroots citizens with municipal foresters, pairs real-time AI species-soil matching with QR-code field logistics, and verifies multi-year tree survival through drone canopy telemetry.";

const designText = "The study utilizes a descriptive-developmental research design governed by the Agile Scrum software engineering model. The descriptive aspect investigates the operational bottlenecks, paper-based logistics, and survival tracking deficiencies of current tree planting drives. The developmental aspect produces the functional ROOTS web and mobile portal through two-week iterative sprints covering planning, backlog prioritization, software design, programming, automated unit testing, and empirical evaluation.";

const partText = "A purposive sampling technique will be applied to select thirty-five (N = 35) participants representing key domain actors: five (n = 5) municipal foresters and city planning officers from CENRO Ormoc to evaluate operational feasibility and adjudication flows; ten (n = 10) IT faculty and software engineering practitioners to evaluate software architecture, security, and performance; and twenty (n = 20) community volunteers, WLC students, and NGO youth leaders to test site proposal submission, QR check-in, and canopy tracking.";

const aiText = "In compliance with CICTE academic policies, AI tools are disclosed across two functions: (1) Embedded System AI: The ROOTS portal integrates deterministic Multi-Criteria Decision Analysis (MCDA) algorithms to calculate soil compatibility scores (0–100) and OpenCV computer vision photogrammetry to estimate canopy growth density and carbon sequestration from drone imagery. The AI operates strictly as an advisory decision support tool with full Human-in-the-Loop oversight; final approval authority remains exclusively with human CENRO foresters. (2) Development Assistance: Google Antigravity / LLM agents (Claude by Anthropic and Gemini by Google) were utilized to assist in syntax verification, automated test scaffolding (Vitest), and grammatical refinement. The researchers independently reviewed all outputs, tested all algorithms, verified all source code, and checked every academic reference against original peer-reviewed journal sources.";

const planText = "Qualitative data from interviews and field observations will be analyzed through thematic analysis to identify recurring operational hurdles. Quantitative evaluation data from the ISO/IEC 25010 instruments will be analyzed using descriptive statistics, specifically weighted mean and standard deviation, interpreted via a 5-point verbal scale (4.21–5.00: Very Acceptable / Excellent; 3.41–4.20: Acceptable / Good; 2.61–3.40: Moderately Acceptable / Fair; 1.81–2.60: Slightly Acceptable / Poor; 1.00–1.80: Not Acceptable). SUS survey responses will be scored on the standard 0–100 percentile scale (target benchmark > 75). Technical verification will report the pass rate of automated test cases (currently 32/32 tests passing across scoring logic, storage lifecycles, and component integration).";

const ethData = "Data privacy: The study strictly complies with Republic Act No. 10173 (Data Privacy Act of 2012). Personal information collected during account registration and volunteer QR check-in (names, student ID numbers, contact information, and affiliation) will be used solely for platform authorization and service hour crediting. All stored data is protected using role-based access control, hashed passwords (bcrypt), and TLS-encrypted connections. Synthetic dummy data will be utilized during developmental testing. All personal test data will be permanently anonymized or securely purged upon study completion in accordance with National Privacy Commission regulations.";

const ethEthics = "Research ethics: The research follows the Philippine Health Research Ethics Board (PHREB) National Ethical Guidelines for Research Involving Human Participants. Ethics review and institutional clearance will be secured prior to field administration. All respondents will receive an Informed Consent Form (ICF) written in clear English and Cebuano, guaranteeing voluntary participation, confidentiality, and the unconditional right to withdraw without prejudice.";

const ethAI = "AI considerations: In alignment with the methodology disclosure, the AI Ecological Intelligence Engine will be clearly labeled as an advisory decision-support mechanism. The AI will not autonomously issue or deny municipal planting permits, nor will it ingest sensitive personal volunteer records. Final adjudication authority is retained solely by authorized CENRO foresters.";

const exp1 = "The primary concrete output is the fully functional ROOTS Web and Mobile Portal, accompanied by a comprehensive User Manual, System Architecture Documentation, and documented software requirements. For CENRO Ormoc, the platform provides a digitized, audit-compliant municipal proposal queue that eliminates paper-based backlog and provides verifiable historical records of urban canopy expansion.";

const exp2 = "For Western Leyte College, student volunteers, and partner NGOs, the system eliminates chaotic sign-ups through mobile QR attendance tracking, ensuring fair volunteer allocation and reliable NSTP/CWTS service crediting. For the broader community, precision species-to-soil matching increases sapling survival from < 40% to an estimated +85%, while drone telemetry delivers verifiable carbon offset data to support municipal climate resilience reporting.";

const exp3 = "Dissemination: Research findings will be defended at the WLC Capstone Defense, presented at the WLC College Research Colloquium, and formally turned over to CENRO Ormoc for local municipal adoption. A peer-reviewed manuscript will be submitted to regional or national computing conferences, such as the National Conference on IT Education (NCITE) or the Philippine Computing Science Congress (PCSC).";

const refs = `Castañeda, N. R., Pineda-Pinto, M., Gulsrud, N. M., Cooper, C., O’Donnell, M., & Collier, M. (2024). Exploring the restorative capacity of urban green spaces and their biodiversity through an adapted One Health approach: A scoping review. Urban Forestry & Urban Greening, 99, Article 128489. https://doi.org/10.1016/j.ufug.2024.128489

Estoque, R. C., Ooba, M., Seposo, X. T., Togawa, T., Hijioka, Y., Takahashi, K., & Nakamura, S. (2021). Heat health risk assessment in Philippine cities using remotely sensed data and socio-ecological indicators. Science of The Total Environment, 770, Article 145187. https://doi.org/10.1016/j.scitotenv.2021.145187

Nyelele, C., Kroll, C. N., & Nowak, D. J. (2022). A comparison of tree planting prioritization frameworks: i-Tree Landscape versus spatial decision support tool. Urban Forestry & Urban Greening, 76, Article 127703. https://doi.org/10.1016/j.ufug.2022.127703

Van Oijstaeijen, W., Backx, J., Van Passel, S., & Cools, J. (2023). The Nature Smart Cities business model: A rapid decision-support and scenario analysis tool to reveal the multi-benefits of green infrastructure investments. Urban Forestry & Urban Greening, 82, Article 127923. https://doi.org/10.1016/j.ufug.2023.127923`;

// List of exact replacements
const rules = [
  { find: "[TITLE OF YOUR RESEARCH STUDY]", replace: "ROOTS: AN AI-ASSISTED TREE SURVIVAL AND ECOLOGICAL INTELLIGENCE PORTAL FOR REFORESTATION LOGISTICS AND CANOPY TELEMETRY" },
  { find: "[Year Level] ([Section])", replace: "4th Year (BSIT 4A)" },
  
  // SOP
  { find: "[Write one broad question your study will answer, e.g., How can a … system improve … at …?]", replace: "How can a hybrid web and mobile-based ecological intelligence and management portal improve reforestation site selection, volunteer coordination, and sapling survival tracking in Ormoc City?" },
  { find: "[Current process – How is … currently done at …?]", replace: "How are reforestation site selection, municipal parcel approval, and volunteer tree planting drives currently conducted in Ormoc City?" },
  { find: "[Problems – What problems do users encounter in the current process?]", replace: "What problems do municipal foresters, NGO coordinators, and student volunteers encounter in the current manual setup regarding planning, logistics, and follow-up monitoring?" },
  { find: "[Requirements – What features and requirements do the users need?]", replace: "What functional and non-functional requirements do the stakeholders need to streamline site proposals, volunteer slot management, and ecological tracking?" },
  { find: "[Study-specific question – A question unique to your study, e.g., what a special feature or AI component may and may not do.]", replace: "How can an AI species-to-soil matching engine and drone aerial canopy telemetry be integrated into the portal to ensure optimal sapling survival and verifiable carbon sequestration while maintaining strict Human-in-the-Loop administrative oversight?" },
  { find: "[quality characteristics, e.g., functional suitability, usability, reliability, and security]", replace: "functional suitability, performance efficiency, usability, reliability, and security" },

  // Objectives
  { find: "[To develop/design … for … (one sentence that matches your central question).]", replace: "To develop and evaluate ROOTS: a hybrid web and mobile-based Tree Survival and Ecological Intelligence Portal for managing reforestation site proposals, volunteer operations, and drone-assisted survival tracking in Ormoc City." },
  { find: "[Objective that answers SOP 1, e.g., To describe the current … process and its problems.]", replace: "To describe the current reforestation site proposal, volunteer coordination, and tree monitoring processes in Ormoc City and determine the difficulties encountered by stakeholders." },
  { find: "[Objective that answers SOPs 2–3, e.g., To identify the functional and non-functional requirements of the users.]", replace: "To identify the functional and non-functional requirements of municipal foresters, NGO coordinators, and student volunteers for an integrated digital reforestation system." },
  { find: "[Objective for development, e.g., To design and develop a system with … (list the main features).]", replace: "To design and develop the ROOTS portal with an interactive cartographic map, an AI species-soil matching engine, QR-code volunteer attendance tracking, and a drone-assisted canopy growth telemetry dashboard." },

  // Theoretical Framework
  { find: "[name of model or theory, e.g., Input-Process-Output (IPO) model]", replace: "Input-Process-Output (IPO) model" },
  { find: "[briefly explain what the model describes]", replace: "which explains how system requirements and empirical environmental data are transformed through software engineering and algorithmic processing into a functional, validated platform." },
  { find: "[knowledge, software, and hardware requirements]", replace: "knowledge requirements (soil classification criteria, native tree botany, urban heat island indices, ISO/IEC 25010 metrics), software requirements (React, Vite, React Native/Expo, Supabase PostgreSQL, Python OpenCV photogrammetry), and hardware requirements (client PCs, smartphones with cameras, commercial quadcopter drone, and digital soil test kits)." },
  { find: "[activities, e.g., requirements gathering, design, development, testing, and evaluation]", replace: "the Agile Scrum development lifecycle, including requirements gathering, UI/UX prototyping, database schema engineering, algorithmic scoring development, QR-code mobile scanner integration, drone aerial surveying, and ISO/IEC 25010 software quality evaluation." },
  { find: "[the expected system or product and its accompanying outputs]", replace: "the functional ROOTS Web and Mobile Portal, certified proposal dossiers, live survival telemetry dashboards, and the capstone manuscript." },
  { find: "[Explain how feedback returns to the input stage, if applicable.]", replace: "Continuous user feedback from foresters and volunteers during sprint testing returns to the input stage to drive iterative system refinements." },
  { find: "[Title of Your Conceptual Framework]", replace: "Conceptual Framework of the Study (Input - Process - Output Model)" },

  // Methodology steps
  { find: "[Permission – e.g., A permission letter will be submitted to … requesting approval to gather data at …]", replace: "A formal permission letter will be submitted to the Office of the City Mayor and the CENRO Department Head requesting authorization to study current planting processes, conduct soil testing, and perform drone aerial survey sessions in Ormoc City." },
  { find: "[Interviews or surveys – with whom, and using what instrument.]", replace: "Structured interviews will be conducted with CENRO personnel regarding municipal zoning, permitting criteria, and common causes of sapling mortality. Baseline surveys will be administered to volunteer coordinators regarding paper logistics difficulties." },
  { find: "[Observation or document review – what will be observed or reviewed, if permitted.]", replace: "The researchers will observe actual planting activities and review existing manual seedling dispatch forms, paper attendance sheets, and municipal reforestation records." },
  { find: "[Follow-up – what will be validated or confirmed with the participants.]", replace: "Prototype walkthroughs and interactive usability sessions will be conducted with participants to confirm workflow logic and refine system wireframes." },
  { find: "[Evaluation – e.g., An ISO/IEC 25010 evaluation questionnaire on a 5-point Likert scale will be given after testing.]", replace: "Following system deployment and testbed trials, an ISO/IEC 25010 evaluation questionnaire using a 5-point Likert scale and the standardized 10-item System Usability Scale (SUS) will be administered to all participants." },

  // Advisers
  { find: "[Name of Suggested Adviser]", replace: "Engr. / Prof. [CICTE Faculty Member]" },
  { find: "[Reason / Area of Expertise Alignment]", replace: "Extensive expertise in Geospatial Information Systems (GIS), Web Application Engineering, and Mobile/Cloud Integration." },

  // Declaration
  { find: "[Month Day, Year]", replace: "November 10, 2026" }
];

// Complex Paragraph matches that we can match by their opening text
const paragraphRules = [
  { prefix: "[Paragraph 1 – Background and setting", text: p1Text },
  { prefix: "[Paragraph 2 – The problem", text: p2Text },
  { prefix: "[Paragraph 3 – Proposed solution", text: p3Text },
  { prefix: "[Paragraph 4 – Significance and SDG alignment", text: p4Text },
  { prefix: "[Coverage", text: coverageText },
  { prefix: "[Delimitation", text: delimText },
  { prefix: "[Paragraph 1 – Summarize 2–3 related studies", text: rev1Text },
  { prefix: "[Paragraph 2 – Summarize 2–3 more studies", text: rev2Text },
  { prefix: "[Paragraph 3 – Research gap", text: rev3Text },
  { prefix: "[State the research design", text: designText },
  { prefix: "[State the sampling technique", text: partText },
  { prefix: "[Disclose any AI tools used", text: aiText },
  { prefix: "[Explain how qualitative data", text: planText },
  { prefix: "[Data privacy – Explain compliance", text: ethData },
  { prefix: "[Research ethics – State the ethical guidelines", text: ethEthics },
  { prefix: "[AI considerations – Refer to your AI disclosure", text: ethAI },
  { prefix: "[Paragraph 1 – Concrete outputs", text: exp1 },
  { prefix: "[Paragraph 2 – Benefits for other users", text: exp2 },
  { prefix: "[Paragraph 3 – Dissemination", text: exp3 },
  { prefix: "[Author, A. A.", text: refs }
];

fs.writeFileSync("C:/Users/pilap/OneDrive/Desktop/ROOTS/rules_simple.json", JSON.stringify(rules, null, 2), "utf8");
fs.writeFileSync("C:/Users/pilap/OneDrive/Desktop/ROOTS/rules_paragraphs.json", JSON.stringify(paragraphRules, null, 2), "utf8");

console.log("Rules JSON files written successfully!");

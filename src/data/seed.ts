/**
 * Knock seed data. The original excerpts were re-checked on 2026-12-06.
 *
 * Every fact carries the URL it came from and the excerpt that supports it.
 * Company descriptions are written in our own words. YC's directory helped discover companies and supplies cited founder and company facts. No email addresses live here (see data/private/).
 * Unknown values stay null rather than guessed.
 */
import type { Company, Fact, Person, EntityRef, FactType } from "@/lib/types";

const CHECKED = "2026-12-06";
const facts: Fact[] = [];
let n = 0;
function f(entity: EntityRef, type: FactType, value: string, sourceUrl: string, excerpt: string, checkedAt = CHECKED) {
  const fact: Fact = { id: `f${++n}`, entity, type, value, sourceUrl, excerpt, checkedAt };
  facts.push(fact);
  return fact;
}

function verifiedJob(entity: EntityRef, value: string, sourceUrl: string, excerpt: string, checkedAt: string) {
  f(entity, "hiring", value, sourceUrl, excerpt, checkedAt).jobListing = true;
}

const r = (engineering: number, teamSize: number | null, momentum: number, domain: number, founderSignal: number, location: number) => ({
  engineering, teamSize, momentum, domain, founderSignal, location,
});

export const companies: Company[] = [
  {
    id: "signoz", name: "SigNoz", domain: "signoz.io", city: "Bengaluru", remote: true, stage: "series-a", teamSize: 38,
    sectorTags: ["observability", "devtools", "open-source"], stackTags: ["go", "react", "typescript", "clickhouse", "opentelemetry"],
    yc: "W21", lastFunding: { date: "2023-09", round: "Series A", amount: "$6.5M" },
    description: "Open-source observability: logs, metrics and traces in one tool built on OpenTelemetry, self-hosted or cloud.",
    whySelected: "Deep backend and infra work, remote-friendly, actively hiring engineers in India time zones.",
    rubric: r(5, 5, 3, 5, 5, 5),
  },
  {
    id: "plane", name: "Plane", domain: "plane.so", city: "Hyderabad", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["devtools", "productivity", "open-source", "b2b-saas"], stackTags: ["python", "django", "react", "typescript", "nextjs"],
    yc: null, lastFunding: { date: "2023", round: "Seed", amount: "$4M" },
    description: "Open-source project management for software teams: issues, cycles and docs, self-hostable.",
    whySelected: "Open-core product with a large GitHub community; real full-stack work.",
    rubric: r(5, null, 3, 4, 3, 4),
  },
  {
    id: "composio", name: "Composio", domain: "composio.dev", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["ai-agents", "devtools", "infra"], stackTags: ["python", "typescript", "llms"],
    yc: null, lastFunding: { date: "2025-07", round: "Series A", amount: "$25M" },
    description: "Integration layer that lets AI agents use hundreds of tools and APIs with managed auth.",
    whySelected: "Core AI-agents infrastructure, fresh Series A, engineering-led founders.",
    rubric: r(5, null, 5, 5, 5, 5),
  },
  {
    id: "appsmith", name: "Appsmith", domain: "appsmith.com", city: "Bengaluru", remote: true, stage: "series-b", teamSize: null,
    sectorTags: ["devtools", "low-code", "open-source", "b2b-saas"], stackTags: ["java", "react", "typescript", "mongodb"],
    yc: null, lastFunding: { date: "2022", round: "Series B", amount: "$41M" },
    description: "Open-source low-code builder for internal tools: drag widgets, connect databases and APIs, ship admin panels.",
    whySelected: "Mature open-source codebase and repeat founders with public bios.",
    rubric: r(5, null, 2, 4, 5, 5),
  },
  {
    id: "hoppscotch", name: "Hoppscotch", domain: "hoppscotch.io", city: "Kochi", remote: true, stage: "seed", teamSize: null,
    sectorTags: ["devtools", "open-source", "api"], stackTags: ["typescript", "vue", "nodejs", "graphql"],
    yc: null, lastFunding: { date: "2021-12", round: "Seed", amount: "$3M" },
    description: "Open-source API development platform, a lightweight browser-first alternative to Postman.",
    whySelected: "Started as one developer's side project; strong open-source culture outside the metros.",
    rubric: r(5, null, 2, 4, 4, 4),
  },
  {
    id: "bolna", name: "Bolna", domain: "bolna.ai", city: "Bengaluru", remote: false, stage: "seed", teamSize: 21,
    sectorTags: ["voice-ai", "ai-agents", "b2b-saas"], stackTags: ["python", "llms", "speech", "websockets"],
    yc: "F25", lastFunding: { date: "2026-01", round: "Seed", amount: "$6.3M" },
    description: "Platform to build, test and run multilingual voice agents for Indian enterprises.",
    whySelected: "Recent seed, YC, and real-time systems work in Indian languages.",
    rubric: r(5, 5, 5, 5, 5, 5),
  },
  {
    id: "sarvam", name: "Sarvam AI", domain: "sarvam.ai", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["llms", "voice-ai", "research"], stackTags: ["python", "pytorch", "llms", "speech"],
    yc: null, lastFunding: { date: "2023-12", round: "Series A", amount: "$41M" },
    description: "Builds language and speech models for Indian languages, plus the platform to deploy them.",
    whySelected: "Frontier model work in India; founders with deep research and public-infrastructure records.",
    rubric: r(5, null, 4, 5, 5, 5),
  },
  {
    id: "smallest", name: "Smallest.ai", domain: "smallest.ai", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["voice-ai", "llms", "b2b-saas"], stackTags: ["python", "pytorch", "speech", "cuda"],
    yc: null, lastFunding: { date: "2026-07", round: "Series A", amount: "$13M" },
    description: "Small, fast speech and voice-agent models for enterprises that need low latency.",
    whySelected: "Model-efficiency work, fresh Series A, engineer founders.",
    rubric: r(5, null, 5, 5, 4, 5),
  },
  {
    id: "atlan", name: "Atlan", domain: "atlan.com", city: "Singapore / Delhi", remote: true, stage: "later", teamSize: null,
    sectorTags: ["data", "b2b-saas"], stackTags: ["go", "react", "typescript", "kubernetes"],
    yc: null, lastFunding: null,
    description: "Metadata and data-governance workspace that helps data teams find, trust and document their data.",
    whySelected: "Large, established data-infra company founded by Indian founders; good for a stable first role.",
    rubric: r(4, null, 3, 3, 5, 4),
  },
  {
    id: "clueso", name: "Clueso", domain: "clueso.io", city: "Bengaluru", remote: false, stage: "series-a", teamSize: 25,
    sectorTags: ["ai-video", "b2b-saas", "ai-agents"], stackTags: ["python", "typescript", "react", "llms", "ffmpeg"],
    yc: "W23", lastFunding: { date: "2026-10", round: "Series A", amount: "$10M" },
    description: "Turns raw screen recordings into polished product videos and documentation with AI voiceover and edits.",
    whySelected: "Young IIT Madras founding team, fresh Series A, small team where interns own features.",
    rubric: r(5, 5, 5, 4, 5, 5),
  },
  {
    id: "pipeshift", name: "Pipeshift", domain: "pipeshift.com", city: "San Francisco / India", remote: true, stage: "seed", teamSize: 10,
    sectorTags: ["infra", "llms", "devtools"], stackTags: ["python", "cuda", "kubernetes", "llms"],
    yc: "S24", lastFunding: { date: "2025-01", round: "Seed", amount: "$2.5M" },
    description: "Infrastructure to run open-source AI models in production with high GPU efficiency.",
    whySelected: "GPU and inference engineering at seed stage.",
    rubric: r(5, 5, 4, 5, 2, 3),
  },
  {
    id: "dodo", name: "Dodo Payments", domain: "dodopayments.com", city: "Bengaluru", remote: true, stage: "pre-seed", teamSize: null,
    sectorTags: ["payments", "fintech-infra", "b2b-saas"], stackTags: ["rust", "typescript", "react", "postgres"],
    yc: null, lastFunding: { date: "2025-02", round: "Pre-seed", amount: "$1.1M" },
    description: "Payments, billing and tax handling so digital products can sell to customers in many countries.",
    whySelected: "Fintech infrastructure at the earliest stage; generalist engineers needed.",
    rubric: r(5, null, 4, 4, 3, 5),
  },
  {
    id: "dashtoon", name: "Dashverse (Dashtoon)", domain: "dashtoon.com", city: "Bengaluru", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["generative-ai", "consumer", "media"], stackTags: ["python", "pytorch", "react", "diffusion"],
    yc: null, lastFunding: { date: "2023-11", round: "Seed", amount: "$5M" },
    description: "AI-assisted comic and story creation, with a reader app for the stories made on it.",
    whySelected: "Consumer generative AI with image-model work.",
    rubric: r(4, null, 3, 3, 4, 5),
  },
  {
    id: "exponent", name: "Exponent Energy", domain: "exponent.energy", city: "Bengaluru", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["climate", "ev", "hardware"], stackTags: ["embedded", "c", "python", "iot"],
    yc: null, lastFunding: { date: "2026-06", round: "Growth", amount: "₹200 crore" },
    description: "Rapid-charging batteries and chargers for electric commercial vehicles.",
    whySelected: "Hardware plus software at scale; founded by former Ather leaders.",
    rubric: r(3, null, 5, 3, 3, 5),
  },
  {
    id: "neysa", name: "Neysa", domain: "neysa.ai", city: "Mumbai", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["infra", "cloud", "llms"], stackTags: ["kubernetes", "go", "python", "gpus"],
    yc: null, lastFunding: { date: "2024-10", round: "Series A", amount: "$30M" },
    description: "AI cloud: GPU infrastructure and a platform to train and serve models for Indian enterprises.",
    whySelected: "Infrastructure depth in Mumbai, led by a founder who has built a cloud company before.",
    rubric: r(4, null, 4, 4, 5, 4),
  },
  {
    id: "gnani", name: "Gnani.ai", domain: "gnani.ai", city: "Bengaluru", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["voice-ai", "llms", "b2b-saas"], stackTags: ["python", "speech", "llms"],
    yc: null, lastFunding: { date: "2025", round: "Series B", amount: "₹68 crore" },
    description: "Voice-first AI platform for customer conversations in Indian languages.",
    whySelected: "Long-running speech AI company with fresh Series B.",
    rubric: r(4, null, 4, 4, 3, 5),
  },
  {
    id: "revrag", name: "RevRag", domain: "revrag.ai", city: "Bengaluru", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["ai-agents", "fintech-infra", "b2b-saas"], stackTags: ["python", "llms", "voice"],
    yc: null, lastFunding: { date: "2025", round: "Seed", amount: "$2.5M" },
    description: "AI relationship managers that live inside lending apps and guide borrowers.",
    whySelected: "Seed-stage AI agents in fintech.",
    rubric: r(4, null, 4, 4, 2, 5),
  },
  {
    id: "profound", name: "Profound", domain: "profound.me", city: "Bengaluru", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["consumer", "ai-agents", "networking"], stackTags: ["typescript", "react", "llms"],
    yc: null, lastFunding: { date: "2026-08", round: "Seed", amount: "$1.5M" },
    description: "AI-native professional networking app.",
    whySelected: "Brand-new team with founders from Swiggy, Cleartrip and Delhivery; early-hire upside.",
    rubric: r(4, null, 5, 3, 4, 5),
  },
  {
    id: "richpanel", name: "Richpanel", domain: "richpanel.com", city: "Bengaluru", remote: false, stage: "seed", teamSize: 20,
    sectorTags: ["ai-agents", "b2b-saas"], stackTags: ["vue", "nodejs", "typescript"],
    yc: null, lastFunding: null,
    description: "Customer support software that lets retailers test AI agents on support tickets and hand difficult cases to people.",
    whySelected: "I would like to build the tests that decide when a support agent can act on a customer's request.",
    rubric: r(5, 5, 3, 4, 3, 5),
  },
  {
    id: "rocketlane", name: "Rocketlane", domain: "rocketlane.com", city: "Chennai", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["b2b-saas", "productivity"], stackTags: ["react", "java", "typescript"],
    yc: null, lastFunding: { date: "2024-06", round: "Series B", amount: "$24M" },
    description: "A shared workspace for services teams and their customers to manage onboarding and project delivery.",
    whySelected: "The Chennai role describes owning a feature across React and Java, the kind of full-stack work I would want to learn.",
    rubric: r(5, null, 3, 4, 5, 5),
  },
  // Batch added 2026-12-06: YC India directory, funding coverage and two hiring leads found on employers' own job boards.
  {
    id: "truefoundry", name: "TrueFoundry", domain: "truefoundry.com", city: "Bengaluru", remote: true, stage: "series-a", teamSize: null,
    sectorTags: ["infra", "llms", "devtools", "cloud"], stackTags: ["python", "kubernetes", "llms"],
    yc: null, lastFunding: { date: "2025-02", round: "Venture round", amount: "$19M" },
    description: "A platform for deploying and running machine learning models and AI agents on a company's own cloud.",
    whySelected: "I want to learn how a model goes from a notebook to a service that runs reliably on Kubernetes.",
    rubric: r(5, null, 4, 5, 5, 5),
  },
  {
    id: "hevo", name: "Hevo Data", domain: "hevodata.com", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["data", "b2b-saas"], stackTags: [],
    yc: null, lastFunding: { date: "2020-07", round: "Series A", amount: "$8M" },
    description: "No-code data pipelines that copy data from business tools and databases into a warehouse.",
    whySelected: "Its Bengaluru engineering team is hiring, and data connectors are a good place to learn data engineering.",
    rubric: r(5, null, 3, 4, 3, 5),
  },
  {
    id: "simplismart", name: "Simplismart", domain: "simplismart.ai", city: "Bengaluru", remote: false, stage: "series-b", teamSize: 58,
    sectorTags: ["infra", "llms", "cloud"], stackTags: ["python", "kubernetes", "gpus", "llms"],
    yc: null, lastFunding: { date: "2026-10", round: "Series B", amount: "$14M" },
    description: "Infrastructure for running AI models in production with fewer GPUs.",
    whySelected: "Inference optimisation is deep systems work, and the team of 58 is still small.",
    rubric: r(5, 5, 5, 5, 4, 5),
  },
  {
    id: "scaler", name: "Scaler", domain: "scaler.com", city: "Bengaluru", remote: false, stage: "later", teamSize: null,
    sectorTags: ["edtech"], stackTags: [],
    yc: null, lastFunding: null,
    description: "Online programmes that train working engineers and students for software careers; it grew out of InterviewBit.",
    whySelected: "The founders were competitive programmers, and the product is built for students like me.",
    rubric: r(3, null, 2, 3, 4, 5),
  },
  {
    id: "sprinto", name: "Sprinto", domain: "sprinto.com", city: "Bengaluru", remote: true, stage: "series-b", teamSize: null,
    sectorTags: ["security", "b2b-saas"], stackTags: [],
    yc: null, lastFunding: { date: "2024-04", round: "Series B", amount: "$20M" },
    description: "Software that automates security compliance checks such as SOC 2 and ISO 27001 for growing companies.",
    whySelected: "Compliance automation means building integrations that check real cloud setups, and it lists engineering roles in India.",
    rubric: r(4, null, 4, 3, 4, 5),
  },
  {
    id: "cashfree", name: "Cashfree Payments", domain: "cashfree.com", city: "Bengaluru", remote: false, stage: "later", teamSize: 700,
    sectorTags: ["payments", "fintech-infra", "api"], stackTags: [],
    yc: "S17", lastFunding: null,
    description: "Payment collection and payout APIs for Indian businesses.",
    whySelected: "Payments infrastructure at Indian scale, with founders from IIT Kharagpur and IIIT Hyderabad.",
    rubric: r(4, 2, 3, 4, 4, 5),
  },
  {
    id: "hasura", name: "Hasura", domain: "hasura.io", city: "Bengaluru", remote: true, stage: "later", teamSize: null,
    sectorTags: ["devtools", "api", "open-source", "data"], stackTags: ["graphql", "postgres"],
    yc: null, lastFunding: null,
    description: "An open-source engine that turns databases into GraphQL APIs; its careers page now points to its AI product, PromptQL.",
    whySelected: "A widely used open-source engine built from Bengaluru by an IIT Madras founder.",
    rubric: r(5, null, 2, 5, 4, 4),
  },
  {
    id: "nanonets", name: "Nanonets", domain: "nanonets.com", city: "Bengaluru", remote: false, stage: "series-b", teamSize: 102,
    sectorTags: ["ai-agents", "llms", "b2b-saas"], stackTags: ["python", "llms"],
    yc: "W17", lastFunding: null,
    description: "AI that reads invoices and other documents and automates the finance workflows around them.",
    whySelected: "Applied deep learning on messy documents, with an engineering role in Bengaluru.",
    rubric: r(5, 5, 3, 4, 4, 4),
  },
  {
    id: "emergent", name: "Emergent", domain: "emergent.sh", city: "Bengaluru", remote: false, stage: "later", teamSize: 200,
    sectorTags: ["ai-agents", "devtools", "llms"], stackTags: ["llms", "react"],
    yc: "S24", lastFunding: { date: "2026-07", round: "Series C", amount: "$130M" },
    description: "An AI coding agent that lets people without coding experience build and ship apps.",
    whySelected: "Most of its team works in Bengaluru, and it lists a frontend role open to new graduates.",
    rubric: r(5, 5, 5, 5, 4, 5),
  },
  {
    id: "enterpret", name: "Enterpret", domain: "enterpret.com", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["llms", "data", "b2b-saas"], stackTags: ["python", "llms"],
    yc: null, lastFunding: { date: "2024-12", round: "Series A", amount: "$20.8M" },
    description: "Turns customer feedback from support tickets, reviews and calls into structured insight for product teams.",
    whySelected: "Its own job board lists an onsite backend engineering internship in Bengaluru.",
    rubric: r(4, null, 4, 4, 3, 5),
  },
  {
    id: "cloudsek", name: "CloudSEK", domain: "cloudsek.com", city: "Bengaluru", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["security", "b2b-saas"], stackTags: [],
    yc: null, lastFunding: { date: "2025-05", round: "Series A2 and B1", amount: "$19M" },
    description: "Monitors the internet for threats to a company, such as leaked credentials and fake apps.",
    whySelected: "Its own job board lists a frontend SDE internship in Bengaluru, and the founder started in security research.",
    rubric: r(4, null, 4, 3, 3, 5),
  },
  // Batch added 2026-12-07: companies outside Bengaluru, to reduce the sample's city skew.
  {
    id: "skyroot", name: "Skyroot Aerospace", domain: "skyroot.in", city: "Hyderabad", remote: false, stage: "later", teamSize: null,
    sectorTags: ["hardware", "research"], stackTags: [],
    yc: null, lastFunding: null,
    description: "Builds the Vikram family of small-satellite launch rockets, designed and assembled in Hyderabad.",
    whySelected: "Rare rocket engineering work in India, founded by two former ISRO engineers, and its careers page asks for engineers.",
    rubric: r(5, null, 5, 3, 5, 3),
  },
  {
    id: "darwinbox", name: "Darwinbox", domain: "darwinbox.com", city: "Hyderabad", remote: false, stage: "later", teamSize: null,
    sectorTags: ["b2b-saas", "productivity"], stackTags: [],
    yc: null, lastFunding: null,
    description: "Cloud HR software for large employers: hiring, payroll, performance and employee records in one system.",
    whySelected: "A Hyderabad product company selling to large enterprises, started by an IIT Madras alumnus.",
    rubric: r(4, null, 4, 2, 4, 4),
  },
  {
    id: "chargebee", name: "Chargebee", domain: "chargebee.com", city: "Chennai", remote: false, stage: "later", teamSize: null,
    sectorTags: ["b2b-saas", "payments", "fintech-infra"], stackTags: [],
    yc: null, lastFunding: null,
    description: "Subscription billing and revenue software for software businesses, started in Chennai.",
    whySelected: "One of the best-known SaaS companies built from Chennai; billing systems are serious backend work.",
    rubric: r(4, null, 3, 3, 4, 4),
  },
  {
    id: "testmu", name: "TestMu AI (formerly LambdaTest)", domain: "testmuai.com", city: "Noida", remote: false, stage: "later", teamSize: null,
    sectorTags: ["devtools", "cloud", "b2b-saas"], stackTags: [],
    yc: null, lastFunding: null,
    description: "Cloud testing platform: runs web and app tests across thousands of browsers and devices, now with AI test agents.",
    whySelected: "Developer tooling with a large engineering team in Noida, run by its founders since 2017.",
    rubric: r(5, null, 4, 4, 4, 4),
  },
  {
    id: "mindtickle", name: "Mindtickle", domain: "mindtickle.com", city: "Pune", remote: false, stage: "later", teamSize: null,
    sectorTags: ["b2b-saas", "edtech"], stackTags: [],
    yc: null, lastFunding: null,
    description: "Software that trains and coaches sales teams, started in Pune by a group that ran online treasure hunts.",
    whySelected: "A Pune-born product company; the CEO came from product roles at PubMatic and Microsoft.",
    rubric: r(4, null, 3, 2, 4, 4),
  },
  // Recruiter spreadsheet leads checked against public sources on 2026-12-07.
  {
    id: "zocket", name: "Zocket", domain: "zocket.com", city: "Chennai", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["generative-ai", "b2b-saas", "media"], stackTags: [],
    yc: null, lastFunding: { date: "2022-03", round: "Seed", amount: "$3M" },
    description: "Builds software that helps marketing teams generate ad creatives and manage campaigns across platforms.",
    whySelected: "Its Chennai engineering team builds Bacon, an AI tool for generating brand-specific ad creatives.",
    rubric: r(5, null, 3, 4, 4, 4),
  },
  {
    id: "haber", name: "Haber", domain: "haberwater.com", city: "Pune", remote: false, stage: "later", teamSize: null,
    sectorTags: ["hardware", "data", "climate"], stackTags: [],
    yc: null, lastFunding: { date: "2024-12", round: "Series C (equity and debt)", amount: "$44M" },
    description: "Uses industrial automation and AI to monitor plant processes and improve how factories use water and chemicals.",
    whySelected: "Factory automation connects software and sensor data to measurable changes in industrial resource use.",
    rubric: r(5, null, 3, 4, 4, 4),
  },
  {
    id: "agnext", name: "AgNext", domain: "agnext.com", city: "Mohali", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["data", "hardware", "logistics"], stackTags: [],
    yc: null, lastFunding: null,
    description: "Builds tools that use AI and diagnostics to measure food quality across agricultural supply chains.",
    whySelected: "Food-quality measurement gives sensor and data engineering a concrete use in procurement and traceability.",
    rubric: r(5, null, 3, 4, 4, 3),
  },
  {
    id: "spyne", name: "Spyne", domain: "spyne.ai", city: "Gurugram", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["ai-agents", "generative-ai", "b2b-saas"], stackTags: [],
    yc: null, lastFunding: { date: "2025-02", round: "Series A", amount: "$16M" },
    description: "Builds AI software for car dealerships, including photo editing, vehicle merchandising and customer conversations.",
    whySelected: "Its Gurugram Product Builder internship covers interfaces, APIs, integrations and deployment.",
    rubric: r(5, null, 4, 4, 4, 4),
  },
  {
    id: "curebay", name: "CureBay", domain: "curebay.com", city: "Bhubaneswar", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["healthtech", "data"], stackTags: [],
    yc: null, lastFunding: { date: "2026-10", round: "Pre-Series C (equity and debt)", amount: "about ₹100 crore" },
    description: "Connects rural patients to consultations, diagnostics and pharmacy services through a network of assisted clinics and a shared technology platform.",
    whySelected: "The software has to coordinate care across rural clinics, remote providers and diagnostics partners.",
    rubric: r(4, null, 5, 4, 5, 3),
  },
];

export const people: Person[] = [
  { id: "pranay-prateek", companyId: "signoz", name: "Pranay Prateek", role: "Co-founder & CEO", colleges: ["IIT Madras"], pastCompanies: ["Microsoft"], hometown: null, communities: ["open-source"] },
  { id: "ankit-nayan", companyId: "signoz", name: "Ankit Nayan", role: "Co-founder & CTO", colleges: ["IIT Delhi"], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "vamsi-kurama", companyId: "plane", name: "Vamsi Kurama", role: "Co-founder & CEO", colleges: [], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "vihar-kurama", companyId: "plane", name: "Vihar Kurama", role: "Co-founder & COO", colleges: [], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "soham-ganatra", companyId: "composio", name: "Soham Ganatra", role: "Co-founder & CEO", colleges: ["IIT Bombay"], pastCompanies: [], hometown: null, communities: ["olympiad"] },
  { id: "karan-vaidya", companyId: "composio", name: "Karan Vaidya", role: "Co-founder & CTO", colleges: ["IIT Bombay"], pastCompanies: [], hometown: null, communities: ["olympiad"] },
  { id: "abhishek-nayak", companyId: "appsmith", name: "Abhishek Nayak", role: "Co-founder & CEO", colleges: ["BITS Pilani"], pastCompanies: ["Accel", "Gharpay"], hometown: null, communities: ["open-source"] },
  { id: "arpit-mohan", companyId: "appsmith", name: "Arpit Mohan", role: "Co-founder & CTO", colleges: [], pastCompanies: ["Gharpay", "CureFit"], hometown: null, communities: ["open-source"] },
  { id: "nikhil-nandagopal", companyId: "appsmith", name: "Nikhil Nandagopal", role: "Co-founder & CPO", colleges: [], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "liyas-thomas", companyId: "hoppscotch", name: "Liyas Thomas", role: "Founder", colleges: [], pastCompanies: ["Zartek"], hometown: null, communities: ["open-source"] },
  { id: "maitreya-wagh", companyId: "bolna", name: "Maitreya Wagh", role: "Co-founder & CEO", colleges: ["IIT Delhi"], pastCompanies: [], hometown: null, communities: [] },
  { id: "prateek-sachan", companyId: "bolna", name: "Prateek Sachan", role: "Co-founder & CTO", colleges: ["IIT Delhi"], pastCompanies: ["Zomato", "BrowserStack", "Atlassian", "Tata 1mg"], hometown: null, communities: [] },
  { id: "pratyush-kumar", companyId: "sarvam", name: "Pratyush Kumar", role: "Co-founder & CEO", colleges: ["IIT Bombay", "ETH Zurich"], pastCompanies: ["Microsoft", "IBM"], hometown: null, communities: ["AI4Bharat"] },
  { id: "vivek-raghavan", companyId: "sarvam", name: "Vivek Raghavan", role: "Co-founder", colleges: ["IIT Delhi", "Carnegie Mellon University"], pastCompanies: [], hometown: null, communities: ["AI4Bharat"] },
  { id: "sudarshan-kamath", companyId: "smallest", name: "Sudarshan Kamath", role: "Co-founder & CEO", colleges: ["IIT Guwahati"], pastCompanies: [], hometown: null, communities: [] },
  { id: "akshat-mandloi", companyId: "smallest", name: "Akshat Mandloi", role: "Co-founder & CTO", colleges: ["IIT Guwahati"], pastCompanies: [], hometown: null, communities: [] },
  { id: "prukalpa-sankar", companyId: "atlan", name: "Prukalpa Sankar", role: "Co-founder & Co-CEO", colleges: ["NTU Singapore"], pastCompanies: ["SocialCops"], hometown: null, communities: [] },
  { id: "varun-banka", companyId: "atlan", name: "Varun Banka", role: "Co-founder", colleges: ["NTU Singapore"], pastCompanies: ["SocialCops"], hometown: null, communities: [] },
  { id: "akash-anand", companyId: "clueso", name: "Akash Anand", role: "Co-founder & CEO", colleges: ["IIT Madras"], pastCompanies: ["Desklamp"], hometown: null, communities: [] },
  { id: "neel-balar", companyId: "clueso", name: "Neel Balar", role: "Co-founder & CBO", colleges: ["IIT Madras"], pastCompanies: [], hometown: null, communities: [] },
  { id: "prajwal-prakash", companyId: "clueso", name: "Prajwal Prakash", role: "Co-founder & CTO", colleges: ["IIT Madras"], pastCompanies: ["Adobe", "Desklamp"], hometown: "Bengaluru", communities: [] },
  { id: "arko-c", companyId: "pipeshift", name: "Arko C", role: "Co-founder & CEO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "enrique-ferrao", companyId: "pipeshift", name: "Enrique Ferrao", role: "Co-founder & CTO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "rishabh-goel", companyId: "dodo", name: "Rishabh Goel", role: "Co-founder & CEO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "ayush-agarwal", companyId: "dodo", name: "Ayush Agarwal", role: "Co-founder & CPTO", colleges: [], pastCompanies: ["Tournafest"], hometown: null, communities: [] },
  { id: "soumyadeep-mukherjee", companyId: "dashtoon", name: "Soumyadeep Mukherjee", role: "Co-founder", colleges: [], pastCompanies: ["Udaan", "Morphle Labs"], hometown: null, communities: [] },
  { id: "lalith-gudipati", companyId: "dashtoon", name: "Lalith Gudipati", role: "Co-founder", colleges: [], pastCompanies: ["Pocket FM"], hometown: null, communities: [] },
  { id: "arun-vinayak", companyId: "exponent", name: "Arun Vinayak", role: "Co-founder & CEO", colleges: [], pastCompanies: ["Ather Energy"], hometown: null, communities: [] },
  { id: "sanjay-byalal", companyId: "exponent", name: "Sanjay Byalal", role: "Co-founder", colleges: [], pastCompanies: ["Ather Energy"], hometown: null, communities: [] },
  { id: "sharad-sanghi", companyId: "neysa", name: "Sharad Sanghi", role: "Co-founder & CEO", colleges: ["IIT Bombay"], pastCompanies: ["Netmagic"], hometown: null, communities: [] },
  { id: "anindya-das", companyId: "neysa", name: "Anindya Das", role: "Co-founder", colleges: [], pastCompanies: ["Netmagic"], hometown: null, communities: [] },
  { id: "ganesh-gopalan", companyId: "gnani", name: "Ganesh Gopalan", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "ananth-nagaraj", companyId: "gnani", name: "Ananth Nagaraj", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "ashutosh-singh", companyId: "revrag", name: "Ashutosh Singh", role: "Co-founder & CEO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "anuj-rathi", companyId: "profound", name: "Anuj Rathi", role: "Co-founder & CEO", colleges: [], pastCompanies: ["Swiggy", "Jupiter", "Cleartrip"], hometown: null, communities: [] },
  { id: "prashant-parashar", companyId: "profound", name: "Prashant Parashar", role: "Co-founder & CTO", colleges: [], pastCompanies: ["Delhivery", "Snapdeal", "Ola"], hometown: null, communities: [] },
  { id: "amit-rg", companyId: "richpanel", name: "Amit RG", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "srikrishnan-ganesan", companyId: "rocketlane", name: "Srikrishnan Ganesan", role: "Co-founder & CEO", colleges: ["IIM Bangalore"], pastCompanies: ["Freshworks"], hometown: null, communities: [] },
  { id: "nikunj-bajaj", companyId: "truefoundry", name: "Nikunj Bajaj", role: "Co-founder & CEO", colleges: ["IIT Kharagpur"], pastCompanies: ["Meta"], hometown: null, communities: [] },
  { id: "abhishek-choudhary", companyId: "truefoundry", name: "Abhishek Choudhary", role: "Co-founder & CTO", colleges: ["IIT Kharagpur"], pastCompanies: ["Meta"], hometown: null, communities: [] },
  { id: "anuraag-gutgutia", companyId: "truefoundry", name: "Anuraag Gutgutia", role: "Co-founder & COO", colleges: ["IIT Kharagpur"], pastCompanies: ["WorldQuant"], hometown: null, communities: [] },
  { id: "manish-jethani", companyId: "hevo", name: "Manish Jethani", role: "Co-founder & CEO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "sourabh-agarwal", companyId: "hevo", name: "Sourabh Agarwal", role: "Co-founder & CTO", colleges: [], pastCompanies: ["Flipkart", "Myntra", "Grofers"], hometown: null, communities: [] },
  { id: "amritanshu-jain", companyId: "simplismart", name: "Amritanshu Jain", role: "Co-founder & CEO", colleges: ["BITS Pilani"], pastCompanies: ["Oracle"], hometown: null, communities: [] },
  { id: "devansh-ghatak", companyId: "simplismart", name: "Devansh Ghatak", role: "Co-founder", colleges: ["BITS Pilani"], pastCompanies: ["Google"], hometown: null, communities: [] },
  { id: "abhimanyu-saxena", companyId: "scaler", name: "Abhimanyu Saxena", role: "Co-founder", colleges: ["IIIT Hyderabad"], pastCompanies: [], hometown: null, communities: [] },
  { id: "anshuman-singh", companyId: "scaler", name: "Anshuman Singh", role: "Co-founder", colleges: ["IIIT Hyderabad"], pastCompanies: ["Meta"], hometown: null, communities: [] },
  { id: "girish-redekar", companyId: "sprinto", name: "Girish Redekar", role: "Co-founder", colleges: ["IIT Madras"], pastCompanies: [], hometown: null, communities: [] },
  { id: "raghuveer-kancherla", companyId: "sprinto", name: "Raghuveer Kancherla", role: "Co-founder", colleges: ["IIT Madras"], pastCompanies: ["Genpact", "ZS Associates"], hometown: null, communities: [] },
  { id: "akash-sinha", companyId: "cashfree", name: "Akash Sinha", role: "Co-founder", colleges: ["IIIT Hyderabad"], pastCompanies: [], hometown: null, communities: [] },
  { id: "reeju-datta", companyId: "cashfree", name: "Reeju Datta", role: "Co-founder", colleges: ["IIT Kharagpur"], pastCompanies: [], hometown: null, communities: [] },
  { id: "tanmai-gopal", companyId: "hasura", name: "Tanmai Gopal", role: "Co-founder & CEO", colleges: ["IIT Madras"], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "rajoshi-ghosh", companyId: "hasura", name: "Rajoshi Ghosh", role: "Co-founder & COO", colleges: [], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "sarthak-jain", companyId: "nanonets", name: "Sarthak Jain", role: "Co-founder & CEO", colleges: ["IIT Gandhinagar"], pastCompanies: [], hometown: null, communities: [] },
  { id: "prathamesh-juvatkar", companyId: "nanonets", name: "Prathamesh Juvatkar", role: "Co-founder & CTO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "mukund-jha", companyId: "emergent", name: "Mukund Jha", role: "Co-founder & CEO", colleges: [], pastCompanies: ["Dunzo"], hometown: null, communities: [] },
  { id: "madhav-jha", companyId: "emergent", name: "Madhav Jha", role: "Co-founder & CTO", colleges: [], pastCompanies: ["Dropbox"], hometown: null, communities: [] },
  { id: "varun-sharma", companyId: "enterpret", name: "Varun Sharma", role: "Co-founder & CEO", colleges: [], pastCompanies: ["LinkedIn", "Amplitude", "Scale AI"], hometown: null, communities: [] },
  { id: "arnav-sharma", companyId: "enterpret", name: "Arnav Sharma", role: "Co-founder", colleges: [], pastCompanies: ["Uber"], hometown: null, communities: [] },
  { id: "rahul-sasi", companyId: "cloudsek", name: "Rahul Sasi", role: "Founder & CTO", colleges: [], pastCompanies: ["iSIGHT Partners"], hometown: null, communities: [] },
  // Batch added 2026-12-07
  { id: "pawan-kumar-chandana", companyId: "skyroot", name: "Pawan Kumar Chandana", role: "Co-founder & CEO", colleges: ["IIT Kharagpur"], pastCompanies: ["ISRO"], hometown: null, communities: [] },
  { id: "naga-bharath-daka", companyId: "skyroot", name: "Naga Bharath Daka", role: "Co-founder & COO", colleges: ["IIT Madras"], pastCompanies: ["ISRO"], hometown: null, communities: [] },
  { id: "jayant-paleti", companyId: "darwinbox", name: "Jayant Paleti", role: "Co-founder", colleges: ["IIT Madras"], pastCompanies: ["Deloitte", "Ernst & Young"], hometown: null, communities: ["Shaastra"] },
  { id: "rohit-chennamaneni", companyId: "darwinbox", name: "Rohit Chennamaneni", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "krish-subramanian", companyId: "chargebee", name: "Krish Subramanian", role: "Co-founder & CEO", colleges: [], pastCompanies: ["Cognizant"], hometown: null, communities: [] },
  { id: "rajaraman-santhanam", companyId: "chargebee", name: "Rajaraman Santhanam", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "asad-khan", companyId: "testmu", name: "Asad Khan", role: "Co-founder & CEO", colleges: [], pastCompanies: ["360logica"], hometown: null, communities: [] },
  { id: "jay-singh", companyId: "testmu", name: "Jay Singh", role: "Co-founder & Chief Customer Officer", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "krishna-depura", companyId: "mindtickle", name: "Krishna Depura", role: "Co-founder & CEO", colleges: [], pastCompanies: ["PubMatic", "Microsoft", "Tejas Networks", "Infinera"], hometown: null, communities: [] },
  { id: "karthik-venkateswaran", companyId: "zocket", name: "Karthik Venkateswaran", role: "Co-founder & CEO", colleges: [], pastCompanies: ["GoBumpr"], hometown: null, communities: [] },
  { id: "mukund-srivathsan", companyId: "zocket", name: "Mukund Srivathsan", role: "Co-founder", colleges: [], pastCompanies: ["GoBumpr"], hometown: null, communities: [] },
  { id: "nandha-kumar-ravi", companyId: "zocket", name: "Nandha Kumar Ravi", role: "Co-founder", colleges: [], pastCompanies: ["GoBumpr"], hometown: null, communities: [] },
  { id: "sundar-natesan", companyId: "zocket", name: "Sundar Natesan", role: "Co-founder", colleges: [], pastCompanies: ["GoBumpr"], hometown: null, communities: [] },
  { id: "vipin-raghavan", companyId: "haber", name: "Vipin Raghavan", role: "Co-founder & CEO", colleges: [], pastCompanies: ["Zynga", "UnitedHealthcare"], hometown: null, communities: [] },
  { id: "priya-venkat", companyId: "haber", name: "Priya Venkat", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "taranjeet-singh-bhamra", companyId: "agnext", name: "Taranjeet Singh Bhamra", role: "Founder & CEO", colleges: ["IIT Kharagpur", "IIM Calcutta"], pastCompanies: [], hometown: null, communities: [] },
  { id: "sparsh-kaur", companyId: "agnext", name: "Sparsh Kaur", role: "Founder & Chief of Staff", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "sanjay-varnwal", companyId: "spyne", name: "Sanjay Varnwal", role: "Co-founder & CEO", colleges: ["IIT Kharagpur"], pastCompanies: [], hometown: null, communities: [] },
  { id: "deepti-prasad", companyId: "spyne", name: "Deepti Prasad", role: "Co-founder", colleges: ["Delhi School of Economics"], pastCompanies: [], hometown: null, communities: [] },
  { id: "priyadarshi-mohapatra", companyId: "curebay", name: "Priyadarshi Mohapatra", role: "Founder & CEO", colleges: [], pastCompanies: ["Microsoft", "Titan"], hometown: null, communities: [] },
  { id: "shobhan-mahapatra", companyId: "curebay", name: "Shobhan Mahapatra", role: "Co-founder", colleges: ["NIT Rourkela", "XIM Bhubaneswar"], pastCompanies: ["Birlasoft"], hometown: null, communities: [] },
  { id: "sanjay-swain", companyId: "curebay", name: "Sanjay Swain", role: "Co-founder & CTO", colleges: [], pastCompanies: ["TCS", "Cisco", "TIBCO", "Nielsen", "NielsenIQ"], hometown: null, communities: [] },
];

// ---------- Facts: person ----------
// Every excerpt below was re-checked against the live page on 2026-12-06 and copied verbatim
// (whitespace and page furniture aside). Facts that no reachable source supported were removed.
const YC_SIGNOZ = "https://ycombinator.com/companies/signoz";
const TC_SIGNOZ = "https://techcrunch.com/2023/09/28/open-source-datadog-rival-signoz-lands-on-the-cloud-with-6-5m-investment";
f("person:pranay-prateek", "college", "IIT Madras", YC_SIGNOZ, "Co-founder at SigNoz, Open source DataDog. ex-Microsoft. IIT Madras alum");
f("person:pranay-prateek", "past_employer", "Microsoft", YC_SIGNOZ, "Co-founder at SigNoz, Open source DataDog. ex-Microsoft. IIT Madras alum");
f("person:pranay-prateek", "role", "Co-founder and CEO of SigNoz", TC_SIGNOZ, "SigNoz co-founder and CEO Pranay Prateek explained to TechCrunch.");
f("person:ankit-nayan", "college", "IIT Delhi", "https://dev.to/ankitnayan_33", "Education IIT Delhi Work Co-Founder at SigNoz");
f("person:ankit-nayan", "role", "Co-founder and CTO of SigNoz", TC_SIGNOZ, "SigNoz / founders Pranay Prateek (CEO) with Ankit Nayan (CTO)");

const PLANE_IST = "https://www.indianstartuptimes.com/startup-deep-dive/plane-deep-dive/";
f("person:vamsi-kurama", "role", "Co-founder and CEO of Plane", PLANE_IST, "Founded in November 2022 by brothers Vamsi (CEO) and Vihar (COO) Kurama.");
f("person:vihar-kurama", "role", "Co-founder and COO of Plane", PLANE_IST, "Founded in November 2022 by brothers Vamsi (CEO) and Vihar (COO) Kurama.");

const AIM_COMPOSIO = "https://analyticsindiamag.com/it-services/iit-bombay-duo-builds-platform-to-create-devin-like-ai-agents-effortlessly/";
const LSVP_COMPOSIO = "https://lsvp.com/stories/investing-in-composio-building-the-backbone-of-ai-agent-intelligence/";
f("person:soham-ganatra", "college", "IIT Bombay", AIM_COMPOSIO, "Vaidya and his 2017 IIT Bombay batchmate Soham Ganatra cofounded Composio in July 2023");
f("person:karan-vaidya", "college", "IIT Bombay", AIM_COMPOSIO, "Vaidya and his 2017 IIT Bombay batchmate Soham Ganatra cofounded Composio in July 2023");
f("person:soham-ganatra", "community", "Physics Olympiad camp", LSVP_COMPOSIO, "Their journey spans half their lives, first meeting at a Physics Olympiad camp to then becoming roommates at IIT Bombay.");
f("person:karan-vaidya", "community", "Physics Olympiad camp", LSVP_COMPOSIO, "Their journey spans half their lives, first meeting at a Physics Olympiad camp to then becoming roommates at IIT Bombay.");
f("person:soham-ganatra", "role", "Co-founder and CEO of Composio", "https://india.entrepreneur.com/news-and-trends/composio-raises-usd-25-mn-from-lightspeed-to-advance/494938", "said Soham Ganatra, CEO of Composio.");
f("person:karan-vaidya", "role", "Co-founder and CTO of Composio", "https://latent.space/wiki/karan-vaidya/", "Karan Vaidya is the co-founder and CTO of Composio, alongside co-founder Soham Ganatra.");

const APPSMITH_BREW = "https://morganperry.substack.com/p/devtools-brew-66-building-appsmith";
const SACRA_APPSMITH = "https://www.sacra.com/research/abhishek-nayak-appsmith-open-source-internal-tools";
f("person:abhishek-nayak", "college", "BITS Pilani", APPSMITH_BREW, "It wasn't until he attended BITS Pilani, a prestigious engineering college in India, that he discovered the broader potential of the Internet.");
f("person:abhishek-nayak", "past_employer", "Accel", SACRA_APPSMITH, "Pre-Appsmith, Arpit was working at CureFit, and I was an EIR at Accel Partners.");
f("person:abhishek-nayak", "notable", "Founded Gharpay, a cash-on-delivery service, before Appsmith", APPSMITH_BREW, "Abhishek's first venture was Gharpay, a cash-on-delivery service for e-commerce in India.");
f("person:arpit-mohan", "past_employer", "Gharpay", "https://www.infoq.com/fr/profile/Arpit-Mohan", "Arpit is a battle tested veteran of 2 startups (Gharpay & Clinknow).");
f("person:arpit-mohan", "past_employer", "CureFit", SACRA_APPSMITH, "Pre-Appsmith, Arpit was working at CureFit, and I was an EIR at Accel Partners.");
f("person:nikhil-nandagopal", "role", "Co-founder and CPO of Appsmith", "https://www.flagsmith.com/podcast/appsmith", "Interview with Nikhil Nandagopal: Co-Founder and CPO, Appsmith");

const LIYAS_DEV = "https://dev.to/liyasthomas/i-created-postwoman-an-online-open-source-api-request-builder-41md";
f("person:liyas-thomas", "location", "Built Hoppscotch out of Kerala", "https://venturebeat.com/business/how-hoppscotch-is-building-an-open-source-api-development-ecosystem", "Founded out of Kerala, India, in 2019 by Liyas Thomas");
f("person:liyas-thomas", "past_employer", "Zartek", LIYAS_DEV, "I joined Zartek, which is a start-up based in Kochi, Kerala where I work as a full-stack developer.");
f("person:liyas-thomas", "notable", "Created Hoppscotch, an open-source API development ecosystem", LIYAS_DEV, "I created Hoppscotch - Open source API development ecosystem");

const BOLNA_INC42 = "https://inc42.com/startups/how-bolna-ai-is-helping-enterprises-to-win-the-voice-ai-race/";
const BOLNA_YC = "https://www.ycombinator.com/companies/bolna-ai";
f("person:maitreya-wagh", "college", "IIT Delhi", BOLNA_INC42, "Founded in 2024 by IIT Delhi alumni Maitreya Wagh and Prateek Sachan");
f("person:prateek-sachan", "college", "IIT Delhi", BOLNA_INC42, "Founded in 2024 by IIT Delhi alumni Maitreya Wagh and Prateek Sachan");
for (const co of ["Zomato", "Tata 1mg", "BrowserStack", "Atlassian"])
  f("person:prateek-sachan", "past_employer", co, BOLNA_YC, "Prateek Sachan, Founder/CTO. Previously built and scaled Zomato, Tata 1MG, BrowserStack & Atlassian.");

const SARVAM_BT = "https://www.businesstoday.in/technology/news/story/meet-the-minds-behind-sarvam-ai-how-pratyush-kumar-and-vivek-raghavan-are-building-indias-sovereign-ai-stack-515472-2026-02-10";
const SARVAM_DIGIT = "https://www.digit.in/news/general/who-is-pratyush-kumar-how-sarvam-ai-is-outpacing-google-gemini-and-chatgpt-in-india-under-his-leadership.html";
f("person:pratyush-kumar", "college", "IIT Bombay", SARVAM_DIGIT, "Pratyush Kumar, IIT Bombay alum and ETH Zurich PhD, is leading Sarvam AI");
f("person:pratyush-kumar", "college", "ETH Zurich", SARVAM_DIGIT, "Pratyush Kumar, IIT Bombay alum and ETH Zurich PhD, is leading Sarvam AI");
f("person:pratyush-kumar", "past_employer", "Microsoft", SARVAM_BT, "His career spans deep research roles at IBM and Microsoft, along with academic stints at IIT Madras, where he also served as a faculty member.");
f("person:pratyush-kumar", "past_employer", "IBM", SARVAM_BT, "His career spans deep research roles at IBM and Microsoft, along with academic stints at IIT Madras, where he also served as a faculty member.");
f("person:pratyush-kumar", "community", "AI4Bharat", SARVAM_BT, "Kumar co-founded AI-focused ventures One Fourth Labs and AI4Bharat, both aimed at advancing Indian-language and applied AI research.");
f("person:vivek-raghavan", "college", "IIT Delhi", SARVAM_BT, "A graduate of IIT Delhi, Raghavan went on to earn a PhD in electrical and computer engineering from Carnegie Mellon University.");
f("person:vivek-raghavan", "college", "Carnegie Mellon University", SARVAM_BT, "A graduate of IIT Delhi, Raghavan went on to earn a PhD in electrical and computer engineering from Carnegie Mellon University.");
f("person:vivek-raghavan", "community", "AI4Bharat", "https://www.freepressjournal.in/business/who-is-vivek-raghavan-the-sarvam-ai-co-founder-named-among-times-100-most-influential-leaders-in-ai", "He also served as Chief Mentor at the Nilekani Centre at AI4Bharat, IIT Madras.");
f("person:vivek-raghavan", "notable", "Built parts of India's digital public infrastructure", "https://www.sarvam.ai/about-us", "Vivek brings experience building India's digital public infrastructure");

f("person:sudarshan-kamath", "college", "IIT Guwahati", "https://smallest.ai/author/sudarshan-kamath", "An IIT Guwahati graduate, he has spent over a decade building AI products and leads the company's overall vision and direction.");
f("person:akshat-mandloi", "college", "IIT Guwahati", "https://www.sierraventures.com/content/sierra-ventures-our-early-stage-investment-in-smallest-ai?hsLang=en", "Sudarshan and Akshat are exceptional AI researchers who were classmates at IIT Guwahati.");
f("person:sudarshan-kamath", "notable", "Bootstrapped Smallest.ai's first text-to-speech model from savings", "https://inc42.com/?p=546234", "As bootstrapped startup founders, Mandloi and Kamath worked out of bedrooms and cafes, using their savings to build their first proprietary text-to-speech model.");

const NTU = "https://www.ntu.edu.sg/alumni/alumni-stories-news/detail/ntu-bus-ride-led-to-global-data-company";
const ATLAN_PS = "https://atlan.com/authors/prukalpa-sankar.md";
f("person:prukalpa-sankar", "college", "NTU Singapore", NTU, "NTU alumni Prukalpa Sankar and Varun Banka turned a chance meeting on a bus in campus into SocialCops and later Atlan");
f("person:varun-banka", "college", "NTU Singapore", NTU, "NTU alumni Prukalpa Sankar and Varun Banka turned a chance meeting on a bus in campus into SocialCops and later Atlan");
f("person:prukalpa-sankar", "past_employer", "SocialCops", ATLAN_PS, "Before Atlan, Prukalpa and Varun Banka co-founded SocialCops in 2012");
f("person:varun-banka", "past_employer", "SocialCops", ATLAN_PS, "Before Atlan, Prukalpa and Varun Banka co-founded SocialCops in 2012");

const CLUESO_YC = "https://ycombinator.com/companies/clueso";
const CLUESO_YS = "https://yourstory.com/2025/01/yc-backed-startup-clueso-transfoms-raw-footage-instructional-videos";
f("person:akash-anand", "college", "IIT Madras", "https://yourstory.com/2026/10/agentic-video-startup-clueso-raises-series-a-funding", "Clueso, the agentic video platform for business founded by IIT Madras alumni, has raised $10 million");
f("person:akash-anand", "past_employer", "Desklamp", CLUESO_YS, "Their first startup, Desklamp, a note-sharing tool for students and researchers that they launched from college— IIT Madras —failed to monetise.");
f("person:neel-balar", "college", "IIT Madras", CLUESO_YC, "I'm Neel, CBO at Clueso. Prior to Clueso, I built and scaled a consumer note-taking app to 20K+ users while in college. I studied Engineering Design and Data Science at IIT Madras.");
f("person:neel-balar", "notable", "Scaled a consumer note-taking app to 20K+ users in college", CLUESO_YC, "Prior to Clueso, I built and scaled a consumer note-taking app to 20K+ users while in college.");
f("person:prajwal-prakash", "college", "IIT Madras", CLUESO_YC, "I'm a Bangalorean and a recent (2022) CS grad from IIT Madras where I graduated top of my batch.");
f("person:prajwal-prakash", "hometown", "Bengaluru", CLUESO_YC, "I'm a Bangalorean and a recent (2022) CS grad from IIT Madras where I graduated top of my batch.");
f("person:prajwal-prakash", "past_employer", "Adobe", CLUESO_YC, "working with nascent technologies (interned at Adobe AI, co-founded a quantum machine learning group in college)");
f("person:prajwal-prakash", "past_employer", "Desklamp", CLUESO_YC, "I've always loved building products (previously made Desklamp, a consumer notetaking app)");
f("person:prajwal-prakash", "role", "Co-founder and CTO of Clueso", CLUESO_YC, "I'm Prajwal, co-founder at CTO at Clueso.");

const PIPESHIFT_YC = "https://ycombinator.com/companies/pipeshift";
f("person:arko-c", "role", "Co-founder and CEO of Pipeshift", PIPESHIFT_YC, "Arko C, Founder/CEO. CEO @ Pipeshift.");
f("person:enrique-ferrao", "role", "Co-founder and CTO of Pipeshift", PIPESHIFT_YC, "Enrique Ferrao, Founder/CTO. CTO @ Pipeshift. Focused on squeezing out max LLM performance from GPUs");

const DODO_BLOG = "https://dodopayments.com/blogs/dodo-payments-raises-1-1m-to-simplify-global-payments";
f("person:rishabh-goel", "role", "Co-founder and CEO of Dodo Payments", DODO_BLOG, "Rishabh Goel, Co-Founder & CEO");
f("person:ayush-agarwal", "role", "Co-founder and CPTO of Dodo Payments", DODO_BLOG, "Ayush Agarwal, Co-founder & CPTO at Dodo Payments");
f("person:ayush-agarwal", "past_employer", "Tournafest", DODO_BLOG, "My co-founder, Ayush Agarwal was still running his previous startup, a platform for gamers, Tournafest.");

const SOUMYADEEP = "https://cypher.analyticsindiamag.com/speakers/soumyadeep-mukherjee";
f("person:soumyadeep-mukherjee", "past_employer", "Udaan", SOUMYADEEP, "Soumyadeep worked on logistics robotics for Udaan and AI-based cancer diagnosis tools for Morphle Labs, where he was a founding engineer.");
f("person:soumyadeep-mukherjee", "past_employer", "Morphle Labs", SOUMYADEEP, "Soumyadeep worked on logistics robotics for Udaan and AI-based cancer diagnosis tools for Morphle Labs, where he was a founding engineer.");
f("person:soumyadeep-mukherjee", "notable", "Forbes 30 Under 30 Asia, consumer technology, 2024", SOUMYADEEP, "He was recognised on Forbes' 30 Under 30 list for Asia consumer technology in 2024.");
f("person:lalith-gudipati", "past_employer", "Pocket FM", "https://techcrunch.com/2023/11/02/dashtoon/", "Before Dashtoon, Narain and Gudipati were on the founding team of Pocket FM");

const EXPONENT_INC42 = "https://inc42.com/?p=264970";
f("person:arun-vinayak", "past_employer", "Ather Energy", EXPONENT_INC42, "Exponent Energy is founded by Arun Vinayak, former chief product officer at Ather and Sanjay Byalal Jagannath, who was the hardware strategic sourcing & cell strategy lead");
f("person:sanjay-byalal", "past_employer", "Ather Energy", EXPONENT_INC42, "Exponent Energy is founded by Arun Vinayak, former chief product officer at Ather and Sanjay Byalal Jagannath, who was the hardware strategic sourcing & cell strategy lead");
f("person:arun-vinayak", "role", "Co-founder and CEO of Exponent Energy", "https://india.entrepreneur.com/news-and-trends/the-transformer-arun-vinayak-co-founder-and-ceo-exponent/469706", "The Transformer: Arun Vinayak, Co-founder and CEO, Exponent Energy");

const NEYSA_TC = "https://techcrunch.com/2024/10/21/indias-neysa-bags-30m-to-compete-with-global-ai-hyperscalers";
f("person:sharad-sanghi", "college", "IIT Bombay", "https://acr.iitbombay.org/?p=18392", "Sharad Sanghi, B. Tech., 1989, Electrical Engineering. Sharad Sanghi is the Founder & CEO of Neysa.");
f("person:sharad-sanghi", "past_employer", "Netmagic", NEYSA_TC, "Before founding Neysa with his former colleague Anindya Das in 2023, Sanghi spent over 27 years at his previous venture and data center provider, Netmagic");
f("person:anindya-das", "past_employer", "Netmagic", NEYSA_TC, "Before founding Neysa with his former colleague Anindya Das in 2023, Sanghi spent over 27 years at his previous venture and data center provider, Netmagic");
f("person:anindya-das", "role", "Co-founder of Neysa", "https://analyticsindiamag.com/ai-startups/neysa-rejects-the-ai-divide-as-it-takes-on-big-cloud-with-20000-gpus", "Sanghi co-founded Neysa in 2023 with Anindya Das.");

const GNANI = "https://india.entrepreneur.com/news-and-trends/gnaniai-raises-inr-68-cr-funding-led-by-aavishkaar-capital/503754";
f("person:ganesh-gopalan", "role", "Co-founder of Gnani.ai", GNANI, "Founded in 2016 by Ganesh Gopalan and Ananth Nagaraj, Gnani.ai develops a voice-first generative AI platform");
f("person:ananth-nagaraj", "role", "Co-founder of Gnani.ai", GNANI, "Founded in 2016 by Ganesh Gopalan and Ananth Nagaraj, Gnani.ai develops a voice-first generative AI platform");
f("person:ashutosh-singh", "role", "Co-founder and CEO of RevRag", "https://dealroom.co/news/162269-revrag-ai-raises-2-5m-seed-to-put-ai-relationship-managers-inside-lender/", "Founders Ashutosh Singh, Neeraj Gupta, and Pankaj Gupta started RevRag in 2023");

// Each Profound founder's employers come from a sentence about that founder alone, not the team's combined list.
const PROFOUND_INC42 = "https://inc42.com/buzz/ex-delhivery-cleartrip-execs-launch-profound-to-bring-ai-powered-professional-support-for-individuals/";
f("person:anuj-rathi", "past_employer", "Swiggy", PROFOUND_INC42, "Rathi led product and marketing at Jupiter and had a seven-year-long at Swiggy, scaling various initiatives like Instamart, Swiggy Labs, and Genie.");
f("person:anuj-rathi", "past_employer", "Jupiter", PROFOUND_INC42, "Rathi led product and marketing at Jupiter and had a seven-year-long at Swiggy, scaling various initiatives like Instamart, Swiggy Labs, and Genie.");
f("person:anuj-rathi", "past_employer", "Cleartrip", PROFOUND_INC42, "ex-Cleartrip chief business and growth officer Anuj Rathi");
for (const co of ["Delhivery", "Snapdeal", "Ola"])
  f("person:prashant-parashar", "past_employer", co, PROFOUND_INC42, "Parashar, the startup's CTO, has headed tech functions at startups like Delhivery, Snapdeal and Ola before he started up at Profound.");

// ---------- Facts: company ----------
f("company:signoz", "funding", "Raised $6.5M in September 2023 and launched SigNoz Cloud", TC_SIGNOZ, "Open source Datadog rival SigNoz lands on the cloud with $6.5M investment");
f("company:signoz", "hiring", "Hiring, including roles in India open to new grads", "https://www.ycombinator.com/companies/signoz/jobs", "Growth Engineer, Open Source. India / Remote (US). Any (new grads ok)");
f("company:signoz", "team_size", "38 employees", YC_SIGNOZ, "SigNoz has 38 employees based in San Francisco.");
f("company:plane", "hiring", "Hiring in Hyderabad and San Francisco", "https://plane.so/careers", "we are hiring in Hyderabad and San Francisco, across engineering, marketing, sales, and QA.");
f("company:plane", "product", "Became the top project-management repository on GitHub in under a year", "https://plane.so/blog/how-we-got-to-20k-github-stars", "How Plane, an open-source alternative to Jira, got to the #1 in project management on GitHub in less than a year");
f("company:composio", "funding", "Raised a $25M Series A led by Lightspeed in July 2025", "https://india.entrepreneur.com/news-and-trends/composio-raises-usd-25-mn-from-lightspeed-to-advance/494938", "Composio Raises USD 25 Mn from Lightspeed to Advance Learning Infrastructure for AI Agents");
f("company:appsmith", "funding", "Raised $41M to help enterprises build low-code custom apps", "https://inc42.com/?p=306069", "Appsmith Raises $41 Mn To Help Enterprises Build Low Code Custom Apps");
f("company:hoppscotch", "funding", "Raised a $3M seed led by OSS Capital with Automattic, December 2021", "https://www.indiehackers.com/product/postwoman/hoppscotch-raises-3m-in-seed-funding--Mrv9dsV3UZsbIDi2iWP", "OSS Capital is honored to partner with Liyas Thomas in leading the seed round for Hoppscotch, alongside Automattic");
f("company:bolna", "funding", "Raised a $6.3M seed led by General Catalyst in January 2026", "https://techcrunch.com/2026/01/20/bolna-nabs-6-3-million-from-general-catalyst-for-its-india-focused-voice-orchestration-platform/", "Bolna nabs $6.3M from General Catalyst for its India-focused voice orchestration platform");
f("company:bolna", "notable", "Was rejected by YC five times before joining the fall 2025 batch", "https://techcrunch.com/2026/01/20/bolna-nabs-6-3-million-from-general-catalyst-for-its-india-focused-voice-orchestration-platform/", "Y Combinator rejected the application from Bolna, a voice orchestration startup built by Maitreya Wagh and Prateek Sachan, five times before finally accepting it into the fall 2025 batch");
f("company:bolna", "team_size", "21 employees", BOLNA_YC, "Bolna AI has 21 employees based in Bengaluru.");
f("company:sarvam", "funding", "Raised $41M from Lightspeed, Peak XV and Khosla Ventures", "https://techcrunch.com/2023/12/06/indias-sarvam-ai-raises-41-million-from-lightspeed-khosla-peak-xv", "Five-month-old Indian AI startup Sarvam scores $41M funding … Peak XV and Khosla Ventures also participated in the Series A funding.");
f("company:smallest", "funding", "Raised a $13M Series A led by Seligman Ventures", "https://inc42.com/?p=566678", "Smallest.ai has raised $13 Mn (around ₹108 Cr) in its Series A funding round led by Seligman Ventures.");
f("company:smallest", "funding", "Raised an $8M seed led by Sierra Ventures in 2025", "https://entrackr.com/snippets/smallestai-raises-8-mn-in-seed-funding-led-by-sierra-ventures-10600511", "Smallest.ai raises $8 Mn in seed funding led by Sierra Ventures");
f("company:atlan", "founded", "Grew out of internal tools the founders built for their own teams", "https://techcrunch.com/2019/07/01/atlan-socialcops", "the duo wondered if the internal tools they built for their own teams to manage their projects could help data teams around the world?");
f("company:clueso", "funding", "Raised a $10M Series A led by Dharana Capital", "https://yourstory.com/2026/10/agentic-video-startup-clueso-raises-series-a-funding", "has raised $10 million in a Series A round of funding led by Dharana Capital, with Founders Future and Neotribe Ventures joining as new investors.");
f("company:clueso", "founded", "Started after the founders' first startup, Desklamp, failed to monetise", CLUESO_YS, "Their first startup, Desklamp, a note-sharing tool for students and researchers that they launched from college— IIT Madras —failed to monetise.");
f("company:clueso", "team_size", "25 employees", CLUESO_YC, "Clueso has 25 employees based in Bengaluru.");
f("company:pipeshift", "funding", "Raised a $2.5M seed led by Y Combinator and SenseAI Ventures", "https://india.entrepreneur.com/news-and-trends/ai-infrastructure-startup-pipeshift-raises-usd-25-mn/486057", "The seed round was led by Y Combinator and SenseAI Ventures");
f("company:pipeshift", "team_size", "10 employees", PIPESHIFT_YC, "Pipeshift has 10 employees based in San Francisco.");
f("company:dodo", "funding", "Raised a $1.1M pre-seed led by Antler, 9Unicorns and Venture Catalysts, February 2025", DODO_BLOG, "The investment was led by Antler, 9Unicorns, and Venture Catalysts");
f("company:dashtoon", "funding", "Raised a $5M seed for AI comic creation", "https://startupsmagazine.co.uk/article-dashtoon-secures-5m-bring-comic-creation-masses", "Dashtoon secures $5M to bring comic creation to the masses");
f("company:exponent", "funding", "Raised ₹200 crore co-led by 360 ONE Asset and TDK Ventures, June 2026", "https://businesstoday.in/technology/startups/story/exponent-energy-bags-rs-200-crore-funding-as-it-pivots-from-charging-startup-to-energy-company-535902-2026-06-10", "Exponent Energy bags Rs 200 crore funding as it pivots from charging startup to energy company");
f("company:neysa", "funding", "Raised $30M in October 2024 after a $20M seed", NEYSA_TC, "Neysa has raised $30 million in an all-equity Series A round … This follows up the startup's $20 million seed round earlier this year.");
f("company:gnani", "funding", "Raised ₹68 crore led by Aavishkaar Capital", GNANI, "Gnani.ai Raises INR 68 Cr Funding Led by Aavishkaar Capital");
f("company:revrag", "funding", "Raised a $2.5M seed for AI relationship managers in lending apps", "https://dealroom.co/news/162269-revrag-ai-raises-2-5m-seed-to-put-ai-relationship-managers-inside-lender/", "RevRag.AI raises $2.5M seed to put AI relationship managers inside lenders' apps");
f("company:profound", "funding", "Raised a $1.5M seed; angels include Razorpay CEO Harshil Mathur", "https://india.entrepreneur.com/business-news/former-swiggy-and-zomato-leaders-launch-profound", "The seed round saw participation from technology founders and entrepreneurs including Sriharsha Majety, CEO of Swiggy; … Harshil Mathur, CEO of Razorpay");

// Append new facts so citations in existing students' saved drafts retain their IDs.
f("person:amit-rg", "role", "Co-founder of Richpanel", "https://surge.peakxv.com/companies/richpanel", "Richpanel was founded in January 2019 by Amit RG and GDJ Dorai");
f("company:richpanel", "hiring", "Lists a lead backend engineering role in Bengaluru", "https://www.richpanel.com/careers", "Lead Backend Engineer Location Bengaluru, IN Department Engineering");
f("company:richpanel", "team_size", "The engineering listing describes a team of 20", "https://www.richpanel.com/careers/distinguished-full-stack-engineer", "Team of 20 people.");
f("company:richpanel", "funding", "Seed funding from Surge", "https://inc42.com/company/richpanel/funding/", "Seed - Richpanel | Surge");
f("company:richpanel", "product", "Lets customer experience teams test their agents before deployment", "https://www.richpanel.com/company/about", "Your CX team authors the test cases. Every regression is visible, and every change can be checked before it reaches customers.");

const ROCKETLANE_INTERVIEW = "https://blog.rocketlane.com/press/ai-in-psa";
f("person:srikrishnan-ganesan", "role", "Co-founder and CEO of Rocketlane", "https://blog.rocketlane.com/press/customer-onboarding-innovator-rocketlane-closes-18-million-series-a-funding-round", "Rocketlane CEO & Co-founder, Srikrishnan Ganesan");
f("person:srikrishnan-ganesan", "college", "IIM Bangalore", ROCKETLANE_INTERVIEW, "IIM Bangalore from 2005 to 2007");
f("person:srikrishnan-ganesan", "past_employer", "Freshworks", ROCKETLANE_INTERVIEW, "Inspired by the success and impact I saw at Freshworks, I started Rocketlane in 2020");
f("company:rocketlane", "hiring", "Lists an on-site Lead - Fullstack engineering role in Chennai", "https://careers.kula.ai/rocketlane/51310-lead-fullstack?jobs=true", "Lead - Fullstack … Work type: Full time · Department: Engineering · Workplace: On-Site … Chennai, Tamil Nadu, India");
f("company:rocketlane", "funding", "Announced a $24 million Series B in June 2024", "https://www.rocketlane.com/blogs/series-b", "we are thrilled to announce our Series B funding of $24 million");

// ---------- Batch added 2026-12-06 ----------
// Excerpts copied from the live pages on 2026-12-06. A college or employer is recorded only when the sentence names that founder.
const TC_TF_2022 = "https://techcrunch.com/2022/09/19/meta-alumni-startup-truefoundry-seed-funding-sequoia-surge-machine-learning/";
const TC_TF_2025 = "https://techcrunch.com/2025/02/06/intel-capital-fuels-truefoundrys-19m-funding-to-help-boost-ai-deployments-at-scale/";
const TF_CAREERS = "https://www.truefoundry.com/careers";
const TF_BATCH = "He founded TrueFoundry in June 2021, along with his IIT Kharagpur batchmates Anuraag Gutgutia and Abhishek Choudhary.";
for (const id of ["nikunj-bajaj", "anuraag-gutgutia", "abhishek-choudhary"] as const)
  f(`person:${id}`, "college", "IIT Kharagpur", TC_TF_2022, TF_BATCH);
f("person:nikunj-bajaj", "role", "Co-founder and CEO of TrueFoundry", TC_TF_2022, "co-founder and CEO of TrueFoundry");
f("person:nikunj-bajaj", "past_employer", "Meta", TC_TF_2022, "Bajaj worked as an ML tech lead at Meta");
f("person:abhishek-choudhary", "role", "Co-founder and CTO of TrueFoundry", TC_TF_2022, "Choudhary, who serves as CTO at TrueFoundry, also worked at Meta as a software engineer");
f("person:abhishek-choudhary", "past_employer", "Meta", TC_TF_2022, "Choudhary, who serves as CTO at TrueFoundry, also worked at Meta as a software engineer");
f("person:anuraag-gutgutia", "role", "Co-founder and COO of TrueFoundry", TF_CAREERS, "COO, Co-Founder");
f("person:anuraag-gutgutia", "past_employer", "WorldQuant", TF_CAREERS, "Anuraag served as Vice President of Portfolio Management at WorldQuant");
f("company:truefoundry", "funding", "Raised $19M led by Intel Capital, February 2025", TC_TF_2025, "has raised $19 million in fresh investment led by Intel Capital.");
f("company:truefoundry", "location", "Team of 45 based in India at the time of the 2025 round", TC_TF_2025, "expand the team from 45 members based in India to go-to-market positions in the U.S.");
f("company:truefoundry", "hiring", "Hiring across functions, with an office in Bengaluru", TF_CAREERS, "Choose to work remotely or from our vibrant offices in San Jose and Bengaluru.");

const TC_HEVO = "https://techcrunch.com/?p=2023230";
const YS_HEVO = "https://yourstory.com/2019/10/funding-hevo-data-sequoia-capital-chiratae-ventures-startup";
f("person:manish-jethani", "role", "Co-founder and CEO of Hevo Data", TC_HEVO, "Hevo was founded in 2017 by chief executive officer Manish Jethani and chief technology officer Sourabh Agarwal.");
f("person:sourabh-agarwal", "role", "Co-founder and CTO of Hevo Data", TC_HEVO, "Hevo was founded in 2017 by chief executive officer Manish Jethani and chief technology officer Sourabh Agarwal.");
f("person:manish-jethani", "notable", "Founded SpoonJoy, which Grofers acquired, before Hevo", YS_HEVO, "Manish, an IIT graduate, is a second-time entrepreneur who previously founded SpoonJoy, which was acquired by Grofers.");
for (const co of ["Flipkart", "Myntra", "Grofers"])
  f("person:sourabh-agarwal", "past_employer", co, YS_HEVO, "Sourabh, also an IIT alumni, has played key roles in the technology team at Flipkart, Myntra and Grofers.");
f("company:hevo", "funding", "Raised an $8M Series A led by Qualgro, July 2020", TC_HEVO, "has raised an $8 million Series A round led by Singapore-based venture capital firm Qualgro");
f("company:hevo", "hiring", "Lists engineering roles in Bengaluru, including a staff software engineer", "https://hevodata.com/careers/", "Staff Software Engineer");

const TC_SIMPLISMART = "https://techcrunch.com/2026/10/27/nvidia-backs-indian-startup-helping-companies-run-ai-models-with-fewer-gpus";
const YS_SIMPLISMART = "https://yourstory.com/2024/10/simplismart-bags-7-million-series-a-funding-round-led-by-accel";
for (const id of ["amritanshu-jain", "devansh-ghatak"] as const)
  f(`person:${id}`, "college", "BITS Pilani", TC_SIMPLISMART, "The two met while studying at BITS Pilani, and the startup now employs 58 people, Jain said.");
f("person:amritanshu-jain", "past_employer", "Oracle", TC_SIMPLISMART, "Founded in 2022 by former Oracle engineer Jain and former Google engineer Devansh Ghatak");
f("person:devansh-ghatak", "past_employer", "Google", TC_SIMPLISMART, "Founded in 2022 by former Oracle engineer Jain and former Google engineer Devansh Ghatak");
f("person:amritanshu-jain", "role", "Co-founder and CEO of Simplismart", TC_SIMPLISMART, "co-founder and CEO of Simplismart");
f("person:devansh-ghatak", "role", "Co-founder of Simplismart", YS_SIMPLISMART, "Founded by Amritanshu Jain and Devansh Ghatak in 2022");
f("company:simplismart", "funding", "Raised a $14M Series B with Nvidia's backing, October 2026", TC_SIMPLISMART, "Nvidia has backed Indian startup Simplismart in a $14 million funding round");
f("company:simplismart", "team_size", "58 employees", TC_SIMPLISMART, "The two met while studying at BITS Pilani, and the startup now employs 58 people, Jain said.");
f("company:simplismart", "location", "Based in Bengaluru", TC_SIMPLISMART, "The Bengaluru-based startup offers companies a way to deploy and run AI models");

const IIITH_SCALER = "https://blogs.iiit.ac.in/scaler/";
for (const id of ["abhimanyu-saxena", "anshuman-singh"] as const) {
  f(`person:${id}`, "college", "IIIT Hyderabad", IIITH_SCALER, "This sure holds true for IIITH alumni Anshuman Singh and Abhimanyu Saxena.");
  f(`person:${id}`, "role", "Co-founder of InterviewBit and Scaler", IIITH_SCALER, "From batchmates in 2010 to startup founders of InterviewBit & Scaler Academy");
}
f("person:anshuman-singh", "past_employer", "Meta", IIITH_SCALER, "Anshuman was hired by Facebook.");
f("person:abhimanyu-saxena", "notable", "Built Daksh, a home automation prototype, with batchmates at IIIT Hyderabad", IIITH_SCALER, "The duo, along with another batchmate Jayraj Bhattacharya, built Daksh, a home automation system prototype.");
f("company:scaler", "founded", "Launched InterviewBit in 2015 before Scaler", IIITH_SCALER, "Intending to bridge the gap between talent and company fit, they launched InterviewBit in 2015.");

const TC_SPRINTO = "https://techcrunch.com/2024/04/09/sprinto-funding-security-compliance-management/";
const SO_SPRINTO = "https://standout.work/companies/sprinto";
f("person:girish-redekar", "college", "IIT Madras", SO_SPRINTO, "IIT Madras alumnus and 2x founder with a background in B2B SaaS.");
f("person:raghuveer-kancherla", "college", "IIT Madras", SO_SPRINTO, "IIT Madras alumnus and 2x founder with a background in engineering and consulting (Genpact, ZS Associates).");
for (const co of ["Genpact", "ZS Associates"])
  f("person:raghuveer-kancherla", "past_employer", co, SO_SPRINTO, "IIT Madras alumnus and 2x founder with a background in engineering and consulting (Genpact, ZS Associates).");
f("person:girish-redekar", "role", "Co-founder of Sprinto", TC_SPRINTO, "Sprinto’s co-founder, Girish Redekar, told TechCrunch.");
for (const id of ["girish-redekar", "raghuveer-kancherla"] as const)
  f(`person:${id}`, "notable", "Co-founded Recruiterbox, acquired by Turn/River Capital in 2018", TC_SPRINTO, "Redekar founded Sprinto with Raghuveer Kancherla after their startup Recruiterbox was acquired by the private-equity firm Turn/River Capital in 2018.");
f("company:sprinto", "funding", "Raised a $20M Series B led by Accel, April 2024", TC_SPRINTO, "has raised a $20 million Series B round");
f("company:sprinto", "hiring", "Lists a senior staff engineering role, remote in India or Bengaluru", "https://jobs.lever.co/Sprinto", "Remote (India) / Bengaluru");

const YS_CASHFREE = "https://yourstory.com/2021/01/product-roadmap-hyperlocal-digital-payment-cashfree-fintech-startup";
const KR_CASHFREE = "https://kr-asia.com/cashfree-is-making-life-easier-for-online-companies-in-india-startup-stories";
f("person:akash-sinha", "college", "IIIT Hyderabad", YS_CASHFREE, "IIIT Hyderabad graduate Akash Sinha");
f("person:reeju-datta", "college", "IIT Kharagpur", YS_CASHFREE, "IIT Kharagpur alumnus Reeju Datta");
f("person:akash-sinha", "role", "Co-founder of Cashfree", KR_CASHFREE, "Akash Sinha, co-founder of Cashfree");
f("company:cashfree", "founded", "Launched in September 2015", KR_CASHFREE, "they quit their respective jobs and launched Cashfree in September 2015.");
f("company:cashfree", "team_size", "About 700 people across Bengaluru, Mumbai and Gurgaon", "https://www.cashfree.com/careers/", "700 Cashiens across 3 offices: Bengaluru, Mumbai, Gurgaon");
f("company:cashfree", "hiring", "Lists an engineering manager role in Bengaluru on its YC job board", "https://www.ycombinator.com/companies/cashfree-payments", "Bengaluru / Remote (US)");

const AIM_HASURA = "https://analyticsindiamag.com/ai-news-updates/nexus-venture-partners-backed-hasura-raises-25mn-series-b-funding";
const ENT_HASURA = "https://india.entrepreneur.com/en-in/technology/revolutionising-access-to-instant-and-secure-data/363824";
f("person:tanmai-gopal", "college", "IIT Madras", "https://acr.iitm.ac.in/shri-tanmai-gopal-dd-cs-12-head-engineering-co-founder-hasura-core-tech-startup/", "He holds a Bachelors cum Masters degree from IIT Madras in CSE.");
f("person:tanmai-gopal", "role", "Co-founder and CEO of Hasura", AIM_HASURA, "Hasura co-founder and CEO Tanmai Gopal");
f("person:rajoshi-ghosh", "role", "Co-founder and COO of Hasura", ENT_HASURA, "says the co-founder and COO Ghosh.");
f("company:hasura", "founded", "Founded in 2017 by Rajoshi Ghosh and Tanmai Gopal", ENT_HASURA, "In 2017, Ghosh and Gopal founded their current (and Ghosh's third) venture Hasura");
f("company:hasura", "funding", "Raised a $25M Series B, September 2020", AIM_HASURA, "has made an announcement of raising $25 million in Series B funding");

const YC_NANONETS = "https://www.ycombinator.com/companies/nanonets";
const YS_NANONETS = "https://yourstory.com/2022/02/startup-funding-nanonets-10m-elevation-capital-global-enterprises-automate-document-workflows";
f("person:sarthak-jain", "college", "IIT Gandhinagar", "https://mjf.world/portfolio/sarthak-jain/", "Sarthak is a graduate in Electrical Engineering from IIT Gandhinagar (Gold Medalist).");
for (const id of ["sarthak-jain", "prathamesh-juvatkar"] as const)
  f(`person:${id}`, "role", "Co-founder of Nanonets", YS_NANONETS, "Sarthak Jain and Prathamesh Juvatkar founded Nanonets to leverage AI to make workflow automation easier for businesses.");
f("company:nanonets", "funding", "Raised a $10M Series A led by Elevation Capital, February 2022", YS_NANONETS, "raised $10 million in a Series A round led by Elevation Capital");
f("company:nanonets", "team_size", "102 people on its YC profile", YC_NANONETS, "Team Size:102");
f("company:nanonets", "hiring", "Lists a senior deep learning engineering role in Bengaluru", "https://www.ycombinator.com/companies/nanonets/jobs", "Bengaluru, KA, IN / Bengaluru, Karnataka, IN");

const TC_EMERGENT_2026 = "https://techcrunch.com/2026/07/15/indian-ai-coding-startup-emergent-becomes-a-unicorn-just-over-a-year-after-launch/";
const TC_EMERGENT_2025 = "https://techcrunch.com/2025/09/24/emergent-raises-23m-from-lightspeed-to-let-consumers-build-apps/";
f("person:mukund-jha", "role", "Co-founder and CEO of Emergent", TC_EMERGENT_2026, "Emergent co-founder and chief executive Mukund Jha");
f("person:madhav-jha", "role", "Co-founder and CTO of Emergent", TC_EMERGENT_2026, "Jha started Emergent with his brother Madhav Jha (CTO) in June last year.");
f("person:mukund-jha", "past_employer", "Dunzo", TC_EMERGENT_2025, "Mukund, who was CTO at Google-backed quick commerce startup Dunzo in India");
f("person:madhav-jha", "past_employer", "Dropbox", TC_EMERGENT_2025, "with his brother Madhav, who worked at Dropbox.");
f("company:emergent", "funding", "Raised a $130M Series C at a $1.5B valuation, July 2026", TC_EMERGENT_2026, "has raised $130 million in a Series C funding round at a $1.5 billion post-money valuation");
f("company:emergent", "team_size", "About 200 employees, most in Bengaluru", TC_EMERGENT_2026, "Emergent has about 200 employees, most of whom work in Bengaluru, with a handful in San Francisco.");
f("company:emergent", "hiring", "Lists a frontend engineering role in Bangalore open to new graduates", "https://www.ycombinator.com/companies/emergent/jobs", "Senior Software Engineer - Frontend");

const YS_ENTERPRET = "https://yourstory.com/2024/12/ai-startup-enterpret-raises-208-million-series-a-canaan-partners";
f("person:varun-sharma", "role", "Co-founder and CEO of Enterpret", YS_ENTERPRET, "Varun Sharma, Co-Founder and CEO of Enterpret");
f("person:arnav-sharma", "role", "Co-founder of Enterpret", YS_ENTERPRET, "Founded in 2020 by brothers Varun Sharma and Arnav Sharma");
for (const co of ["LinkedIn", "Amplitude", "Scale AI"])
  f("person:varun-sharma", "past_employer", co, YS_ENTERPRET, "Varun began his career as a Customer Success Manager at LinkedIn, Amplitude, and Scale AI");
f("person:arnav-sharma", "past_employer", "Uber", YS_ENTERPRET, "Arnav was a computational linguistics researcher and Engineering Lead at Uber");
f("company:enterpret", "funding", "Raised a $20.8M Series A led by Canaan Partners, December 2024", YS_ENTERPRET, "has raised $20.8 million in Series A funding spearheaded by Canaan Partners");
f("company:enterpret", "hiring", "Lists an onsite backend software engineering internship in Bengaluru", "https://job-boards.greenhouse.io/enterpret", "[Backend, Onsite] Software Engineering Intern");

const CLOUDSEK_ABOUT = "https://www.cloudsek.com/about-us";
f("person:rahul-sasi", "role", "Founder and CTO of CloudSEK", CLOUDSEK_ABOUT, "Rahul Sasi, the Founder and CTO of CloudSEK");
f("person:rahul-sasi", "past_employer", "iSIGHT Partners", "https://www.onmanorama.com/news/business/2026/02/02/us-visa-denied-kerala-b-tech-dropout-cybersecurity-state-connecticut-rahul-sasi-cloudsek.html", "Rahul secured a cybersecurity internship with US-based iSIGHT Partners");
f("company:cloudsek", "funding", "Raised $19M across Series A2 and B1, May 2025", CLOUDSEK_ABOUT, "In May 2025, CloudSEK raised $19 million across its Series A2 and B1 rounds");
f("company:cloudsek", "hiring", "Lists a frontend SDE internship in Bengaluru", "https://job-boards.greenhouse.io/cloudsek", "SDE Intern - Frontend");


// ---------- Batch added 2026-12-07 (outside Bengaluru) ----------
const SKYROOT_ABOUT = "https://www.skyroot.in/about-skyroot";
const OUTLOOK_SKYROOT = "https://www.outlookbusiness.com/news/pawan-chandana-the-iit-graduate-who-left-isro-to-build-indias-first-private-orbital-rocket";
const IBT_SKYROOT = "https://www.ibtimes.co.in/pawan-chandana-bharath-daka-duo-behind-indias-historic-vikram-1-mission-903977";
f("person:pawan-kumar-chandana", "role", "Co-founder and CEO of Skyroot Aerospace", SKYROOT_ABOUT, "Pawan Kumar Chandana Co-Founder & CEO");
f("person:pawan-kumar-chandana", "college", "IIT Kharagpur", OUTLOOK_SKYROOT, "enrolled at IIT Kharagpur in 2007, completing a dual BTech-MTech in Mechanical Engineering");
f("person:pawan-kumar-chandana", "past_employer", "ISRO", OUTLOOK_SKYROOT, "in 2012, Chandana joined ISRO straight out of college at a modest salary.");
f("person:naga-bharath-daka", "role", "Co-founder and COO of Skyroot Aerospace", SKYROOT_ABOUT, "Naga Bharath Daka Co-Founder & COO");
f("person:naga-bharath-daka", "college", "IIT Madras", IBT_SKYROOT, "An alumnus of the Indian Institute of Technology (IIT) Madras, Daka holds a master's degree in Microelectronics and VLSI Design.");
f("person:naga-bharath-daka", "past_employer", "ISRO", OUTLOOK_SKYROOT, "In June 2018, Chandana and fellow ISRO engineer Naga Bharath Daka formally co-founded Skyroot Aerospace in Hyderabad.");
f("company:skyroot", "location", "Hyderabad", IBT_SKYROOT, "Former ISRO scientists Pawan Kumar Chandana and Naga Bharath Daka founded Hyderabad-based Skyroot Aerospace in 2018");
f("company:skyroot", "hiring", "Hiring across engineering, operations and business", "https://www.skyroot.in/careers", "We're seeking exceptional talent across engineering, operations, and business functions who share our mission to open space for all.");

const IITM_JAYANT = "https://acr.iitm.ac.in/latestyaas/shri-jayant-paleti/";
f("person:jayant-paleti", "college", "IIT Madras", IITM_JAYANT, "in Biotechnology from the Indian Institute of Technology Madras in 2007");
f("person:jayant-paleti", "community", "Shaastra", IITM_JAYANT, "where he was actively engaged in campus life as Literary Secretary, a coordinator of Shaastra");
f("person:jayant-paleti", "past_employer", "Deloitte", IITM_JAYANT, "Before co-founding Darwinbox, Shri Jayant built a strong foundation in finance and strategy through roles at Modelytics, Deloitte, and Ernst and Young");
f("person:jayant-paleti", "past_employer", "Ernst & Young", IITM_JAYANT, "Before co-founding Darwinbox, Shri Jayant built a strong foundation in finance and strategy through roles at Modelytics, Deloitte, and Ernst and Young");
f("person:jayant-paleti", "role", "Co-founder of Darwinbox", IITM_JAYANT, "In 2015, Shri Jayant co-founded Darwinbox, a cloud-based HR technology platform");
f("person:rohit-chennamaneni", "role", "Co-founder of Darwinbox", "https://india.entrepreneur.com/en-in/growth-strategies/the-talent-provider/441827", "Rohit Chennamaneni , Co-founder, of Darwinbox states");
f("company:darwinbox", "location", "Hyderabad", "https://inc42.com/startups/darwinbox-growth-story/", "While we were based out of Hyderabad, we also studied the HRtech market in India");

const ENT_CHARGEBEE = "https://india.entrepreneur.com/news-and-trends/how-1-ex-cognizant-and-3-former-zoho-employees-went-on-to/371734";
f("person:krish-subramanian", "role", "Co-founder and CEO of Chargebee", "https://www.chargebee.com/company/", "Krish Subramanian, CEO & Co-founder at Chargebee");
f("person:krish-subramanian", "past_employer", "Cognizant", ENT_CHARGEBEE, "Back then, Subramanian was working with Cognizant");
f("person:rajaraman-santhanam", "role", "Co-founder of Chargebee", ENT_CHARGEBEE, "said Rajaraman Santhanam, chief operating officer and co-founder of one of India’s latest entrants to the Unicorn club, Chargebee.");
f("company:chargebee", "founded", "Founded in Chennai in 2011", "https://research.contrary.com/company/chargebee", "Chargebee was founded in 2011 in the southern Indian city of Chennai by four friends");

const TESTMU_ABOUT = "https://www.testmuai.com/about/";
f("person:asad-khan", "role", "Co-founder and CEO of TestMu AI (formerly LambdaTest)", TESTMU_ABOUT, "Asad Khan is the Co-Founder and CEO of TestMu AI.");
f("person:asad-khan", "past_employer", "360logica", TESTMU_ABOUT, "Asad Khan is the Co-Founder and CEO of TestMu AI. He previously co-founded 360logica, a software testing company acquired by Saksoft.");
f("person:jay-singh", "role", "Co-founder and Chief Customer Officer of TestMu AI", TESTMU_ABOUT, "Jay Singh Co-Founder & Chief Customer Officer");
f("company:testmu", "location", "Offices in Noida and Bengaluru", TESTMU_ABOUT, "It also has a second San Francisco office and offices in Noida and Bengaluru in India, and in Dubai.");
f("company:testmu", "founded", "Founded in 2017 as LambdaTest", TESTMU_ABOUT, "TestMu AI, then LambdaTest, was founded in 2017 by Asad Khan, Jay Singh, Mayank Bhola and Mudit Singh.");

const MT_KRISHNA = "https://www.mindtickle.com/leadership/krishna-depura/";
f("person:krishna-depura", "role", "Co-founder and CEO of Mindtickle", MT_KRISHNA, "Krishna, as the CEO and co-founder, has been setting the vision and direction for the company.");
f("person:krishna-depura", "past_employer", "PubMatic", MT_KRISHNA, "Prior to founding Mindtickle, Krishna most recently was the Director of Product Management at PubMatic.");
f("person:krishna-depura", "past_employer", "Microsoft", MT_KRISHNA, "Additionally, Krishna has also worked with leading companies and startups, including Microsoft, Tejas Networks and Infinera.");
f("person:krishna-depura", "past_employer", "Tejas Networks", MT_KRISHNA, "Additionally, Krishna has also worked with leading companies and startups, including Microsoft, Tejas Networks and Infinera.");
f("person:krishna-depura", "past_employer", "Infinera", MT_KRISHNA, "Additionally, Krishna has also worked with leading companies and startups, including Microsoft, Tejas Networks and Infinera.");
f("company:mindtickle", "location", "Pune and San Francisco", "https://india.entrepreneur.com/news-and-trends/three-pivots-and-a-billion-dollar-valuation-later/417448", "Initially, the Pune and San Francisco-based company played a lot in the mid-market");

// ---------- 7 December recruiter CSV discovery batch ----------
const CSV_CHECKED = "2026-12-07";
const ZOCKET_ABOUT = "https://www.zocket.com/about";
const ZOCKET_KALAARI = "https://kalaari.com/insights-from-the-frontlines/why-we-invested-in-zocket";
const ZOCKET_FOUNDERS = "https://inc42.com/company/zocket/people/";
const ZOCKET_GOBUMPR = "Karthik, Nandha, Sundar, and Mukund are seasoned 2x founders, having successfully exited their previous venture, GoBumpr.";
f("company:zocket", "location", "Engineering hub in Chennai", ZOCKET_ABOUT, "Chennai Engineering and AI hub. Where the platform is built", CSV_CHECKED);
f("company:zocket", "product", "Builds Bacon to generate ad creatives for brands", ZOCKET_ABOUT, "Bacon, our creative engine, learns your brand from a single URL.", CSV_CHECKED);
f("company:zocket", "funding", "Raised a $3M seed round in March 2022", "https://www.vccircle.com/kalaari-leads-3-mn-bet-on-one-year-old-saas-firm-zocket", "raised seed funding of $3 million", CSV_CHECKED);
f("person:karthik-venkateswaran", "role", "Co-founder and CEO of Zocket", ZOCKET_KALAARI, "Karthik Venkateswaran, Co-Founder and CEO at Zocket", CSV_CHECKED);
f("person:mukund-srivathsan", "role", "Co-founder of Zocket", ZOCKET_FOUNDERS, "Mukund Srivathsan Founder", CSV_CHECKED);
f("person:nandha-kumar-ravi", "role", "Co-founder of Zocket", ZOCKET_FOUNDERS, "Nandha Kumar Ravi Founder", CSV_CHECKED);
f("person:sundar-natesan", "role", "Co-founder of Zocket", ZOCKET_FOUNDERS, "Sundar Natesan Founder", CSV_CHECKED);
f("person:karthik-venkateswaran", "past_employer", "GoBumpr", ZOCKET_KALAARI, ZOCKET_GOBUMPR, CSV_CHECKED);
f("person:mukund-srivathsan", "past_employer", "GoBumpr", ZOCKET_KALAARI, ZOCKET_GOBUMPR, CSV_CHECKED);
f("person:nandha-kumar-ravi", "past_employer", "GoBumpr", ZOCKET_KALAARI, ZOCKET_GOBUMPR, CSV_CHECKED);
f("person:sundar-natesan", "past_employer", "GoBumpr", ZOCKET_KALAARI, ZOCKET_GOBUMPR, CSV_CHECKED);

const HABER_ACCEL = "https://www.accel.com/companies/haber";
const HABER_TOI = "https://timesofindia.indiatimes.com/city/pune/how-a-pune-startup-is-using-ai-to-rewrite-the-rules-of-green-chemistry/articleshow/126253939.cms";
const HABER_EXPERIENCE = "Raghavan, a former engineer at Zynga and United Healthcare";
f("company:haber", "location", "Pune", HABER_TOI, "Haber opened an AI Green Chemistry Lab at its Pune campus", CSV_CHECKED);
f("company:haber", "product", "Uses AI to automate industrial processes", HABER_ACCEL, "AI-driven automation to maximize efficiency & output in process industries", CSV_CHECKED);
f("company:haber", "funding", "Raised $44M in Series C equity and debt in December 2024", "https://www.financialexpress.com/business/sme-industrial-ai-startup-haber-raises-44-million-from-creaegis-beenext-accel-3689427/", "a mix of $38 million in equity and $6 million in debt", CSV_CHECKED);
f("person:vipin-raghavan", "role", "Co-founder and CEO of Haber", "https://www.tiepune.org/in-sync-edition-1/", "Vipin Raghavan Co-founder and CEO at Haber", CSV_CHECKED);
f("person:vipin-raghavan", "past_employer", "Zynga", HABER_TOI, HABER_EXPERIENCE, CSV_CHECKED);
f("person:vipin-raghavan", "past_employer", "UnitedHealthcare", HABER_TOI, HABER_EXPERIENCE, CSV_CHECKED);
f("person:priya-venkat", "role", "Co-founder of Haber", HABER_ACCEL, "Founders Priya Venkat", CSV_CHECKED);

const AGNEXT_ABOUT = "https://agnext.com/about";
const AGNEXT_FOUNDER = "https://www.weforum.org/people/taranjeet-bhamra/";
f("company:agnext", "location", "Office in Mohali, Punjab", AGNEXT_ABOUT, "Mohali, Punjab", CSV_CHECKED);
f("company:agnext", "product", "Uses AI and diagnostics to measure food quality", AGNEXT_ABOUT, "a food intelligence platform combining diagnostics, AI, and automation", CSV_CHECKED);
f("company:agnext", "funding", "The Hashgraph Group announced an investment in April 2025", "https://www.prnewswire.com/news-releases/the-hashgraph-group-invests-in-agnext-technologies-pioneering-ai-driven-agricultural-solutions-on-hedera-302422071.html", "The Hashgraph Group Invests in AgNext Technologies", CSV_CHECKED);
f("person:taranjeet-singh-bhamra", "role", "Founder and CEO of AgNext", AGNEXT_FOUNDER, "Taranjeet Singh Bhamra is the Founder & CEO of AgNext Technologies", CSV_CHECKED);
f("person:taranjeet-singh-bhamra", "college", "IIT Kharagpur", AGNEXT_FOUNDER, "A graduate of IIT Kharagpur and IIM Calcutta", CSV_CHECKED);
f("person:taranjeet-singh-bhamra", "college", "IIM Calcutta", AGNEXT_FOUNDER, "A graduate of IIT Kharagpur and IIM Calcutta", CSV_CHECKED);
f("person:sparsh-kaur", "role", "Founder and Chief of Staff at AgNext", AGNEXT_ABOUT, "Sparsh Kaur Founder & Chief of Staff", CSV_CHECKED);

const SPYNE_VERTEX = "https://vertexholdings.com/news/vertex-ventures-sea-india-leads-spyne-s-usd-16m-series-a-round/";
f("company:spyne", "location", "Gurugram", "https://careers.spyne.ai/jobs", "2018 founded in Gurugram, India", CSV_CHECKED);
f("company:spyne", "product", "Builds AI photography tools for car dealerships", "https://www.accel.com/companies/spyne", "AI-powered car photography solutions for dealerships", CSV_CHECKED);
f("company:spyne", "funding", "Raised $16M in Series A funding in February 2025", SPYNE_VERTEX, "has raised $16 million in a Series A funding round", CSV_CHECKED);
verifiedJob("company:spyne", "Lists an on-site Product Builder internship in Gurugram", "https://careers.spyne.ai/jobs/product-builder-intern-fb5a83", "Can work on-site in Gurugram.", CSV_CHECKED);
f("person:sanjay-varnwal", "role", "Co-founder and CEO of Spyne", SPYNE_VERTEX, "Sanjay Varnwal, Co-Founder and CEO of Spyne", CSV_CHECKED);
f("person:sanjay-varnwal", "college", "IIT Kharagpur", "https://inc42.com/person/sanjaykv/", "Alumni- Indian Institute of Technology, Kharagpur", CSV_CHECKED);
f("person:deepti-prasad", "role", "Co-founder of Spyne", SPYNE_VERTEX, "by Sanjay Varnwal and Deepti Prasad", CSV_CHECKED);
f("person:deepti-prasad", "college", "Delhi School of Economics", "https://www.techcircle.in/2020/05/11/ai-powered-photoshoot-platform-spyne-secures-funding", "Delhi School of Economics alumnus Deepti Prasad", CSV_CHECKED);

const CUREBAY_BII = "https://biifund.com/portfolio-details.php?alias=CureBay";
const CUREBAY_TEAM = "https://curebay.com/our-team";
const CUREBAY_SHOBHAN_COLLEGES = "alumnus of NIT Rourkela and XIM Bhubaneswar";
const CUREBAY_SANJAY_EMPLOYERS = "TCS, CISCO, TIBCO, Nielsen and NielsenIQ";
f("company:curebay", "location", "Bhubaneswar", CUREBAY_BII, "Bhubaneswar", CSV_CHECKED);
f("company:curebay", "product", "Links hubs, clinics and assisted eClinics through its healthcare platform", CUREBAY_BII, "a three-tier model of hubs, clinics, and assisted eClinics", CSV_CHECKED).productTerms = ["community clinics", "rural clinics", "eclinics"];
f("company:curebay", "funding", "Raised about ₹100 crore in pre-Series C equity and debt in October 2026", "https://www.vccircle.com/ivycapleads-pre-series-c-funding-in-healthcare-platform-curebay", "secured about Rs 100 crore ($10.5 million) in a pre-Series C funding round", CSV_CHECKED);
f("person:priyadarshi-mohapatra", "role", "Founder and CEO of CureBay", CUREBAY_BII, "Priyadarshi Mohapatra | Founder, CEO", CSV_CHECKED);
f("person:priyadarshi-mohapatra", "past_employer", "Microsoft", "https://elevarequity.com/scribbles/meet-an-epic-entrepreneur-priyadarshi-mohapatra-curebay/", "at companies like Google, Microsoft, SAP, Avaya, Sun Microsystems, and Titan", CSV_CHECKED);
f("person:priyadarshi-mohapatra", "past_employer", "Titan", CUREBAY_TEAM, "career at Titan Industries", CSV_CHECKED);
f("person:shobhan-mahapatra", "role", "Co-founder of CureBay", CUREBAY_BII, "Shobhan Mahapatra | Co-Founder", CSV_CHECKED);
f("person:shobhan-mahapatra", "college", "NIT Rourkela", CUREBAY_TEAM, CUREBAY_SHOBHAN_COLLEGES, CSV_CHECKED);
f("person:shobhan-mahapatra", "college", "XIM Bhubaneswar", CUREBAY_TEAM, CUREBAY_SHOBHAN_COLLEGES, CSV_CHECKED);
f("person:shobhan-mahapatra", "past_employer", "Birlasoft", CUREBAY_TEAM, "during his tenure as CIO at Birlasoft", CSV_CHECKED);
f("person:sanjay-swain", "role", "Co-founder and CTO of CureBay", CUREBAY_BII, "Sanjay Swain | Co-Founder, CTO", CSV_CHECKED);
for (const employer of ["TCS", "Cisco", "TIBCO", "Nielsen", "NielsenIQ"]) {
  f("person:sanjay-swain", "past_employer", employer, CUREBAY_TEAM, CUREBAY_SANJAY_EMPLOYERS, CSV_CHECKED);
}

// Current product evidence and named India job listings checked on 7 December.
const REVIEW_CHECKED = "2026-12-07";
f("company:signoz", "product", "Brings traces, metrics and logs into one OpenTelemetry platform", "https://signoz.io/", "SigNoz Cloud brings your traces, metrics, and logs into one OpenTelemetry-native platform.", REVIEW_CHECKED).productTerms = ["OpenTelemetry", "distributed tracing"];
f("company:bolna", "product", "Builds AI voice agents for phone calls", "https://www.bolna.ai/", "Build conversational AI voice agents for phone calls without code", REVIEW_CHECKED).productTerms = ["voice agent", "voice agents", "phone calls"];
f("company:appsmith", "product", "Builds an open-source developer tool for internal applications", "https://docs.appsmith.com/", "Appsmith is an open-source developer tool that enables the rapid development of these applications.", REVIEW_CHECKED).productTerms = ["internal tooling", "internal tool", "internal tools", "internal applications"];
f("company:dodo", "product", "Handles payments, tax and billing for software businesses", "https://docs.dodopayments.com/introduction", "Dodo Payments handles payments, tax, and billing.", REVIEW_CHECKED).productTerms = ["payment reconciliation", "subscription billing", "payment integration"];
f("company:plane", "product", "Brings project planning, documentation and workflows into a single workspace", "https://plane.so/", "Plane brings projects, docs, and AI-powered workflows into one unified workspace", REVIEW_CHECKED);
verifiedJob("company:plane", "Lists a Python backend engineer role involving the Hyderabad team", "https://plane.so/careers/00beeb42-56c0-48ce-9082-9fba93836b54", "Work daily with product and frontend engineers across San Francisco and Hyderabad", REVIEW_CHECKED);
verifiedJob("company:richpanel", "Lists a Distinguished Full Stack Engineer role in Bengaluru", "https://www.richpanel.com/careers/distinguished-full-stack-engineer", "Distinguished Full Stack Engineer", REVIEW_CHECKED);
verifiedJob("company:rocketlane", "Lists an on-site Lead Full Stack Engineer role in Chennai", "https://careers.kula.ai/rocketlane/51310-lead-fullstack?jobs=true", "Lead Software Engineer – Full Stack", REVIEW_CHECKED);
verifiedJob("company:hevo", "Lists an Associate Software Development Engineer internship in Bengaluru", "https://hevodata.com/careers/", "Associate Software Development Engineer (SDE) Intern Bengaluru, India", REVIEW_CHECKED);
verifiedJob("company:enterpret", "Lists an on-site backend software engineering internship in Bengaluru", "https://job-boards.greenhouse.io/enterpret/jobs/7847134003", "[Backend, Onsite] Software Engineering Intern", REVIEW_CHECKED);
verifiedJob("company:cloudsek", "Lists a frontend SDE internship in Bengaluru", "https://job-boards.greenhouse.io/cloudsek/jobs/6200261004", "SDE Intern - Frontend", REVIEW_CHECKED);

// Append capabilities so existing citations keep the same fact IDs.
f("company:testmu", "product", "Runs Playwright tests in parallel across cloud browsers", "https://www.testmuai.com/playwright-testing/", "Playwright testing in the cloud, in parallel.", REVIEW_CHECKED).productTerms = ["playwright", "browser test", "browser tests", "cross-browser testing"];
f("company:sarvam", "product", "Streams partial speech-to-text transcripts over WebSockets", "https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/realtime-streaming", "real interim (partial) transcripts as the user speaks, plus millisecond-based VAD tuning.", REVIEW_CHECKED).productTerms = ["speech to text", "live transcription", "speech recognition", "voice agent"];
f("company:smallest", "product", "Converts input text to speech through its Waves API", "https://docs.smallest.ai/api-reference/models/text-to-speech/synthesize-speech", "The text to convert to speech. Max 8000 characters after trim", REVIEW_CHECKED).productTerms = ["text to speech", "speech synthesis"];
f("company:cashfree", "product", "Sends payment status webhooks from its payments platform", "https://www.cashfree.com/docs/payments/online/webhooks/webhook-idempotency", "Cashfree webhooks provide server-to-server communication. This means your server receives the payment status", REVIEW_CHECKED).productTerms = ["payment webhooks", "payment events", "payment reconciliation"];
f("company:chargebee", "product", "Turns usage events into metered features for billing", "https://www.chargebee.com/docs/billing/2.0/usage-based-billing/setting-up-usage-based-billing", "They transform granular event data into measurable units that can be priced, billed, and reported on.", REVIEW_CHECKED).productTerms = ["usage based billing", "metered billing", "usage events"];
f("company:truefoundry", "product", "Provides a single gateway for accessing and monitoring multiple LLMs", "https://www.truefoundry.com/docs/ai-gateway/intro-to-llm-gateway", "A unified interface for accessing 1000+ LLMs with enterprise-grade security, observability, and governance.", REVIEW_CHECKED).productTerms = ["llm gateway", "model routing", "llm observability"];
f("company:pipeshift", "product", "Serves open-source and fine-tuned models on infrastructure built for inference", "https://pipeshift.com/", "Serve open-source, custom, and fine-tuned AI models on infra purpose-built for high-performance inference at massive scale.", REVIEW_CHECKED).productTerms = ["model serving", "gpu inference", "model deployment"];
f("company:hoppscotch", "product", "Provides a developer tool for creating and testing APIs", "https://hoppscotch.com/", "Hoppscotch makes it easy to create and test your APIs, helping you to ship products faster.", REVIEW_CHECKED).productTerms = ["api requests", "api testing", "api client"];
f("company:hasura", "product", "Builds GraphQL APIs with built-in authorization and caching", "https://hasura.io/graphql/", "With Hasura, developers can easily get instant, production-ready GraphQL APIs that have built-in authorization and caching.", REVIEW_CHECKED).productTerms = ["graphql"];
f("company:composio", "product", "Gives AI agents tools and manages authentication across apps", "https://docs.composio.dev/docs", "Give your agents tools, managed authentication, and secure execution across 1,500+ apps.", REVIEW_CHECKED).productTerms = ["agent tooling", "tool calling", "managed authentication"];
f("company:cashfree", "product", "Exports transaction-level settlement reports for reconciliation", "https://www.cashfree.com/settlement-and-reconciliation-guide/", "Each settlement will contain the list of transactions that were included in the settlement cycle.", REVIEW_CHECKED).productTerms = ["transaction reconciliation", "settlement reconciliation", "double-entry ledger"];
f("company:haber", "product", "Monitors live industrial process variables using smart sensors", "https://www.haberwater.com/products/elixa", "eLIXA lets you monitor live process variables seamlessly using smart sensors and automated sampling.", REVIEW_CHECKED).productTerms = ["sensor dashboard", "industrial equipment", "process monitoring"];

export { facts };

/**
 * Knock seed data, v1 (checked 2026-12-05).
 *
 * Every fact carries the URL it came from and the excerpt that supports it.
 * Company descriptions are written in our own words. YC's directory was used
 * only as a reading list. No email addresses live here (see data/private/).
 * Unknown values stay null rather than guessed.
 */
import type { Company, Fact, Person, EntityRef, FactType } from "@/lib/types";

const CHECKED = "2026-12-05";
const facts: Fact[] = [];
let n = 0;
function f(entity: EntityRef, type: FactType, value: string, sourceUrl: string, excerpt: string) {
  facts.push({ id: `f${++n}`, entity, type, value, sourceUrl, excerpt, checkedAt: CHECKED });
}

const r = (engineering: number, teamSize: number, momentum: number, domain: number, founderSignal: number, location: number) => ({
  engineering, teamSize, momentum, domain, founderSignal, location,
});

export const companies: Company[] = [
  {
    id: "signoz", name: "SigNoz", domain: "signoz.io", city: "Bengaluru", remote: true, stage: "series-a", teamSize: null,
    sectorTags: ["observability", "devtools", "open-source"], stackTags: ["go", "react", "typescript", "clickhouse", "opentelemetry"],
    hiring: true, yc: "W21", lastFunding: { date: "2023-09", round: "Series A", amount: "$6.5M" },
    description: "Open-source observability: logs, metrics and traces in one tool built on OpenTelemetry, self-hosted or cloud.",
    whySelected: "Deep backend and infra work, remote-friendly, actively hiring engineers in India time zones.",
    rubric: r(5, 4, 3, 5, 5, 5),
  },
  {
    id: "plane", name: "Plane", domain: "plane.so", city: "Hyderabad", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["devtools", "productivity", "open-source", "b2b-saas"], stackTags: ["python", "django", "react", "typescript", "nextjs"],
    hiring: true, yc: null, lastFunding: { date: "2023", round: "Seed", amount: "$4M" },
    description: "Open-source project management for software teams: issues, cycles and docs, self-hostable.",
    whySelected: "Open-core product with a large GitHub community; real full-stack work.",
    rubric: r(5, 4, 3, 4, 3, 4),
  },
  {
    id: "composio", name: "Composio", domain: "composio.dev", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["ai-agents", "devtools", "infra"], stackTags: ["python", "typescript", "llms"],
    hiring: true, yc: null, lastFunding: { date: "2025-07", round: "Series A", amount: "$25M" },
    description: "Integration layer that lets AI agents use hundreds of tools and APIs with managed auth.",
    whySelected: "Core AI-agents infrastructure, fresh Series A, engineering-led founders.",
    rubric: r(5, 4, 5, 5, 5, 5),
  },
  {
    id: "appsmith", name: "Appsmith", domain: "appsmith.com", city: "Bengaluru", remote: true, stage: "series-b", teamSize: null,
    sectorTags: ["devtools", "low-code", "open-source", "b2b-saas"], stackTags: ["java", "react", "typescript", "mongodb"],
    hiring: false, yc: null, lastFunding: { date: "2022", round: "Series B", amount: "$41M" },
    description: "Open-source low-code builder for internal tools: drag widgets, connect databases and APIs, ship admin panels.",
    whySelected: "Mature open-source codebase and repeat founders with public bios.",
    rubric: r(5, 3, 2, 4, 5, 5),
  },
  {
    id: "hoppscotch", name: "Hoppscotch", domain: "hoppscotch.io", city: "Kochi", remote: true, stage: "seed", teamSize: null,
    sectorTags: ["devtools", "open-source", "api"], stackTags: ["typescript", "vue", "nodejs", "graphql"],
    hiring: false, yc: null, lastFunding: { date: "2021-12", round: "Seed", amount: "$3M" },
    description: "Open-source API development platform, a lightweight browser-first alternative to Postman.",
    whySelected: "Started as one developer's side project; strong open-source culture outside the metros.",
    rubric: r(5, 5, 2, 4, 4, 4),
  },
  {
    id: "bolna", name: "Bolna", domain: "bolna.ai", city: "Bengaluru", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["voice-ai", "ai-agents", "b2b-saas"], stackTags: ["python", "llms", "speech", "websockets"],
    hiring: true, yc: "F25", lastFunding: { date: "2026-01", round: "Seed", amount: "$6.3M" },
    description: "Platform to build, test and run multilingual voice agents for Indian enterprises.",
    whySelected: "Recent seed, YC, and real-time systems work in Indian languages.",
    rubric: r(5, 5, 5, 5, 5, 5),
  },
  {
    id: "sarvam", name: "Sarvam AI", domain: "sarvam.ai", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["llms", "voice-ai", "research"], stackTags: ["python", "pytorch", "llms", "speech"],
    hiring: true, yc: null, lastFunding: { date: "2023-12", round: "Series A", amount: "$41M" },
    description: "Builds language and speech models for Indian languages, plus the platform to deploy them.",
    whySelected: "Frontier model work in India; founders with deep research and public-infrastructure records.",
    rubric: r(5, 3, 4, 5, 5, 5),
  },
  {
    id: "smallest", name: "Smallest.ai", domain: "smallest.ai", city: "Bengaluru", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["voice-ai", "llms", "b2b-saas"], stackTags: ["python", "pytorch", "speech", "cuda"],
    hiring: true, yc: null, lastFunding: { date: "2026-07", round: "Series A", amount: "$13M" },
    description: "Small, fast speech and voice-agent models for enterprises that need low latency.",
    whySelected: "Model-efficiency work, fresh Series A, engineer founders.",
    rubric: r(5, 4, 5, 5, 4, 5),
  },
  {
    id: "atlan", name: "Atlan", domain: "atlan.com", city: "Singapore / Delhi", remote: true, stage: "later", teamSize: null,
    sectorTags: ["data", "b2b-saas"], stackTags: ["go", "react", "typescript", "kubernetes"],
    hiring: true, yc: null, lastFunding: null,
    description: "Metadata and data-governance workspace that helps data teams find, trust and document their data.",
    whySelected: "Large, established data-infra company founded by Indian founders; good for a stable first role.",
    rubric: r(4, 2, 3, 3, 5, 4),
  },
  {
    id: "clueso", name: "Clueso", domain: "clueso.io", city: "Bengaluru", remote: false, stage: "series-a", teamSize: 25,
    sectorTags: ["ai-video", "b2b-saas", "ai-agents"], stackTags: ["python", "typescript", "react", "llms", "ffmpeg"],
    hiring: true, yc: "W23", lastFunding: { date: "2026-10", round: "Series A", amount: "$10M" },
    description: "Turns raw screen recordings into polished product videos and documentation with AI voiceover and edits.",
    whySelected: "Young IIT Madras founding team, fresh Series A, small team where interns own features.",
    rubric: r(5, 5, 5, 4, 5, 5),
  },
  {
    id: "pipeshift", name: "Pipeshift", domain: "pipeshift.com", city: "San Francisco / India", remote: true, stage: "seed", teamSize: null,
    sectorTags: ["infra", "llms", "devtools"], stackTags: ["python", "cuda", "kubernetes", "llms"],
    hiring: true, yc: "S24", lastFunding: { date: "2025-01", round: "Seed", amount: "$2.5M" },
    description: "Infrastructure to run open-source AI models in production with high GPU efficiency.",
    whySelected: "GPU and inference engineering at seed stage.",
    rubric: r(5, 5, 4, 5, 2, 3),
  },
  {
    id: "dodo", name: "Dodo Payments", domain: "dodopayments.com", city: "Bengaluru", remote: true, stage: "pre-seed", teamSize: null,
    sectorTags: ["payments", "fintech-infra", "b2b-saas"], stackTags: ["rust", "typescript", "react", "postgres"],
    hiring: true, yc: null, lastFunding: { date: "2025-02", round: "Pre-seed", amount: "$1.1M" },
    description: "Payments, billing and tax handling so digital products can sell to customers in many countries.",
    whySelected: "Fintech infrastructure at the earliest stage; generalist engineers needed.",
    rubric: r(5, 5, 4, 4, 3, 5),
  },
  {
    id: "dashtoon", name: "Dashverse (Dashtoon)", domain: "dashtoon.com", city: "Bengaluru", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["generative-ai", "consumer", "media"], stackTags: ["python", "pytorch", "react", "diffusion"],
    hiring: true, yc: null, lastFunding: { date: "2023-11", round: "Seed", amount: "$5M" },
    description: "AI-assisted comic and story creation, with a reader app for the stories made on it.",
    whySelected: "Consumer generative AI with image-model work.",
    rubric: r(4, 4, 3, 3, 4, 5),
  },
  {
    id: "exponent", name: "Exponent Energy", domain: "exponent.energy", city: "Bengaluru", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["climate", "ev", "hardware"], stackTags: ["embedded", "c", "python", "iot"],
    hiring: true, yc: null, lastFunding: { date: "2026-06", round: "Growth", amount: "₹200 crore" },
    description: "Rapid-charging batteries and chargers for electric commercial vehicles.",
    whySelected: "Hardware plus software at scale; founded by former Ather leaders.",
    rubric: r(3, 3, 5, 3, 3, 5),
  },
  {
    id: "neysa", name: "Neysa", domain: "neysa.ai", city: "Mumbai", remote: false, stage: "series-a", teamSize: null,
    sectorTags: ["infra", "cloud", "llms"], stackTags: ["kubernetes", "go", "python", "gpus"],
    hiring: true, yc: null, lastFunding: { date: "2024-10", round: "Series A", amount: "$30M" },
    description: "AI cloud: GPU infrastructure and a platform to train and serve models for Indian enterprises.",
    whySelected: "Infrastructure depth in Mumbai, led by a founder who has built a cloud company before.",
    rubric: r(4, 4, 4, 4, 5, 4),
  },
  {
    id: "gnani", name: "Gnani.ai", domain: "gnani.ai", city: "Bengaluru", remote: false, stage: "series-b", teamSize: null,
    sectorTags: ["voice-ai", "llms", "b2b-saas"], stackTags: ["python", "speech", "llms"],
    hiring: true, yc: null, lastFunding: { date: "2025", round: "Series B", amount: "₹68 crore" },
    description: "Voice-first AI platform for customer conversations in Indian languages.",
    whySelected: "Long-running speech AI company with fresh Series B.",
    rubric: r(4, 3, 4, 4, 3, 5),
  },
  {
    id: "revrag", name: "RevRag", domain: "revrag.ai", city: "Bengaluru", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["ai-agents", "fintech-infra", "b2b-saas"], stackTags: ["python", "llms", "voice"],
    hiring: true, yc: null, lastFunding: { date: "2025", round: "Seed", amount: "$2.5M" },
    description: "AI relationship managers that live inside lending apps and guide borrowers.",
    whySelected: "Seed-stage AI agents in fintech.",
    rubric: r(4, 5, 4, 4, 2, 5),
  },
  {
    id: "profound", name: "Profound", domain: "profound.me", city: "Bengaluru", remote: false, stage: "seed", teamSize: null,
    sectorTags: ["consumer", "ai-agents", "networking"], stackTags: ["typescript", "react", "llms"],
    hiring: true, yc: null, lastFunding: { date: "2026-08", round: "Seed", amount: "$1.5M" },
    description: "AI-native professional networking app.",
    whySelected: "Brand-new team with founders from Swiggy, Zomato and Flipkart; early-hire upside.",
    rubric: r(4, 5, 5, 3, 4, 5),
  },
];

export const people: Person[] = [
  { id: "pranay-prateek", companyId: "signoz", name: "Pranay Prateek", role: "Co-founder & CEO", colleges: ["IIT Madras"], pastCompanies: ["Microsoft"], hometown: null, communities: ["open-source"] },
  { id: "ankit-nayan", companyId: "signoz", name: "Ankit Nayan", role: "Co-founder & CTO", colleges: ["IIT Delhi"], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "vamsi-kurama", companyId: "plane", name: "Vamsi Kurama", role: "Co-founder & CEO", colleges: [], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "vihar-kurama", companyId: "plane", name: "Vihar Kurama", role: "Co-founder & COO", colleges: [], pastCompanies: [], hometown: null, communities: ["open-source"] },
  { id: "soham-ganatra", companyId: "composio", name: "Soham Ganatra", role: "Co-founder & CEO", colleges: ["IIT Bombay"], pastCompanies: [], hometown: null, communities: ["olympiad"] },
  { id: "karan-vaidya", companyId: "composio", name: "Karan Vaidya", role: "Co-founder & CTO", colleges: ["IIT Bombay"], pastCompanies: [], hometown: null, communities: ["olympiad"] },
  { id: "abhishek-nayak", companyId: "appsmith", name: "Abhishek Nayak", role: "Co-founder & CEO", colleges: ["BITS Pilani"], pastCompanies: ["Accel", "Gharpay", "Clink"], hometown: null, communities: ["open-source"] },
  { id: "arpit-mohan", companyId: "appsmith", name: "Arpit Mohan", role: "Co-founder & CTO", colleges: ["BITS Pilani"], pastCompanies: ["Gharpay"], hometown: null, communities: ["open-source"] },
  { id: "nikhil-nandagopal", companyId: "appsmith", name: "Nikhil Nandagopal", role: "Co-founder", colleges: ["Amrita School of Engineering"], pastCompanies: ["Flipkart"], hometown: null, communities: ["open-source"] },
  { id: "liyas-thomas", companyId: "hoppscotch", name: "Liyas Thomas", role: "Founder", colleges: [], pastCompanies: ["Zartek"], hometown: "Kerala", communities: ["open-source"] },
  { id: "maitreya-wagh", companyId: "bolna", name: "Maitreya Wagh", role: "Co-founder & CEO", colleges: ["IIT Delhi"], pastCompanies: ["Bain & Company", "Probo"], hometown: null, communities: [] },
  { id: "prateek-sachan", companyId: "bolna", name: "Prateek Sachan", role: "Co-founder & CTO", colleges: ["IIT Delhi"], pastCompanies: ["Zomato", "BrowserStack", "Atlassian", "Tata 1mg"], hometown: null, communities: [] },
  { id: "pratyush-kumar", companyId: "sarvam", name: "Pratyush Kumar", role: "Co-founder & CEO", colleges: ["IIT Bombay", "ETH Zurich"], pastCompanies: ["Microsoft Research", "IBM Research", "IIT Madras"], hometown: null, communities: ["AI4Bharat"] },
  { id: "vivek-raghavan", companyId: "sarvam", name: "Vivek Raghavan", role: "Co-founder", colleges: ["IIT Delhi", "Carnegie Mellon University"], pastCompanies: [], hometown: null, communities: ["AI4Bharat"] },
  { id: "sudarshan-kamath", companyId: "smallest", name: "Sudarshan Kamath", role: "Co-founder & CEO", colleges: ["IIT Guwahati"], pastCompanies: ["Bosch"], hometown: null, communities: [] },
  { id: "akshat-mandloi", companyId: "smallest", name: "Akshat Mandloi", role: "Co-founder & CTO", colleges: ["IIT Guwahati"], pastCompanies: ["Bosch"], hometown: null, communities: [] },
  { id: "prukalpa-sankar", companyId: "atlan", name: "Prukalpa Sankar", role: "Co-founder & Co-CEO", colleges: ["NTU Singapore"], pastCompanies: ["SocialCops"], hometown: null, communities: [] },
  { id: "varun-banka", companyId: "atlan", name: "Varun Banka", role: "Co-founder", colleges: ["NTU Singapore"], pastCompanies: ["SocialCops"], hometown: null, communities: [] },
  { id: "akash-anand", companyId: "clueso", name: "Akash Anand", role: "Co-founder & CEO", colleges: ["IIT Madras"], pastCompanies: ["Desklamp"], hometown: null, communities: [] },
  { id: "neel-balar", companyId: "clueso", name: "Neel Balar", role: "Co-founder", colleges: ["IIT Madras"], pastCompanies: ["Desklamp"], hometown: null, communities: [] },
  { id: "prajwal-prakash", companyId: "clueso", name: "Prajwal Prakash", role: "Co-founder & CTO", colleges: ["IIT Madras"], pastCompanies: ["Desklamp"], hometown: null, communities: [] },
  { id: "arko-c", companyId: "pipeshift", name: "Arko C", role: "Co-founder & CEO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "enrique-ferrao", companyId: "pipeshift", name: "Enrique Ferrao", role: "Co-founder & CTO", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "rishabh-goel", companyId: "dodo", name: "Rishabh Goel", role: "Co-founder & CEO", colleges: [], pastCompanies: ["Tournafest"], hometown: null, communities: [] },
  { id: "ayush-agarwal", companyId: "dodo", name: "Ayush Agarwal", role: "Co-founder & CPTO", colleges: [], pastCompanies: ["Tournafest"], hometown: null, communities: [] },
  { id: "soumyadeep-mukherjee", companyId: "dashtoon", name: "Soumyadeep Mukherjee", role: "Co-founder & CTO", colleges: [], pastCompanies: ["Udaan", "Morphle Labs"], hometown: null, communities: [] },
  { id: "lalith-gudipati", companyId: "dashtoon", name: "Lalith Gudipati", role: "Co-founder & COO", colleges: ["BITS Pilani"], pastCompanies: ["Pocket FM", "Moonfrog Labs"], hometown: null, communities: [] },
  { id: "arun-vinayak", companyId: "exponent", name: "Arun Vinayak", role: "Co-founder & CEO", colleges: [], pastCompanies: ["Ather Energy"], hometown: null, communities: [] },
  { id: "sanjay-byalal", companyId: "exponent", name: "Sanjay Byalal", role: "Co-founder", colleges: [], pastCompanies: ["Ather Energy"], hometown: null, communities: [] },
  { id: "sharad-sanghi", companyId: "neysa", name: "Sharad Sanghi", role: "Co-founder & CEO", colleges: ["IIT Bombay", "Columbia University"], pastCompanies: ["Netmagic"], hometown: null, communities: [] },
  { id: "anindya-das", companyId: "neysa", name: "Anindya Das", role: "Co-founder & CTO", colleges: [], pastCompanies: ["Netmagic", "NTT"], hometown: null, communities: [] },
  { id: "ganesh-gopalan", companyId: "gnani", name: "Ganesh Gopalan", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "ananth-nagaraj", companyId: "gnani", name: "Ananth Nagaraj", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "ashutosh-singh", companyId: "revrag", name: "Ashutosh Singh", role: "Co-founder", colleges: [], pastCompanies: [], hometown: null, communities: [] },
  { id: "anuj-rathi", companyId: "profound", name: "Anuj Rathi", role: "Co-founder", colleges: [], pastCompanies: ["Swiggy", "Zomato", "Cleartrip", "Flipkart"], hometown: null, communities: [] },
  { id: "prashant-parashar", companyId: "profound", name: "Prashant Parashar", role: "Co-founder", colleges: [], pastCompanies: ["Swiggy", "Zomato", "Ola", "Walmart Labs"], hometown: null, communities: [] },
];

// ---------- Facts: person ----------
const YC_SIGNOZ = "https://ycombinator.com/companies/signoz";
f("person:pranay-prateek", "college", "IIT Madras", YC_SIGNOZ, "Co-founder at SigNoz, Open source DataDog. ex-Microsoft. IIT Madras alum.");
f("person:pranay-prateek", "past_employer", "Microsoft", YC_SIGNOZ, "Co-founder at SigNoz, Open source DataDog. ex-Microsoft. IIT Madras alum.");
f("person:pranay-prateek", "role", "Co-founder and CEO of SigNoz", "https://techcrunch.com/2023/09/28/open-source-datadog-rival-signoz-lands-on-the-cloud-with-6-5m-investment", "SigNoz founders Pranay Prateek (CEO) with Ankit Nayan (CTO)");
f("person:ankit-nayan", "college", "IIT Delhi", "https://dev.to/ankitnayan_33", "Education: IIT Delhi. Co-Founder & CTO, SigNoz (backed by YC)");
f("person:ankit-nayan", "role", "Co-founder and CTO of SigNoz", "https://techcrunch.com/2023/09/28/open-source-datadog-rival-signoz-lands-on-the-cloud-with-6-5m-investment", "SigNoz founders Pranay Prateek (CEO) with Ankit Nayan (CTO)");

const PLANE_ISt = "https://www.indianstartuptimes.com/startup-deep-dive/plane-deep-dive/";
f("person:vamsi-kurama", "role", "Co-founder and CEO of Plane", PLANE_ISt, "Plane co-founders Vamsi Kurama (CEO) and Vihar Kurama (COO)");
f("person:vihar-kurama", "role", "Co-founder and COO of Plane", PLANE_ISt, "Plane co-founders Vamsi Kurama (CEO) and Vihar Kurama (COO)");
f("person:vihar-kurama", "notable", "Wrote about growing Plane from 2 to 30 people and 30k GitHub stars", "https://dev.to/vihar/our-story-of-building-an-open-core-pm-tool-growing-from-2-to-30-people-30k-github-stars-to-38pi", "Our story of building an open-core PM tool: growing from 2 to 30 people, 30k GitHub stars");

const AIM_COMPOSIO = "https://analyticsindiamag.com/it-services/iit-bombay-duo-builds-platform-to-create-devin-like-ai-agents-effortlessly/";
f("person:soham-ganatra", "college", "IIT Bombay", AIM_COMPOSIO, "IIT Bombay duo builds platform to create Devin-like AI agents effortlessly");
f("person:karan-vaidya", "college", "IIT Bombay", AIM_COMPOSIO, "IIT Bombay duo builds platform to create Devin-like AI agents effortlessly");
f("person:soham-ganatra", "community", "Physics Olympiad camp", AIM_COMPOSIO, "Vaidya and Ganatra first met at a Physics Olympiad camp and later became roommates at IIT Bombay.");
f("person:karan-vaidya", "community", "Physics Olympiad camp", AIM_COMPOSIO, "Vaidya and Ganatra first met at a Physics Olympiad camp and later became roommates at IIT Bombay.");
f("person:soham-ganatra", "role", "Co-founder and CEO of Composio", "https://yourstory.com/ai-story/composio-funding-round-raises-29m-led-by-lightspeed-venture-partners", "Composio, founded by Soham Ganatra (CEO) and Karan Vaidya (CTO)");
f("person:karan-vaidya", "role", "Co-founder and CTO of Composio", "https://yourstory.com/ai-story/composio-funding-round-raises-29m-led-by-lightspeed-venture-partners", "Composio, founded by Soham Ganatra (CEO) and Karan Vaidya (CTO)");

const APPSMITH_WF = "https://wellfound.com/company/appsmith/people";
f("person:abhishek-nayak", "college", "BITS Pilani", APPSMITH_WF, "Abhishek Nayak, Co-founder & CEO. Ex-Accel Partners. BITS Pilani.");
f("person:abhishek-nayak", "past_employer", "Accel", APPSMITH_WF, "Abhishek Nayak, Co-founder & CEO. Ex-Accel Partners. BITS Pilani.");
f("person:abhishek-nayak", "notable", "Founded Clink (sold to Ezetap) and Gharpay (acquired by Delhivery)", "https://www.sacra.com/research/abhishek-nayak-appsmith-open-source-internal-tools", "founded Clink (sold to Ezetap) and Gharpay (acquired by Delhivery)");
f("person:arpit-mohan", "college", "BITS Pilani", APPSMITH_WF, "Arpit Mohan, Co-founder & CTO. Ex co-founder of Gharpay (acquired). BITS Pilani.");
f("person:arpit-mohan", "past_employer", "Gharpay", APPSMITH_WF, "Arpit Mohan, Co-founder & CTO. Ex co-founder of Gharpay (acquired). BITS Pilani.");
f("person:nikhil-nandagopal", "past_employer", "Flipkart", APPSMITH_WF, "Nikhil Nandagopal, Co-founder. Flipkart. Amrita School of Engineering.");
f("person:nikhil-nandagopal", "college", "Amrita School of Engineering", APPSMITH_WF, "Nikhil Nandagopal, Co-founder. Flipkart. Amrita School of Engineering.");

f("person:liyas-thomas", "hometown", "Kerala", "https://dev.to/liyasthomas/i-created-postwoman-an-online-open-source-api-request-builder-41md", "I'm an open source enthusiast from Kerala, India.");
f("person:liyas-thomas", "past_employer", "Zartek", "https://dev.to/liyasthomas/i-created-postwoman-an-online-open-source-api-request-builder-41md", "Zartek, which is a start-up based in Kochi, Kerala where I work as a full-stack developer");
f("person:liyas-thomas", "notable", "Built Postwoman, which went viral on GitHub and became Hoppscotch", "https://venturebeat.com/business/how-hoppscotch-is-building-an-open-source-api-development-ecosystem", "went viral on GitHub and was later rebranded to Hoppscotch in 2020 and funded by OSS Capital in 2021");

const BOLNA_INC42 = "https://inc42.com/startups/how-bolna-ai-is-helping-enterprises-to-win-the-voice-ai-race/";
const BOLNA_YC = "https://www.ycombinator.com/companies/bolna-ai";
f("person:maitreya-wagh", "college", "IIT Delhi", BOLNA_INC42, "An IIT Delhi graduate, he started his career at Bain & Company before joining opinion trading startup Probo in a founder's office role.");
f("person:maitreya-wagh", "past_employer", "Bain & Company", BOLNA_INC42, "An IIT Delhi graduate, he started his career at Bain & Company before joining opinion trading startup Probo in a founder's office role.");
f("person:maitreya-wagh", "past_employer", "Probo", BOLNA_INC42, "joining opinion trading startup Probo in a founder's office role");
f("person:prateek-sachan", "college", "IIT Delhi", BOLNA_INC42, "An IIT Delhi alumnus, he co-founded the company in early 2024.");
f("person:prateek-sachan", "past_employer", "Zomato", BOLNA_INC42, "He is a seasoned engineer who has worked with Zomato, BrowserStack, and Atlassian.");
f("person:prateek-sachan", "past_employer", "BrowserStack", BOLNA_INC42, "He is a seasoned engineer who has worked with Zomato, BrowserStack, and Atlassian.");
f("person:prateek-sachan", "past_employer", "Atlassian", BOLNA_INC42, "He is a seasoned engineer who has worked with Zomato, BrowserStack, and Atlassian.");
f("person:prateek-sachan", "past_employer", "Tata 1mg", BOLNA_YC, "Prateek Sachan, Co-founder & CTO. Previously Tata 1MG, Zomato, BrowserStack.");

const SARVAM_BT = "https://www.businesstoday.in/technology/news/story/meet-the-minds-behind-sarvam-ai-how-pratyush-kumar-and-vivek-raghavan-are-building-indias-sovereign-ai-stack-515472-2026-02-10";
f("person:pratyush-kumar", "college", "IIT Bombay", "https://www.digit.in/news/general/who-is-pratyush-kumar-how-sarvam-ai-is-outpacing-google-gemini-and-chatgpt-in-india-under-his-leadership.html", "Kumar studied at IIT Bombay and holds a PhD from ETH Zurich");
f("person:pratyush-kumar", "college", "ETH Zurich", "https://www.digit.in/news/general/who-is-pratyush-kumar-how-sarvam-ai-is-outpacing-google-gemini-and-chatgpt-in-india-under-his-leadership.html", "Kumar studied at IIT Bombay and holds a PhD from ETH Zurich");
f("person:pratyush-kumar", "past_employer", "Microsoft Research", SARVAM_BT, "research roles at Microsoft Research and IBM Research, and an adjunct role at IIT Madras");
f("person:pratyush-kumar", "community", "AI4Bharat", "https://www.sarvam.ai/about-us", "Pratyush has led open-source Indian-language AI efforts through AI4Bharat");
f("person:vivek-raghavan", "college", "IIT Delhi", SARVAM_BT, "Raghavan studied Electrical Engineering at IIT Delhi and later earned a PhD from Carnegie Mellon University");
f("person:vivek-raghavan", "college", "Carnegie Mellon University", SARVAM_BT, "later earned a PhD in electrical and computer engineering from Carnegie Mellon University");
f("person:vivek-raghavan", "community", "AI4Bharat", "https://www.business-standard.com/companies/start-ups/sarvam-ai-story-history-founders-pratyush-kumar-vivek-raghavan-126021900804_1.html", "chief mentor at the Nilekani Center at AI4Bharat");
f("person:vivek-raghavan", "notable", "Built parts of India's digital public infrastructure", "https://www.sarvam.ai/about-us", "Vivek has built India's digital public infrastructure");

const SMALLEST_TC = "https://techcrunch.com/?p=3148682";
f("person:sudarshan-kamath", "college", "IIT Guwahati", "https://www.crunchbase.com/person/sudarshan-kamath", "Sudarshan Kamath, IIT Guwahati, B.Tech Mechanical Engineering");
f("person:sudarshan-kamath", "past_employer", "Bosch", SMALLEST_TC, "both founders came out of IIT Guwahati and engineering roles at Robert Bosch");
f("person:akshat-mandloi", "college", "IIT Guwahati", SMALLEST_TC, "both founders came out of IIT Guwahati and engineering roles at Robert Bosch");
f("person:akshat-mandloi", "past_employer", "Bosch", SMALLEST_TC, "both founders came out of IIT Guwahati and engineering roles at Robert Bosch");
f("person:sudarshan-kamath", "notable", "Bootstrapped Smallest.ai's first text-to-speech model from savings", "https://inc42.com/?p=546234", "worked out of bedrooms and cafes, using their savings to build their first proprietary text-to-speech model");

const NTU = "https://www.ntu.edu.sg/alumni/alumni-stories-news/detail/ntu-bus-ride-led-to-global-data-company";
f("person:prukalpa-sankar", "college", "NTU Singapore", NTU, "they met by chance on a bus from NTU to town");
f("person:varun-banka", "college", "NTU Singapore", NTU, "they met by chance on a bus from NTU to town");
f("person:prukalpa-sankar", "past_employer", "SocialCops", "https://atlan.com/authors/prukalpa-sankar.md", "co-founded SocialCops in 2012");
f("person:varun-banka", "past_employer", "SocialCops", "https://techcrunch.com/2019/07/01/atlan-socialcops", "Prukalpa Sankar and Varun Banka, co-founders of SocialCops and Atlan");

const CLUESO_YC = "https://ycombinator.com/companies/clueso";
f("person:akash-anand", "college", "IIT Madras", CLUESO_YC, "Studied Engineering Design and Data Science at IIT Madras.");
f("person:neel-balar", "college", "IIT Madras", CLUESO_YC, "Studied Engineering Design and Data Science at IIT Madras.");
f("person:prajwal-prakash", "college", "IIT Madras", CLUESO_YC, "2022 computer science graduate from IIT Madras who graduated top of his batch");
f("person:akash-anand", "notable", "Scaled a note-taking app (Desklamp) to 20k+ users in college", CLUESO_YC, "built and scaled a consumer note-taking app to 20k+ users while in college");
f("person:akash-anand", "past_employer", "Desklamp", "https://yourstory.com/2025/01/yc-backed-startup-clueso-transfoms-raw-footage-instructional-videos", "The founders first built Desklamp, a note-sharing tool for students and researchers.");
f("person:prajwal-prakash", "role", "Co-founder and CTO of Clueso", "https://yourstory.com/2025/01/yc-backed-startup-clueso-transfoms-raw-footage-instructional-videos", "Akash Anand (CEO), Neel Balar (CBO), and Prajwal Prakash (CTO)");

const PIPESHIFT_YC = "https://ycombinator.com/companies/pipeshift";
f("person:arko-c", "role", "Co-founder and CEO of Pipeshift", PIPESHIFT_YC, "Arko C, Co-founder & CEO");
f("person:enrique-ferrao", "role", "Co-founder and CTO of Pipeshift", PIPESHIFT_YC, "Enrique Ferrao, CTO, focused on squeezing out max LLM performance from GPUs");

const DODO_BLOG = "https://dodopayments.com/blogs/dodo-payments-raises-1-1m-to-simplify-global-payments";
f("person:rishabh-goel", "role", "Co-founder and CEO of Dodo Payments", DODO_BLOG, "Dodo Payments was founded in 2023 by Rishabh Goel and Ayush Agarwal");
f("person:ayush-agarwal", "role", "Co-founder and CPTO of Dodo Payments", DODO_BLOG, "Dodo Payments was founded in 2023 by Rishabh Goel and Ayush Agarwal");
f("person:rishabh-goel", "past_employer", "Tournafest", "https://thepaypers.com/payments/news/dodo-payments-raises-usd-11-million-in-a-pre-seeding-funding-round", "their prior work at Tournafest and cross-border fintech roles shaped the product thesis");
f("person:ayush-agarwal", "past_employer", "Tournafest", "https://thepaypers.com/payments/news/dodo-payments-raises-usd-11-million-in-a-pre-seeding-funding-round", "their prior work at Tournafest and cross-border fintech roles shaped the product thesis");

f("person:soumyadeep-mukherjee", "past_employer", "Udaan", "https://cypher.analyticsindiamag.com/speakers/soumyadeep-mukherjee", "worked on logistics robotics at Udaan and AI-based cancer diagnosis tools at Morphle Labs, where he was a founding engineer");
f("person:soumyadeep-mukherjee", "past_employer", "Morphle Labs", "https://cypher.analyticsindiamag.com/speakers/soumyadeep-mukherjee", "AI-based cancer diagnosis tools at Morphle Labs, where he was a founding engineer");
f("person:soumyadeep-mukherjee", "notable", "Forbes 30 Under 30 Asia, consumer technology, 2024", "https://foundersretreat2025.peakxv.com/founder/44", "recognised on Forbes' 30 Under 30 list for Asia consumer technology in 2024");
f("person:lalith-gudipati", "college", "BITS Pilani", "https://yespress.io/lalith-gudipati", "At BITS Pilani, Lalith Gudipati was enrolled in chemical engineering.");
f("person:lalith-gudipati", "past_employer", "Pocket FM", "https://techcrunch.com/2023/11/02/dashtoon/", "Narain and Gudipati were both on Pocket FM's founding team");

f("person:arun-vinayak", "past_employer", "Ather Energy", "https://inc42.com/?p=264970", "Former Ather Execs' EV Startup Exponent Energy Raises Funds From YourNest, Others");
f("person:sanjay-byalal", "past_employer", "Ather Energy", "https://inc42.com/?p=264970", "Former Ather Execs' EV Startup Exponent Energy Raises Funds From YourNest, Others");
f("person:arun-vinayak", "role", "Co-founder and CEO of Exponent Energy", "https://dealroom.co/companies/exponent-energy/", "Arun Vinayak, Co-founder & CEO");

f("person:sharad-sanghi", "college", "IIT Bombay", "https://app.dealroom.co/companies/neysa_networks_pvt_ltd_", "Sanghi is an alumnus of IIT Bombay and Columbia University");
f("person:sharad-sanghi", "college", "Columbia University", "https://www.engineering.columbia.edu/board-of-visitors/sharad-sanghi", "Sharad Sanghi, Board of Visitors, Columbia Engineering");
f("person:sharad-sanghi", "past_employer", "Netmagic", "https://techcrunch.com/2024/10/21/indias-neysa-bags-30m-to-compete-with-global-ai-hyperscalers", "He previously founded Netmagic, a data centre and cloud business");
f("person:anindya-das", "past_employer", "Netmagic", "https://app.dealroom.co/companies/neysa_networks_pvt_ltd_", "25 years of technical experience in cloud infrastructure and network design, having been instrumental in building out Netmagic's capabilities");
f("person:anindya-das", "role", "Co-founder and CTO of Neysa", "https://app.dealroom.co/companies/neysa_networks_pvt_ltd_", "Das, the CTO, brings 25 years of technical experience in cloud infrastructure");

f("person:ganesh-gopalan", "role", "Co-founder of Gnani.ai", "https://india.entrepreneur.com/news-and-trends/gnaniai-raises-inr-68-cr-funding-led-by-aavishkaar-capital/503754", "Founded in 2016 by Ganesh Gopalan and Ananth Nagaraj, Gnani.ai develops a voice-first generative AI platform");
f("person:ananth-nagaraj", "role", "Co-founder of Gnani.ai", "https://india.entrepreneur.com/news-and-trends/gnaniai-raises-inr-68-cr-funding-led-by-aavishkaar-capital/503754", "Founded in 2016 by Ganesh Gopalan and Ananth Nagaraj, Gnani.ai develops a voice-first generative AI platform");
f("person:ashutosh-singh", "role", "Co-founder of RevRag", "https://dealroom.co/news/162269-revrag-ai-raises-2-5m-seed-to-put-ai-relationship-managers-inside-lender/", "three founders, Ashutosh Singh, Neeraj Gupta and Pankaj Gupta, started RevRag in 2023");

const PROFOUND = "https://yourstory.com/ai-story/former-swiggy-zomato-leaders-launch-ai-startup-profound";
f("person:anuj-rathi", "past_employer", "Swiggy", PROFOUND, "former product and technology leaders with experience across Swiggy, Zomato, Cleartrip, Flipkart, Ola and Walmart Labs");
f("person:anuj-rathi", "past_employer", "Flipkart", PROFOUND, "former product and technology leaders with experience across Swiggy, Zomato, Cleartrip, Flipkart, Ola and Walmart Labs");
f("person:prashant-parashar", "past_employer", "Zomato", PROFOUND, "former product and technology leaders with experience across Swiggy, Zomato, Cleartrip, Flipkart, Ola and Walmart Labs");
f("person:prashant-parashar", "past_employer", "Walmart Labs", PROFOUND, "former product and technology leaders with experience across Swiggy, Zomato, Cleartrip, Flipkart, Ola and Walmart Labs");

// ---------- Facts: company ----------
f("company:signoz", "funding", "Raised $6.5M in September 2023 and launched SigNoz Cloud", "https://techcrunch.com/2023/09/28/open-source-datadog-rival-signoz-lands-on-the-cloud-with-6-5m-investment", "Open-source Datadog rival SigNoz lands on the cloud with $6.5M investment");
f("company:signoz", "hiring", "Hiring engineers for remote roles in India time zones", "https://www.ycombinator.com/companies/signoz/jobs", "Forward Deployed Engineer (Remote, India time zones)");
f("company:plane", "hiring", "Hiring in Hyderabad and San Francisco", "https://plane.so/careers", "Plane careers: open roles in Hyderabad and San Francisco");
f("company:plane", "product", "Open-sourced after clients asked to use it for their own projects", "https://dev.to/vihar/our-story-of-building-an-open-core-pm-tool-growing-from-2-to-30-people-30k-github-stars-to-38pi", "the team open-sourced the product after clients asked if they could use it to manage their own projects");
f("company:composio", "funding", "Raised a $25M Series A led by Lightspeed in July 2025", "https://india.entrepreneur.com/news-and-trends/composio-raises-usd-25-mn-from-lightspeed-to-advance/494938", "Composio Raises USD 25 Mn from Lightspeed to Advance Learning Infrastructure for AI Agents");
f("company:appsmith", "funding", "Raised $41M to help enterprises build low-code custom apps", "https://inc42.com/?p=306069", "Appsmith Raises $41 Mn To Help Enterprises Build Low Code Custom Apps");
f("company:hoppscotch", "funding", "Raised a $3M seed led by OSS Capital with Automattic, December 2021", "https://www.indiehackers.com/product/postwoman/hoppscotch-raises-3m-in-seed-funding--Mrv9dsV3UZsbIDi2iWP", "Hoppscotch announced that it has raised $3 million in a seed round of funding led by OSS Capital, with participation from WordPress.com parent company Automattic");
f("company:bolna", "funding", "Raised a $6.3M seed led by General Catalyst in January 2026", "https://techcrunch.com/2026/01/20/bolna-nabs-6-3-million-from-general-catalyst-for-its-india-focused-voice-orchestration-platform/", "Bolna nabs $6.3 million from General Catalyst for its India-focused voice orchestration platform");
f("company:bolna", "notable", "Was rejected by YC five times before joining the fall 2025 batch", "https://techcrunch.com/2026/01/20/bolna-nabs-6-3-million-from-general-catalyst-for-its-india-focused-voice-orchestration-platform/", "Y Combinator rejected the application from Bolna five times before finally accepting it into the fall 2025 batch");
f("company:sarvam", "funding", "Raised $41M from Lightspeed, Peak XV and Khosla Ventures", "https://techcrunch.com/2023/12/06/indias-sarvam-ai-raises-41-million-from-lightspeed-khosla-peak-xv", "India's Sarvam AI raises $41 million from Lightspeed, Khosla, Peak XV");
f("company:smallest", "funding", "Raised a $13M Series A led by Seligman Ventures", "https://inc42.com/?p=566678", "Smallest.ai Bags $13 Mn To Build Next-Gen Voice AI Models");
f("company:smallest", "funding", "Raised an $8M seed led by Sierra Ventures in 2025", "https://entrackr.com/snippets/smallestai-raises-8-mn-in-seed-funding-led-by-sierra-ventures-10600511", "Smallest.ai raises $8 Mn in seed funding led by Sierra Ventures");
f("company:atlan", "founded", "Grew out of internal data tools built at SocialCops", "https://techcrunch.com/2019/07/01/atlan-socialcops", "stemming from their experiences building internal data tools at SocialCops");
f("company:clueso", "funding", "Raised a $10M Series A led by Dharana Capital", "https://yourstory.com/2026/10/agentic-video-startup-clueso-raises-series-a-funding", "Agentic video startup Clueso raises $10M in Series A funding round");
f("company:clueso", "product", "Grew out of making product demo videos for Desklamp", "https://yourstory.com/2025/01/yc-backed-startup-clueso-transfoms-raw-footage-instructional-videos", "Clueso grew out of problems they faced while making product demo videos for Desklamp");
f("company:pipeshift", "funding", "Raised a $2.5M seed led by Y Combinator and SenseAI Ventures", "https://india.entrepreneur.com/news-and-trends/ai-infrastructure-startup-pipeshift-raises-usd-25-mn/486057", "AI Infrastructure Startup Pipeshift Raises USD 2.5 Mn Funding");
f("company:dodo", "funding", "Raised a $1.1M pre-seed led by Antler, 9Unicorns and Venture Catalysts, February 2025", DODO_BLOG, "Dodo Payments Raises $1.1M To Simplify Global Payments");
f("company:dashtoon", "funding", "Raised a $5M seed for AI comic creation", "https://startupsmagazine.co.uk/article-dashtoon-secures-5m-bring-comic-creation-masses", "Dashtoon secures $5M to bring comic creation to the masses");
f("company:exponent", "funding", "Raised ₹200 crore co-led by 360 ONE Asset and TDK Ventures, June 2026", "https://businesstoday.in/technology/startups/story/exponent-energy-bags-rs-200-crore-funding-as-it-pivots-from-charging-startup-to-energy-company-535902-2026-06-10", "Exponent Energy bags Rs 200 crore funding as it pivots from charging startup to energy company");
f("company:neysa", "funding", "Raised $30M in October 2024 after a $20M seed", "https://techcrunch.com/2024/10/21/indias-neysa-bags-30m-to-compete-with-global-ai-hyperscalers", "India's Neysa bags $30M to compete with global AI hyperscalers");
f("company:gnani", "funding", "Raised ₹68 crore led by Aavishkaar Capital", "https://india.entrepreneur.com/news-and-trends/gnaniai-raises-inr-68-cr-funding-led-by-aavishkaar-capital/503754", "Gnani.ai Raises INR 68 Cr Funding Led by Aavishkaar Capital");
f("company:revrag", "funding", "Raised a $2.5M seed for AI relationship managers in lending apps", "https://dealroom.co/news/162269-revrag-ai-raises-2-5m-seed-to-put-ai-relationship-managers-inside-lender/", "RevRag.ai raises $2.5M seed to put AI relationship managers inside lenders' apps");
f("company:profound", "funding", "Raised a $1.5M seed; Razorpay co-founder Harshil Mathur among angels", "https://india.entrepreneur.com/business-news/former-swiggy-and-zomato-leaders-launch-profound", "Former Swiggy, Zomato Executives Launch 'Profound' with USD 1.5 Mn Seed Funding");

export { facts };

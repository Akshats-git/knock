/**
 * Most matching bugs are naming bugs. These alias tables make "IITM", "IIT-M"
 * and "Indian Institute of Technology Madras" one entity.
 */

const COLLEGE_ALIASES: Record<string, string[]> = {
  "IIT Madras": ["iitm", "iit m", "iit chennai", "iit madras"],
  "IIT Bombay": ["iitb", "iit b", "iit mumbai", "iit bombay"],
  "IIT Delhi": ["iitd", "iit d", "iit delhi"],
  "IIT Kharagpur": ["iitkgp", "iit kgp", "iit kharagpur"],
  "IIT Kanpur": ["iitk", "iit kanpur"],
  "IIT Guwahati": ["iitg", "iit guwahati"],
  "IIT Roorkee": ["iitr", "iit roorkee"],
  "IIT Hyderabad": ["iith", "iit hyderabad"],
  "BITS Pilani": ["bits", "bits pilani", "birla institute of technology and science", "birla institute of technology and science pilani", "bits goa", "bits hyderabad"],
  "IIIT Hyderabad": ["iiith", "iiit h", "iiit hyderabad", "international institute of information technology hyderabad"],
  "IIIT Bangalore": ["iiitb", "iiit bangalore", "iiit bengaluru"],
  "NIT Trichy": ["nitt", "nit trichy", "nit tiruchirappalli"],
  "NIT Surathkal": ["nitk", "nit surathkal", "nit karnataka"],
  "Amrita School of Engineering": ["amrita", "amrita vishwa vidyapeetham", "amrita school of engineering"],
  "NTU Singapore": ["ntu", "nanyang technological university", "ntu singapore"],
  "Carnegie Mellon University": ["cmu", "carnegie mellon", "carnegie mellon university"],
  "Columbia University": ["columbia", "columbia university"],
  "ETH Zurich": ["eth", "eth zurich", "eth zürich"],
  "Delhi Technological University": ["dtu", "delhi technological university", "delhi college of engineering", "dce"],
  "VIT Vellore": ["vit", "vit vellore", "vellore institute of technology"],
  "IIT Gandhinagar": ["iitgn", "iit gn", "iit gandhinagar"],
};

const COMPANY_ALIASES: Record<string, string[]> = {
  Flipkart: ["flipkart", "flipkart internet"],
  Bosch: ["bosch", "robert bosch"],
  "Tata 1mg": ["1mg", "tata 1mg"],
  Microsoft: ["microsoft", "microsoft india", "microsoft idc"],
  "Microsoft Research": ["microsoft research", "msr", "msr india"],
  "IBM Research": ["ibm research"],
  Google: ["google", "google india", "alphabet"],
  Amazon: ["amazon", "aws", "amazon web services"],
  Zomato: ["zomato", "eternal"],
  Swiggy: ["swiggy", "bundl technologies"],
  "Walmart Labs": ["walmart labs", "walmart global tech", "walmartlabs"],
  "Ather Energy": ["ather", "ather energy"],
  "Bain & Company": ["bain", "bain and company", "bain & co"],
  Razorpay: ["razorpay"],
  BrowserStack: ["browserstack"],
  Atlassian: ["atlassian"],
  Accel: ["accel", "accel partners", "accel india"],
  CureFit: ["curefit", "cure fit", "cult.fit", "cultfit", "cult fit"],
  Adobe: ["adobe", "adobe ai", "adobe research", "adobe india"],
  Delhivery: ["delhivery"],
  Cleartrip: ["cleartrip"],
  "Ola": ["ola", "ola cabs", "ani technologies"],
  Meta: ["meta", "facebook", "meta platforms"],
  Grofers: ["grofers", "blinkit"],
  ISRO: ["isro", "indian space research organisation", "indian space research organization"],
  "Ernst & Young": ["ernst & young", "ernst and young", "ey"],
  Deloitte: ["deloitte"],
  Cognizant: ["cognizant"],
  PubMatic: ["pubmatic"],
};

/** Employer -> parent, so an intern at Microsoft Research shares ground with ex-Microsoft. */
const PARENT: Record<string, string> = { "Microsoft Research": "Microsoft", "IBM Research": "IBM" };

const CITY_STATE: Record<string, string> = {
  kochi: "Kerala", cochin: "Kerala", ernakulam: "Kerala", thrissur: "Kerala", thiruvananthapuram: "Kerala", trivandrum: "Kerala", kozhikode: "Kerala", calicut: "Kerala",
  bengaluru: "Karnataka", bangalore: "Karnataka", mysuru: "Karnataka", mysore: "Karnataka", mangaluru: "Karnataka", manipal: "Karnataka",
  mumbai: "Maharashtra", pune: "Maharashtra", nagpur: "Maharashtra", nashik: "Maharashtra",
  hyderabad: "Telangana", warangal: "Telangana",
  chennai: "Tamil Nadu", coimbatore: "Tamil Nadu", madurai: "Tamil Nadu", trichy: "Tamil Nadu",
  delhi: "Delhi", "new delhi": "Delhi", gurugram: "Haryana", gurgaon: "Haryana", noida: "Uttar Pradesh", lucknow: "Uttar Pradesh", kanpur: "Uttar Pradesh",
  kolkata: "West Bengal", jaipur: "Rajasthan", pilani: "Rajasthan", ahmedabad: "Gujarat", indore: "Madhya Pradesh", bhopal: "Madhya Pradesh",
  patna: "Bihar", bhubaneswar: "Odisha", guwahati: "Assam", chandigarh: "Chandigarh", visakhapatnam: "Andhra Pradesh", vijayawada: "Andhra Pradesh",
};
const STATES = new Set(Object.values(CITY_STATE).map((s) => s.toLowerCase()));

function clean(s: string, corporate = false): string {
  let c = s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  if (corporate) c = c.replace(/\b(pvt|private|ltd|limited|inc|llp|llc|technologies|software|india)\b\.?/g, "");
  return c
    .replace(/[^a-z0-9& ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildIndex(table: Record<string, string[]>, corporate: boolean) {
  const idx = new Map<string, string>();
  for (const [canon, aliases] of Object.entries(table)) {
    idx.set(clean(canon, corporate), canon);
    for (const a of aliases) idx.set(clean(a, corporate), canon);
  }
  return idx;
}
const collegeIdx = buildIndex(COLLEGE_ALIASES, false);
const companyIdx = buildIndex(COMPANY_ALIASES, true);

export function canonCollege(raw: string): string {
  let c = clean(raw).replace(/^indian institute of technology /, "iit ").replace(/^national institute of technology /, "nit ");
  c = c.replace(/^iit (\w+)$/, "iit $1");
  return collegeIdx.get(c) ?? titleCase(c.replace(/^iit /, "IIT ").replace(/^nit /, "NIT "));
}

export function canonCompany(raw: string): string {
  return companyIdx.get(clean(raw, true)) ?? raw.trim();
}

export function companyFamily(raw: string): string[] {
  const c = canonCompany(raw);
  return Object.hasOwn(PARENT, c) ? [c, PARENT[c]] : [c];
}

export function stateOf(place: string): string | null {
  const c = clean(place);
  if (Object.hasOwn(CITY_STATE, c)) return CITY_STATE[c];
  if (STATES.has(c)) return titleCase(c);
  return null;
}

export function canonCity(place: string): string {
  const c = clean(place);
  if (c === "bangalore") return "Bengaluru";
  if (c === "gurgaon") return "Gurugram";
  if (c === "bombay") return "Mumbai";
  return titleCase(c);
}

export function canonTag(raw: string): string {
  return clean(raw).replace(/ /g, "-");
}

export function canonCommunity(raw: string) {
  const tag = canonTag(raw);
  return tag === "physics-olympiad-camp" ? "physics-olympiad" : tag;
}

function titleCase(s: string) {
  return s.replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\bIit\b/g, "IIT").replace(/\bNit\b/g, "NIT");
}

function scan(text: string, table: Record<string, string[]>, corporate: boolean): string[] {
  const hay = ` ${clean(text, corporate)} `;
  const out = new Set<string>();
  for (const [canon, aliases] of Object.entries(table))
    for (const a of [canon, ...aliases]) {
      const needle = clean(a, corporate);
      // short aliases (e.g. "ntu", "bits") must stand alone as words
      if (needle.length >= 3 && hay.includes(` ${needle} `)) out.add(canon);
    }
  return [...out];
}

/** Deterministic fallback used when no LLM is configured. */
export function findKnownColleges(text: string) {
  return scan(text, COLLEGE_ALIASES, false);
}
export function findKnownCompanies(text: string) {
  return scan(text, COMPANY_ALIASES, true);
}
export function findCityMentions(text: string): string[] {
  const hay = ` ${clean(text)} `;
  return Object.keys(CITY_STATE).filter((c) => hay.includes(` ${c} `)).map(canonCity);
}

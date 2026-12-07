export type EntityRef = `company:${string}` | `person:${string}`;

export type FactType =
  | "college"
  | "past_employer"
  | "role"
  | "hometown"
  | "community"
  | "notable"
  | "funding"
  | "product"
  | "location"
  | "hiring"
  | "founded"
  | "team_size";

/** One sourced claim. Nothing reaches a draft unless it is a Fact. */
export interface Fact {
  id: string;
  entity: EntityRef;
  type: FactType;
  value: string;
  sourceUrl: string;
  excerpt: string;
  checkedAt: string; // ISO date
  jobListing?: true; // A named role with an application path on an employer-controlled board.
  productTerms?: string[]; // Specific capabilities named by the source, with equivalent wording for project matching.
}

export interface Rubric {
  engineering: number; // 0-5, software is the product
  teamSize: number | null; // 0-5, 5-200 people; null when no source states the team size
  momentum: number; // 0-5, raised or launched recently
  domain: number; // 0-5, matches the curator's interests
  founderSignal: number; // 0-5, verifiable public bios
  location: number; // 0-5, hub city or remote-friendly
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  city: string;
  remote: boolean;
  stage: "pre-seed" | "seed" | "series-a" | "series-b" | "later";
  teamSize: number | null;
  sectorTags: string[];
  stackTags: string[];
  yc: string | null; // batch, e.g. "W23"
  lastFunding: { date: string; round: string; amount: string } | null;
  description: string; // written in our own words
  whySelected: string;
  rubric: Rubric;
}

export interface Person {
  id: string;
  companyId: string;
  name: string;
  role: string;
  colleges: string[];
  pastCompanies: string[];
  hometown: string | null;
  communities: string[];
}

export type EmailStatus = "source-confirmed" | "smtp-verified" | "catch-all" | "inconclusive" | "pattern-guess" | "not-found";

export interface MailboxCheck {
  provider: "hunter" | "smtp" | "reacher";
  outcome: "accepted" | "rejected" | "catch-all" | "unknown";
  detail: string;
  pattern?: string;
  score?: number;
}

/** Public contact record: status and method only. Addresses live outside git. */
export interface ContactStatus {
  personId: string;
  status: EmailStatus;
  method: string;
  sourceUrl?: string;
  sourceCheckedAt?: string;
  mailboxChecks?: MailboxCheck[];
  domainCheck?: MailboxCheck | null;
  publisherCandidateUrl?: string | null;
  pattern: string | null; // e.g. "first@"
  mxProvider: string | null;
  checkedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  colleges: string[];
  pastCompanies: string[];
  skills: string[];
  interests: string[]; // taxonomy tags
  communities: string[];
  hometown: string;
  currentCity: string;
  projects: { name: string; summary: string }[];
  preferences: { stages: Company["stage"][]; cities: string[]; remoteOk: boolean };
  headline: string;
}

export type UserFactKind = "college" | "past_employer" | "skill" | "interest" | "community" | "hometown" | "city" | "project";

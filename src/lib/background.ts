import type { UserProfile } from "./types";

export function missingBackground(profile: UserProfile): string {
  if (!profile.name.trim()) return "Add your name";
  if (!profile.colleges.length && !profile.pastCompanies.length) return "Add a college or a company";
  if (!profile.interests.length) return "Pick what you want to work on";
  return "";
}

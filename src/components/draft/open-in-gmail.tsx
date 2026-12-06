"use client";

import { ExternalLink } from "lucide-react";
import { buttonCls } from "@/components/ui";
import { gmailComposeUrl } from "@/lib/draft";

export function OpenInGmail({ subject, body, email }: { subject: string; body: string; email: string | null }) {
  return (
    <a href={gmailComposeUrl(email ?? "", subject, body)} target="_blank" rel="noreferrer" className={buttonCls("secondary")} title={email ? `Opens a Gmail draft addressed to ${email}` : "Opens a Gmail draft with the recipient left blank"}>
      <ExternalLink size={15} /> Open in Gmail
    </a>
  );
}

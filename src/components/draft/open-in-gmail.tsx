"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { buttonCls } from "@/components/ui";
import { gmailComposeUrl } from "@/lib/draft";

export function OpenInGmail({ subject, body }: { subject: string; body: string }) {
  const [me, setMe] = useState("");
  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then((j) => setMe(j.email ?? "")).catch(() => {});
  }, []);
  return (
    <a href={gmailComposeUrl(me, subject, body)} target="_blank" rel="noreferrer" className={buttonCls("secondary")} title="Opens Gmail compose. In test mode the To line is your own address.">
      <ExternalLink size={15} /> Open in Gmail
    </a>
  );
}

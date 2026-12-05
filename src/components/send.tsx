"use client";

import { Send } from "lucide-react";
import { Button } from "./ui";

/** Placeholder until test sending lands. */
export function SendTest(props: { personId: string; subject: string; body: string; kind: string; disabled?: boolean }) {
  return (
    <Button variant="primary" disabled title="Coming next" data-person={props.personId}>
      <Send size={15} /> Send test to me
    </Button>
  );
}

import { redirect } from "next/navigation";

/** /app lands on Background, the first step after signing in. */
export default function AppHome() {
  redirect("/app/background");
}

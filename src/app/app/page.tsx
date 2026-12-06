import { redirect } from "next/navigation";

/** /app lands on Founders; that page sends you to Background if you have not confirmed one yet. */
export default function AppHome() {
  redirect("/app/founders");
}

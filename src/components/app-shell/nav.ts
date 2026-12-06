import { Database, KanbanSquare, UserRound, Users } from "lucide-react";

export const NAV = [
  { href: "/app/background", label: "Background", icon: UserRound },
  { href: "/app/founders", label: "Founders", icon: Users },
  { href: "/app/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/app/data", label: "Data", icon: Database },
] as const;

/** Draft pages belong to Founders in the nav. */
export const isActive = (path: string, href: string) => path.startsWith(href) || (href === "/app/founders" && path.startsWith("/app/draft"));

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Command } from "cmdk";
import { Database, FileText, KanbanSquare, ListChecks, Moon, PenLine, Search, UserRound, Users } from "lucide-react";
import { companies, contacts, facts, people } from "@/lib/data";
import { rankFounders } from "@/lib/score";
import { useStore } from "@/lib/store";
import { useQueue } from "@/lib/queue";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";

const item =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-ink data-[selected=true]:bg-rule-soft data-[disabled=true]:opacity-50";
const group = "px-1 py-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11.5px] [&_[cmdk-group-heading]]:text-faded";

/** Cmd/Ctrl+K: jump to a founder's draft, a page, or run an action. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { state, update } = useStore();
  const { start } = useQueue();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("knock:palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("knock:palette", onOpen);
    };
  }, []);

  const ranked = useMemo(
    () => (state.confirmed ? rankFounders(state.profile, people, companies, facts, contacts, new Set(state.dismissed)) : []),
    [state.confirmed, state.profile, state.dismissed],
  );
  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };
  const topTen = ranked.filter((r) => !state.drafts[r.person.id]).slice(0, 10).map((r) => r.person.id);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command menu"
      overlayClassName="fixed inset-0 z-50 bg-ink/25"
      contentClassName="fixed top-[12vh] left-1/2 z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl bg-sheet shadow-[0_0_0_1px_var(--rule),0_24px_60px_-20px_rgba(28,43,75,0.45)]"
    >
      <div className="flex items-center gap-2 border-b border-rule px-3">
        <Search size={15} className="shrink-0 text-faded" />
        <Command.Input placeholder="Search founders, companies or actions" className="h-11 w-full bg-transparent text-[14px] outline-none focus-visible:outline-none placeholder:text-faded/70" />
      </div>
      <Command.List className="max-h-[min(60vh,420px)] overflow-y-auto p-1">
        <Command.Empty className="px-3 py-6 text-center text-[13px] text-faded">No match.</Command.Empty>

        {ranked.length > 0 && (
          <Command.Group heading="Founders, in your rank order" className={group}>
            {ranked.map((r, i) => (
              <Command.Item
                key={r.person.id}
                value={`${r.person.name} ${r.company.name}`}
                keywords={[...r.company.sectorTags, ...r.common.signals.map((s) => s.label)]}
                onSelect={() => run(() => router.push(`/app/draft/${r.person.id}`))}
                className={item}
              >
                <PenLine size={14} className="shrink-0 text-faded" />
                <span className="tabular w-5 text-[12px] text-faded">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">
                  {r.person.name} <span className="text-faded">· {r.company.name}</span>
                </span>
                {r.common.signals[0] && <span className="truncate text-[12px] text-faded">{r.common.signals[0].label}</span>}
              </Command.Item>
            ))}
          </Command.Group>
        )}

        <Command.Group heading="Actions" className={group}>
          {topTen.length > 0 && (
            <Command.Item value="draft top ten review queue" onSelect={() => run(() => start(topTen))} className={item}>
              <ListChecks size={14} className="text-faded" /> Draft the top {topTen.length} founders for review
            </Command.Item>
          )}
          {(Object.keys(SAMPLE_PROFILES) as (keyof typeof SAMPLE_PROFILES)[]).map((k) => (
            <Command.Item
              key={k}
              value={`load sample student ${SAMPLE_PROFILES[k].name}`}
              onSelect={() =>
                run(() => {
                  update((s) => ({ ...s, profile: { ...SAMPLE_PROFILES[k], email: s.profile.email }, profileSource: "sample", confirmed: false, cvName: null }));
                  router.push("/app/background");
                })
              }
              className={item}
            >
              <FileText size={14} className="text-faded" /> Use the sample student {SAMPLE_PROFILES[k].name}
            </Command.Item>
          ))}
          <Command.Item
            value="toggle dark theme"
            onSelect={() =>
              run(() => {
                const dark = !document.documentElement.classList.contains("dark");
                document.documentElement.classList.toggle("dark", dark);
                localStorage.setItem("knock:theme", dark ? "dark" : "light");
                window.dispatchEvent(new Event("knock:theme"));
              })
            }
            className={item}
          >
            <Moon size={14} className="text-faded" /> Toggle dark theme
          </Command.Item>
        </Command.Group>

        <Command.Group heading="Go to" className={group}>
          {[
            ["/app/background", "Your background", UserRound],
            ["/app/founders", "Founders", Users],
            ["/app/pipeline", "Pipeline", KanbanSquare],
            ["/app/data", "Data and method", Database],
          ].map(([href, label, Icon]) => {
            const I = Icon as typeof Users;
            return (
              <Command.Item key={href as string} value={`go to ${label}`} onSelect={() => run(() => router.push(href as string))} className={item}>
                <I size={14} className="text-faded" /> {label as string}
              </Command.Item>
            );
          })}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}

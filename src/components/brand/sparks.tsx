"use client";

import ClickSpark from "@/components/reactbits/ClickSpark";

/** A small burst of airmail colours wherever you click. */
export function Sparks({ children }: { children: React.ReactNode }) {
  return (
    <ClickSpark sparkColor={["#3355ff", "#ff6a1a", "#ffcf3d", "#0e9f6a"]} sparkSize={10} sparkRadius={22} sparkCount={9} duration={450}>
      {children}
    </ClickSpark>
  );
}

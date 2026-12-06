"use client";

import ClickSpark from "@/components/reactbits/ClickSpark";

/** A small burst of rose and tangerine wherever you click. */
export function Sparks({ children }: { children: React.ReactNode }) {
  return (
    <ClickSpark sparkColor={["#d42a66", "#e8641c", "#ffcf3d", "#f7a8c4"]} sparkSize={10} sparkRadius={22} sparkCount={9} duration={450}>
      {children}
    </ClickSpark>
  );
}

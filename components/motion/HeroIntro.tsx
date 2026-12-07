import type { ReactNode } from "react";

export function HeroIntro({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

export function HeroItem({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

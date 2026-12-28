import type { HTMLAttributes, ReactNode } from "react";

export interface MobileNavigationProps extends HTMLAttributes<HTMLElement> {
  label: string;
  children: ReactNode;
}

export function MobileNavigation({ label, children, className, ...props }: MobileNavigationProps) {
  return <nav {...props} aria-label={label} className={["ynds-mobile-navigation", className].filter(Boolean).join(" ")}>{children}</nav>;
}

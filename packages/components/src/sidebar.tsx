import type { HTMLAttributes, ReactNode } from "react";

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  label: string;
  children: ReactNode;
}

export function Sidebar({ label, children, className, ...props }: SidebarProps) {
  return <nav {...props} aria-label={label} className={["ynds-sidebar", className].filter(Boolean).join(" ")}>{children}</nav>;
}

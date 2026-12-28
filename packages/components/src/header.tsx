import type { HTMLAttributes, ReactNode } from "react";

export interface HeaderProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function Header({ children, className, ...props }: HeaderProps) {
  return <header {...props} className={["ynds-header", className].filter(Boolean).join(" ")}>{children}</header>;
}

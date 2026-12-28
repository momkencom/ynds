import type { HTMLAttributes, ReactNode } from "react";

export interface FooterProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function Footer({ children, className, ...props }: FooterProps) {
  return <footer {...props} className={["ynds-footer", className].filter(Boolean).join(" ")}>{children}</footer>;
}

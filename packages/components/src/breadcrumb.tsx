import type { HTMLAttributes, ReactNode } from "react";

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: readonly BreadcrumbItem[];
  label?: string;
}

export function Breadcrumb({ items, label = "Breadcrumb", className, ...props }: BreadcrumbProps) {
  return (
    <nav {...props} aria-label={label} className={["ynds-breadcrumb", className].filter(Boolean).join(" ")}>
      <ol>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={item.href ?? index}>
              {item.href && !current ? <a href={item.href}>{item.label}</a> : <span aria-current={current ? "page" : undefined}>{item.label}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

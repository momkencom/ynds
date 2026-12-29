import { useId, type ReactNode } from "react";

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  const headingId = useId();
  return (
    <section className={["ynds-empty-state", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {description ? <p>{description}</p> : null}
      {action ? <div className="ynds-empty-state__action">{action}</div> : null}
    </section>
  );
}

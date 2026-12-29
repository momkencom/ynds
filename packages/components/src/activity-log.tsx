import { useId, type ReactNode } from "react";

export interface ActivityEntry {
  id: string;
  actor: ReactNode;
  action: ReactNode;
  description?: ReactNode;
  dateTime: string;
  dateLabel?: ReactNode;
}

export interface ActivityLogProps {
  title?: ReactNode;
  entries: readonly ActivityEntry[];
  emptyLabel?: ReactNode;
  className?: string;
}

export function ActivityLog({
  title = "Activity history",
  entries,
  emptyLabel = "No activity has been recorded.",
  className,
}: ActivityLogProps) {
  const headingId = useId();

  return (
    <section className={["ynds-activity-log", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {entries.length > 0 ? (
        <ol className="ynds-activity-log__entries">
          {entries.map((entry) => (
            <li className="ynds-activity-log__entry" key={entry.id}>
              <p className="ynds-activity-log__summary">
                <strong>{entry.actor}</strong> {entry.action}
              </p>
              {entry.description ? <p>{entry.description}</p> : null}
              <time dateTime={entry.dateTime}>{entry.dateLabel ?? entry.dateTime}</time>
            </li>
          ))}
        </ol>
      ) : (
        <p className="ynds-activity-log__empty">{emptyLabel}</p>
      )}
    </section>
  );
}

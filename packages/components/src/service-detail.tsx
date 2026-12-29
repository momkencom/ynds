import { useId, type ReactNode } from "react";

export interface ServiceDetailMetadata {
  label: ReactNode;
  value: ReactNode;
}

export interface ServiceDetailSection {
  title: ReactNode;
  content: ReactNode;
}

export interface ServiceDetailProps {
  title: string;
  summary: string;
  category?: ReactNode;
  metadata?: readonly ServiceDetailMetadata[];
  sections?: readonly ServiceDetailSection[];
  action?: ReactNode;
  className?: string;
}

export function ServiceDetail({
  title,
  summary,
  category,
  metadata = [],
  sections = [],
  action,
  className,
}: ServiceDetailProps) {
  const headingId = useId();

  return (
    <article className={["ynds-service-detail", className].filter(Boolean).join(" ")}>
      <header className="ynds-service-detail__header">
        {category ? <p className="ynds-service-detail__category">{category}</p> : null}
        <h1 id={headingId}>{title}</h1>
        <p className="ynds-service-detail__summary">{summary}</p>
        {action ? <div className="ynds-service-detail__action">{action}</div> : null}
      </header>

      {metadata.length > 0 ? (
        <dl className="ynds-service-detail__metadata">
          {metadata.map((item, index) => (
            <div key={index}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {sections.map((section, index) => (
        <section className="ynds-service-detail__section" key={index} aria-labelledby={`${headingId}-section-${index}`}>
          <h2 id={`${headingId}-section-${index}`}>{section.title}</h2>
          <div className="ynds-service-detail__content">{section.content}</div>
        </section>
      ))}
    </article>
  );
}

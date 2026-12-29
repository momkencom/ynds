import { useId, type ReactNode } from "react";

export type DocumentReviewStatus = "missing" | "submitted" | "reviewing" | "accepted" | "rejected";

export interface ReviewDocument {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  filename?: string;
  status: DocumentReviewStatus;
  statusLabel?: ReactNode;
  dateTime?: string;
  dateLabel?: ReactNode;
  action?: ReactNode;
}

export interface DocumentReviewListProps {
  title?: ReactNode;
  documents: readonly ReviewDocument[];
  missingLabel?: string;
  submittedLabel?: string;
  reviewingLabel?: string;
  acceptedLabel?: string;
  rejectedLabel?: string;
  emptyLabel?: ReactNode;
  className?: string;
}

export function DocumentReviewList({
  title = "Required documents",
  documents,
  missingLabel = "Required",
  submittedLabel = "Submitted",
  reviewingLabel = "Under review",
  acceptedLabel = "Accepted",
  rejectedLabel = "Needs correction",
  emptyLabel = "No documents are listed.",
  className,
}: DocumentReviewListProps) {
  const headingId = useId();
  const labels: Record<DocumentReviewStatus, string> = {
    missing: missingLabel,
    submitted: submittedLabel,
    reviewing: reviewingLabel,
    accepted: acceptedLabel,
    rejected: rejectedLabel,
  };

  return (
    <section className={["ynds-document-review", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {documents.length > 0 ? (
        <ul className="ynds-document-review__list">
          {documents.map((document) => (
            <li className={["ynds-document-review__item", `ynds-document-review__item--${document.status}`].join(" ")} key={document.id}>
              <div className="ynds-document-review__main">
                <h3>{document.title}</h3>
                {document.description ? <p>{document.description}</p> : null}
                {document.filename ? <p className="ynds-document-review__filename"><bdi>{document.filename}</bdi></p> : null}
                {document.dateTime ? <time dateTime={document.dateTime}>{document.dateLabel ?? document.dateTime}</time> : null}
              </div>
              <div className="ynds-document-review__meta">
                <span className="ynds-document-review__status">{document.statusLabel ?? labels[document.status]}</span>
                {document.action ? <div className="ynds-document-review__action">{document.action}</div> : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ynds-document-review__empty">{emptyLabel}</p>
      )}
    </section>
  );
}

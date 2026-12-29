import { useId, type ReactNode } from "react";

export type ApprovalStepStatus = "approved" | "current" | "pending" | "returned" | "rejected";

export interface ApprovalStep {
  id: string;
  title: ReactNode;
  role?: ReactNode;
  status: ApprovalStepStatus;
  statusLabel?: ReactNode;
  dateTime?: string;
  dateLabel?: ReactNode;
  note?: ReactNode;
}

export interface ApprovalWorkflowProps {
  title?: ReactNode;
  steps: readonly ApprovalStep[];
  timelineLabel?: string;
  approvedLabel?: string;
  currentLabel?: string;
  pendingLabel?: string;
  returnedLabel?: string;
  rejectedLabel?: string;
  className?: string;
}

export function ApprovalWorkflow({
  title = "Approval workflow",
  steps,
  timelineLabel = "Approval steps",
  approvedLabel = "Approved",
  currentLabel = "Awaiting decision",
  pendingLabel = "Pending",
  returnedLabel = "Returned for changes",
  rejectedLabel = "Rejected",
  className,
}: ApprovalWorkflowProps) {
  const headingId = useId();
  const currentStepId = steps.find((step) => step.status === "current")?.id;
  const labels: Record<ApprovalStepStatus, string> = {
    approved: approvedLabel,
    current: currentLabel,
    pending: pendingLabel,
    returned: returnedLabel,
    rejected: rejectedLabel,
  };

  return (
    <section className={["ynds-approval-workflow", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <ol className="ynds-approval-workflow__steps" aria-label={timelineLabel}>
        {steps.map((step) => (
          <li
            className={["ynds-approval-workflow__step", `ynds-approval-workflow__step--${step.status}`].join(" ")}
            key={step.id}
            aria-current={step.id === currentStepId ? "step" : undefined}
          >
            <div className="ynds-approval-workflow__header">
              <h3>{step.title}</h3>
              <span className="ynds-approval-workflow__status">{step.statusLabel ?? labels[step.status]}</span>
            </div>
            {step.role ? <p className="ynds-approval-workflow__role">{step.role}</p> : null}
            {step.note ? <p>{step.note}</p> : null}
            {step.dateTime ? <time dateTime={step.dateTime}>{step.dateLabel ?? step.dateTime}</time> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

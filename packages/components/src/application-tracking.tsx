import { useId, type ReactNode } from "react";

export type ApplicationStepState = "completed" | "current" | "upcoming" | "attention";

export interface ApplicationTrackingStep {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  state: ApplicationStepState;
  stateLabel?: ReactNode;
  dateTime?: string;
  dateLabel?: ReactNode;
}

export interface ApplicationTrackingProps {
  title?: ReactNode;
  referenceNumber: string;
  referenceLabel?: string;
  currentStatus: ReactNode;
  currentStatusLabel?: string;
  timelineLabel?: string;
  steps: readonly ApplicationTrackingStep[];
  completedLabel?: string;
  currentLabel?: string;
  upcomingLabel?: string;
  attentionLabel?: string;
  className?: string;
}

export function ApplicationTracking({
  title = "Application progress",
  referenceNumber,
  referenceLabel = "Reference number",
  currentStatus,
  currentStatusLabel = "Current status",
  timelineLabel = "Application status timeline",
  steps,
  completedLabel = "Completed",
  currentLabel = "In progress",
  upcomingLabel = "Upcoming",
  attentionLabel = "Action required",
  className,
}: ApplicationTrackingProps) {
  const headingId = useId();
  const currentStepId = steps.find((step) => step.state === "current")?.id;
  const stateLabels: Record<ApplicationStepState, string> = {
    completed: completedLabel,
    current: currentLabel,
    upcoming: upcomingLabel,
    attention: attentionLabel,
  };

  return (
    <section className={["ynds-application-tracking", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h2 className="ynds-application-tracking__heading" id={headingId}>{title}</h2>

      <dl className="ynds-application-tracking__summary">
        <div>
          <dt>{referenceLabel}</dt>
          <dd><bdi>{referenceNumber}</bdi></dd>
        </div>
        <div>
          <dt>{currentStatusLabel}</dt>
          <dd aria-live="polite" aria-atomic="true">{currentStatus}</dd>
        </div>
      </dl>

      <ol className="ynds-application-tracking__timeline" aria-label={timelineLabel}>
        {steps.map((step) => (
          <li
            className={["ynds-application-tracking__step", `ynds-application-tracking__step--${step.state}`].join(" ")}
            key={step.id}
            aria-current={step.id === currentStepId ? "step" : undefined}
          >
            <div className="ynds-application-tracking__step-header">
              <h3>{step.title}</h3>
              <span className="ynds-application-tracking__state">
                {step.stateLabel ?? stateLabels[step.state]}
              </span>
            </div>
            {step.description ? <p>{step.description}</p> : null}
            {step.dateTime ? (
              <time dateTime={step.dateTime}>{step.dateLabel ?? step.dateTime}</time>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

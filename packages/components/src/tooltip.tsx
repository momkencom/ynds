import { useId, type ReactNode } from "react";

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
}

export function Tooltip({ content, children }: TooltipProps) {
  const tooltipId = useId();
  return (
    <span className="ynds-tooltip" tabIndex={0} aria-describedby={tooltipId}>
      {children}
      <span id={tooltipId} role="tooltip" className="ynds-tooltip__content">{content}</span>
    </span>
  );
}

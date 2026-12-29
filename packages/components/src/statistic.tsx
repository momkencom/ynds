import type { ReactNode } from "react";

export interface StatisticProps {
  label: ReactNode;
  value: ReactNode;
  change?: ReactNode;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function Statistic({ label, value, change, trend = "neutral", className }: StatisticProps) {
  return (
    <dl className={["ynds-statistic", className].filter(Boolean).join(" ")}>
      <dt>{label}</dt>
      <dd className="ynds-statistic__value">{value}</dd>
      {change ? <dd className={`ynds-statistic__change ynds-statistic__change--${trend}`}>{change}</dd> : null}
    </dl>
  );
}

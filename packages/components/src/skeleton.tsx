import type { CSSProperties } from "react";

export interface SkeletonProps {
  variant?: "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
  className?: string;
}

export function Skeleton({ variant = "text", width, height, className }: SkeletonProps) {
  const style: CSSProperties = { width, height };
  return <span aria-hidden="true" className={["ynds-skeleton", `ynds-skeleton--${variant}`, className].filter(Boolean).join(" ")} style={style} />;
}

import type { ReactNode } from "react";

export interface DataTableColumn {
  key: string;
  label: ReactNode;
  render?: (row: Record<string, ReactNode>) => ReactNode;
}

export interface DataTableProps {
  columns: readonly DataTableColumn[];
  rows: readonly Record<string, ReactNode>[];
  rowKey?: string;
  emptyLabel?: ReactNode;
  caption?: ReactNode;
  className?: string;
}

export function DataTable({ columns, rows, rowKey, emptyLabel = "No records found", caption, className }: DataTableProps) {
  return (
    <div className={["ynds-data-table", className].filter(Boolean).join(" ")}>
      <table>
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={Math.max(columns.length, 1)}>{emptyLabel}</td></tr>
          ) : rows.map((row, index) => (
            <tr key={String(rowKey ? row[rowKey] : index)}>
              {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

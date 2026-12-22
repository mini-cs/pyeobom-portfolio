import type { ReactNode } from "react";
import styles from "./StackTable.module.css";

// `numeric`: cells after the row name are big figures (DESIGN 모양, 표).
// Wide table; at 720px and below each row becomes a block and each cell shows its column name above the value.
export default function StackTable({
  caption,
  columns,
  rows,
  numeric,
}: {
  caption: string;
  columns: { key: string; label: string }[];
  rows: Record<string, ReactNode>[];
  numeric?: boolean;
}) {
  const [first, ...rest] = columns;
  return (
    <table className={numeric ? `${styles.table} ${styles.numeric}` : styles.table}>
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} scope="col">
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            <th scope="row" data-label={first.label}>
              {row[first.key]}
            </th>
            {rest.map((c) => (
              <td key={c.key} data-label={c.label}>
                {row[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

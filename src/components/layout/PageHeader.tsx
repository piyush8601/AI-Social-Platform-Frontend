import type { ReactNode } from "react";
export function PageHeader({
  title,
  detail,
  action,
}: Readonly<{
  title: string;
  detail?: string;
  action?: ReactNode;
}>) {
  return (
    <div className="page-header">
      <div>
        <h2>{title}</h2>
        {detail && <p>{detail}</p>}
      </div>
      {action}
    </div>
  );
}

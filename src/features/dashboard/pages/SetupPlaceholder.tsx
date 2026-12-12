import { Construction } from "lucide-react";
import { PageHeader } from "../../../components/layout/PageHeader";

export function SetupPlaceholder({ title }: Readonly<{ title: string }>) {
  return (
    <>
      <PageHeader
        title={title}
        detail="This workspace section is ready for feature implementation."
      />
      <section className="panel placeholder">
        <span className="empty-icon">
          <Construction size={21} />
        </span>
        <strong>{title} setup</strong>
        <p>Feature workflows will be added in the next implementation step.</p>
      </section>
    </>
  );
}

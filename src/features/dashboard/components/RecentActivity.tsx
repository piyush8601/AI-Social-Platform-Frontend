import {
  CalendarClock,
  CheckCircle2,
  CircleX,
  Send,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { DashboardActivity } from "../services/dashboard.api";
import { EmptyState } from "../../../components/common/EmptyState";
import { formatDateTime } from "../../../utils/format";

const eventStyle: Record<
  DashboardActivity["type"],
  { title: string; tone: string; icon: LucideIcon }
> = {
  APPROVED: { title: "Post approved", tone: "green", icon: CheckCircle2 },
  REJECTED: { title: "Changes requested", tone: "red", icon: XCircle },
  SCHEDULED: { title: "Post scheduled", tone: "blue", icon: CalendarClock },
  PUBLISHED: {
    title: "Simulated publishing completed",
    tone: "green",
    icon: Send,
  },
  FAILED: { title: "Publishing failed", tone: "red", icon: CircleX },
};

export function RecentActivity({
  activities,
}: {
  activities: DashboardActivity[];
}) {
  return (
    <section className="panel dashboard-activity">
      <div className="panel-heading">
        <div>
          <h3>Recent activity</h3>
          <p>Approval decisions and publishing updates</p>
        </div>
        <span className="activity-count">{activities.length} recent</span>
      </div>
      {activities.length === 0 ? (
        <div className="dashboard-empty">
          <EmptyState
            title="No recent activity"
            detail="Approval decisions and publishing updates will show up here."
          />
        </div>
      ) : (
        <div className="activity-timeline">
          {activities.map((event) => {
            const style = eventStyle[event.type];
            const Icon = style.icon;
            const showMessage =
              event.message &&
              event.message !== "Post approved" &&
              event.message !== "Post rejected";
            return (
              <div className="activity-event" key={`${event.type}-${event.id}`}>
                <span className={`activity-event-icon ${style.tone}`}>
                  <Icon size={14} />
                </span>
                <div className="activity-event-copy">
                  <strong>{style.title}</strong>
                  <small>
                    {event.topic} · {event.businessName}
                  </small>
                  {showMessage && <p>{event.message}</p>}
                </div>
                <time>{formatDateTime(event.createdAt)}</time>
              </div>
            );
          })}
        </div>
      )}
      <div className="sim-banner">
        <span className="pulse-dot" />
        <div>
          <strong>Publishing is simulated</strong>
          <small>Activity reflects the backend mock provider.</small>
        </div>
      </div>
    </section>
  );
}

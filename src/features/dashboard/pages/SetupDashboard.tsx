import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  FileText,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../../components/layout/PageHeader";
import { StatCard } from "../../../components/dashboard/StatCard";
import { RecentPosts } from "../../../components/dashboard/RecentPosts";
import { Button } from "../../../components/common/Button";
import { EmptyState } from "../../../components/common/EmptyState";
import { ErrorMessage } from "../../../components/common/ErrorMessage";
import { Loader } from "../../../components/common/Loader";
import { RecentActivity } from "../components/RecentActivity";
import { useDashboard } from "../hooks/useDashboard";

export function SetupDashboard() {
  const dashboard = useDashboard();
  const pageHeader = (
    <PageHeader
      title="Your content at a glance"
      detail="Plan, review, and manage social content from one workspace."
      action={
        <Link className="button button-primary" to="/posts">
          <Send size={15} /> Create a post
        </Link>
      }
    />
  );
  if (dashboard.isPending)
    return (
      <>
        {pageHeader}
        <div className="dashboard-loading panel">
          <Loader label="Loading your workspace" />
        </div>
      </>
    );
  if (dashboard.isError || !dashboard.data)
    return (
      <>
        {pageHeader}
        <div className="dashboard-load-error panel">
          <EmptyState
            title="Dashboard data couldn't load"
            detail="The dashboard uses your business, post, approval, and publishing APIs. Check the API connection and retry."
            action={
              <>
                <ErrorMessage error={dashboard.error} />
                <Button
                  variant="secondary"
                  onClick={() => void dashboard.refetch()}
                >
                  <RefreshCw size={14} /> Try again
                </Button>
              </>
            }
          />
        </div>
      </>
    );
  const data = dashboard.data;
  const stats = [
    {
      label: "Total posts",
      value: data.stats.totalPosts,
      hint: "Across all businesses",
      icon: FileText,
      tone: "violet",
    },
    {
      label: "Drafts",
      value: data.stats.draftPosts,
      hint: "Ready to be reviewed",
      icon: Sparkles,
      tone: "blue",
    },
    {
      label: "Pending approvals",
      value: data.stats.pendingApprovals,
      hint: "Waiting for a decision",
      icon: BadgeCheck,
      tone: "amber",
    },
    {
      label: "Scheduled",
      value: data.stats.scheduledPosts,
      hint: "Queued for later",
      icon: CalendarClock,
      tone: "green",
    },
    {
      label: "Published",
      value: data.stats.publishedPosts,
      hint: "Completed by mock provider",
      icon: Send,
      tone: "green",
    },
    {
      label: "Failed jobs",
      value: data.stats.failedPublishingJobs,
      hint: "Need attention",
      icon: AlertTriangle,
      tone: "red",
    },
  ];

  return (
    <>
      {pageHeader}
      <div className="stat-grid dashboard-stats">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
      <div className="dashboard-grid dashboard-main-grid">
        <div className="dashboard-left-column">
          <RecentPosts posts={data.recentPosts} />
          <section className="panel dashboard-workspace">
            <div className="panel-heading">
              <div>
                <h3>Workspace setup</h3>
                <p>Keep your content workflow moving.</p>
              </div>
              <Activity size={17} className="workspace-activity-icon" />
            </div>
            <div className="workspace-links">
              <Link to="/businesses">
                <span className="workspace-link-icon">
                  <Sparkles size={15} />
                </span>
                <span>
                  <strong>Business profiles</strong>
                  <small>Manage brands and define your voice</small>
                </span>
                <span className="workspace-arrow">→</span>
              </Link>
              <Link to="/approvals">
                <span className="workspace-link-icon amber">
                  <BadgeCheck size={15} />
                </span>
                <span>
                  <strong>Approval center</strong>
                  <small>Review content before it's scheduled</small>
                </span>
                <span className="workspace-arrow">→</span>
              </Link>
              <Link to="/publishing">
                <span className="workspace-link-icon blue">
                  <CalendarClock size={15} />
                </span>
                <span>
                  <strong>Publishing queue</strong>
                  <small>Schedule approved posts and see job history</small>
                </span>
                <span className="workspace-arrow">→</span>
              </Link>
            </div>
          </section>
        </div>
        <RecentActivity activities={data.recentActivity} />
      </div>
    </>
  );
}

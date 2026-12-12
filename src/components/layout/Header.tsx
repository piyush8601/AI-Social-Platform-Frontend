import { Bell, Search } from "lucide-react";
import { useLocation } from "react-router-dom";
const titles: Record<string, string> = {
  "/": "Overview",
  "/businesses": "Businesses",
  "/posts": "Posts",
  "/approvals": "Approval center",
  "/publishing": "Publishing",
  "/studio": "AI Content Studio",
};
export function Header() {
  const location = useLocation();
  const title = titles[location.pathname] || "Social Studio";
  return (
    <header className="topbar">
      <div>
        <div className="breadcrumb">
          Workspace <span>/</span> {title}
        </div>
        <h1>{title}</h1>
      </div>
      <div className="top-actions">
        <span className="date-pill">Content workspace</span>
        <button className="icon-button search-button" aria-label="Search">
          <Search size={18} />
        </button>
        <button
          className="icon-button notification-button"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <i />
        </button>
      </div>
    </header>
  );
}

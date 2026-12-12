import { Facebook, Instagram } from "lucide-react";
import type { DashboardPost } from "../../features/dashboard/services/dashboard.api";
import { StatusBadge } from "../common/StatusBadge";
import { EmptyState } from "../common/EmptyState";
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/format";

export function RecentPosts({ posts }: Readonly<{ posts: DashboardPost[] }>) {
  return (
    <section className="panel recent-posts-panel">
      <div className="panel-heading">
        <div>
          <h3>Recent posts</h3>
          <p>Your latest content across businesses</p>
        </div>
        <Link to="/posts" className="text-link">
          View all →
        </Link>
      </div>
      {posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          detail="Create a draft to start planning content."
          action={
            <Link to="/posts" className="text-link">
              Create your first post →
            </Link>
          }
        />
      ) : (
        <div className="recent-post-list">
          {posts.map((post) => (
            <article className="recent-post-row" key={post.id}>
              <div className="recent-post-copy">
                <strong title={post.topic}>{post.topic}</strong>
                <span>{post.businessName}</span>
              </div>
              <div className="recent-post-platforms">
                {post.platforms.map((platform) => (
                  <span
                    className={`recent-platform ${platform.toLowerCase()}`}
                    key={platform}
                    title={platform === "FACEBOOK" ? "Facebook" : "Instagram"}
                  >
                    {platform === "FACEBOOK" ? (
                      <Facebook size={12} />
                    ) : (
                      <Instagram size={12} />
                    )}
                  </span>
                ))}
              </div>
              <time>{formatDate(post.updatedAt)}</time>
              <StatusBadge status={post.status} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

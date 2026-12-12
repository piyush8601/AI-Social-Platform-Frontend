import { useState } from "react";
import {
  Check,
  Eye,
  FilePlus2,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import { useBusinesses } from "../../businesses/hooks/useBusinesses";
import {
  useCreatePost,
  useDeletePost,
  usePosts,
  useSubmitPost,
  useUpdatePost,
} from "../hooks/usePosts";
import { PostForm } from "../components/PostForm";
import type {
  Post,
  PostInput,
  PostStatus,
  SocialPlatform,
} from "../../../types/post.types";
import { PageHeader } from "../../../components/layout/PageHeader";
import { Button } from "../../../components/common/Button";
import { EmptyState } from "../../../components/common/EmptyState";
import { Loader } from "../../../components/common/Loader";
import { Modal } from "../../../components/common/Modal";
import { ConfirmDialog } from "../../../components/common/ConfirmDialog";
import { Input, Select } from "../../../components/common/Input";
import { StatusBadge } from "../../../components/common/StatusBadge";
import { useToast } from "../../../components/common/Toast";
import { getApiError } from "../../../services/api";
import { formatDate } from "../../../utils/format";

const statuses: PostStatus[] = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "QUEUED",
  "PROCESSING",
  "PUBLISHED",
  "FAILED",
];
const statusLabel: Record<PostStatus, string> = {
  DRAFT: "Draft",
  PENDING_APPROVAL: "Needs review",
  APPROVED: "Approved",
  REJECTED: "Changes requested",
  SCHEDULED: "Scheduled",
  QUEUED: "Queued",
  PROCESSING: "Publishing",
  PUBLISHED: "Published",
  FAILED: "Failed",
};

export function PostsPage() {
  const [filters, setFilters] = useState<{
    businessId: string;
    status: string;
    platform: string;
  }>({ businessId: "", status: "", platform: "" });
  const [search, setSearch] = useState("");
  const [editingPost, setEditingPost] = useState<Post | null | undefined>(
    undefined,
  );
  const [viewingPost, setViewingPost] = useState<Post | null>(null);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);
  const businesses = useBusinesses();
  const postsQuery = usePosts({
    ...(filters.businessId ? { businessId: filters.businessId } : {}),
    ...(filters.status ? { status: filters.status as PostStatus } : {}),
    ...(filters.platform
      ? { platform: filters.platform as SocialPlatform }
      : {}),
  });
  const create = useCreatePost();
  const update = useUpdatePost();
  const remove = useDeletePost();
  const submit = useSubmitPost();
  const toast = useToast();
  const savePost = (input: PostInput) => {
    if (editingPost)
      update.mutate(
        { id: editingPost.id, input },
        {
          onSuccess: () => {
            toast("Draft saved");
            setEditingPost(undefined);
          },
          onError: (error) => toast(getApiError(error)),
        },
      );
    else
      create.mutate(input, {
        onSuccess: () => {
          toast("Draft created");
          setEditingPost(undefined);
        },
        onError: (error) => toast(getApiError(error)),
      });
  };
  const filteredPosts = (postsQuery.data || []).filter((post) =>
    `${post.topic} ${post.caption} ${post.business?.name || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const openEdit = (post: Post) => setEditingPost(post);

  return (
    <>
      <PageHeader
        title="Posts"
        detail="Create drafts, refine content, and move approved work into review."
        action={
          <Button onClick={() => setEditingPost(null)}>
            <Plus size={15} /> Create draft
          </Button>
        }
      />
      <section className="panel posts-panel">
        <div className="posts-toolbar">
          <div className="posts-search">
            <Search size={15} />
            <Input
              aria-label="Search posts"
              placeholder="Search posts"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="filter-controls">
            <Select
              aria-label="Filter by business"
              value={filters.businessId}
              onChange={(event) =>
                setFilters({ ...filters, businessId: event.target.value })
              }
            >
              <option value="">All businesses</option>
              {(businesses.data || []).map((business) => (
                <option key={business.id} value={business.id}>
                  {business.name}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(event) =>
                setFilters({ ...filters, status: event.target.value })
              }
            >
              <option value="">All statuses</option>
              {statuses.map((status) => (
                <option value={status} key={status}>
                  {statusLabel[status]}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by platform"
              value={filters.platform}
              onChange={(event) =>
                setFilters({ ...filters, platform: event.target.value })
              }
            >
              <option value="">All platforms</option>
              <option value="FACEBOOK">Facebook</option>
              <option value="INSTAGRAM">Instagram</option>
            </Select>
          </div>
        </div>
        {businesses.isError && (
          <div className="inline-warning">
            Business profiles could not load. Try again before creating a post.
          </div>
        )}
        {postsQuery.isPending ? (
          <Loader label="Loading posts" />
        ) : postsQuery.isError ? (
          <div className="posts-empty">
            <EmptyState
              title="Posts couldn't load"
              detail="The posts endpoint returned an error. Check your API connection."
              action={
                <Button
                  variant="secondary"
                  onClick={() => void postsQuery.refetch()}
                >
                  Try again
                </Button>
              }
            />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="posts-empty">
            <EmptyState
              title={
                postsQuery.data?.length ||
                search ||
                filters.businessId ||
                filters.status ||
                filters.platform
                  ? "No posts match these filters"
                  : "No posts yet"
              }
              detail="Create a draft to start planning social content."
              action={
                <Button onClick={() => setEditingPost(null)}>
                  <FilePlus2 size={14} /> Create draft
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="posts-list-heading">
              <span>
                {filteredPosts.length}{" "}
                {filteredPosts.length === 1 ? "post" : "posts"}
              </span>
              <span>CONTENT WORKSPACE</span>
            </div>
            <div className="post-list">
              {filteredPosts.map((post) => (
                <article className="post-row" key={post.id}>
                  <div className="post-row-main">
                    <div
                      className={`post-type-icon ${post.status.toLowerCase()}`}
                    >
                      <FilePlus2 size={17} />
                    </div>
                    <button
                      className="post-title-button"
                      onClick={() => setViewingPost(post)}
                    >
                      <strong>{post.topic}</strong>
                      <small>{post.caption}</small>
                    </button>
                  </div>
                  <div className="post-row-business">
                    <span className="row-label">BUSINESS</span>
                    <strong>
                      {post.business?.name ||
                        businesses.data?.find(
                          (business) => business.id === post.businessId,
                        )?.name ||
                        "—"}
                    </strong>
                  </div>
                  <div className="post-row-platforms">
                    <span className="row-label">CHANNELS</span>
                    <div className="platform-cell">
                      {post.platforms.map((platform) => (
                        <span
                          key={platform}
                          className={`platform-pill ${platform.toLowerCase()}`}
                        >
                          {platform === "FACEBOOK" ? "f" : "◎"}{" "}
                          {platform === "FACEBOOK" ? "Facebook" : "Instagram"}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="post-row-updated">
                    <span className="row-label">UPDATED</span>
                    <span>{formatDate(post.updatedAt)}</span>
                  </div>
                  <div className="post-row-status">
                    <StatusBadge status={post.status} />
                  </div>
                  <div className="post-row-actions">
                    <button
                      className="icon-button"
                      title="Preview"
                      aria-label={`Preview ${post.topic}`}
                      onClick={() => setViewingPost(post)}
                    >
                      <Eye size={15} />
                    </button>
                    {(post.status === "DRAFT" ||
                      post.status === "REJECTED") && (
                      <button
                        className="icon-button"
                        title="Edit"
                        aria-label={`Edit ${post.topic}`}
                        onClick={() => openEdit(post)}
                      >
                        <Pencil size={15} />
                      </button>
                    )}
                    {post.status === "DRAFT" && (
                      <button
                        className="icon-button"
                        title="Submit for approval"
                        aria-label={`Submit ${post.topic} for approval`}
                        onClick={() =>
                          submit.mutate(post.id, {
                            onSuccess: () =>
                              toast("Post submitted for approval"),
                            onError: (error) => toast(getApiError(error)),
                          })
                        }
                      >
                        <Send size={15} />
                      </button>
                    )}
                    {post.status === "DRAFT" && (
                      <button
                        className="icon-button danger-icon"
                        title="Delete draft"
                        aria-label={`Delete ${post.topic}`}
                        onClick={() => setDeletingPost(post)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                    {post.status === "REJECTED" && (
                      <button
                        className="icon-button"
                        title="Resubmit for approval"
                        aria-label={`Resubmit ${post.topic}`}
                        onClick={() =>
                          submit.mutate(post.id, {
                            onSuccess: () =>
                              toast("Post resubmitted for approval"),
                            onError: (error) => toast(getApiError(error)),
                          })
                        }
                      >
                        <Check size={15} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
      {editingPost !== undefined && (
        <Modal
          title={editingPost ? "Edit post draft" : "Create a post draft"}
          onClose={() => setEditingPost(undefined)}
        >
          <PostForm
            post={editingPost || undefined}
            businesses={businesses.data || []}
            busy={create.isPending || update.isPending}
            onCancel={() => setEditingPost(undefined)}
            onSubmit={savePost}
          />
        </Modal>
      )}
      {viewingPost && (
        <PostPreview
          post={viewingPost}
          businessName={
            businesses.data?.find(
              (business) => business.id === viewingPost.businessId,
            )?.name || viewingPost.business?.name
          }
          onClose={() => setViewingPost(null)}
          onEdit={
            viewingPost.status === "DRAFT" || viewingPost.status === "REJECTED"
              ? () => {
                  setEditingPost(viewingPost);
                  setViewingPost(null);
                }
              : undefined
          }
        />
      )}
      {deletingPost && (
        <ConfirmDialog
          title="Delete this draft?"
          detail={`“${deletingPost.topic}” will be permanently deleted.`}
          busy={remove.isPending}
          onCancel={() => setDeletingPost(null)}
          onConfirm={() =>
            remove.mutate(deletingPost.id, {
              onSuccess: () => {
                toast("Draft deleted");
                setDeletingPost(null);
              },
              onError: (error) => toast(getApiError(error)),
            })
          }
        />
      )}
    </>
  );
}

function PostPreview({
  post,
  businessName,
  onEdit,
  onClose,
}: {
  post: Post;
  businessName?: string;
  onEdit?: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title="Post preview" onClose={onClose}>
      <div className="post-preview">
        <div className="preview-brand">
          <div className="business-logo">
            {businessName?.slice(0, 1).toUpperCase() || "S"}
          </div>
          <div>
            <strong>{businessName || "Business"}</strong>
            <small>{formatDate(post.createdAt)}</small>
          </div>
          <StatusBadge status={post.status} />
        </div>
        <div className="preview-topic">{post.topic}</div>
        <p>{post.caption}</p>
        {post.hashtags.length > 0 && (
          <div className="preview-hashtags">
            {post.hashtags.map((tag) => `#${tag}`).join(" ")}
          </div>
        )}
        {post.cta && <div className="preview-cta">{post.cta}</div>}
        <div className="preview-platforms">
          {post.platforms.map((platform) => (
            <span
              className={`platform-pill ${platform.toLowerCase()}`}
              key={platform}
            >
              {platform === "FACEBOOK" ? "f Facebook" : "◎ Instagram"}
            </span>
          ))}
        </div>
        {onEdit && (
          <div className="form-actions">
            <Button onClick={onEdit}>
              <Pencil size={14} /> Edit draft
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

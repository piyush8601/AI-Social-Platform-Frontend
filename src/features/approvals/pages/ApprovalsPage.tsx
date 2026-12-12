import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  BadgeCheck,
  Check,
  Clock3,
  Eye,
  MessageSquareWarning,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Approval } from "../../../types/approval.types";
import type { Post } from "../../../types/post.types";
import { useBusinesses } from "../../businesses/hooks/useBusinesses";
import {
  useApprovalRecords,
  useApprovePost,
  usePendingApprovals,
  useRejectPost,
} from "../hooks/useApprovals";
import { ApprovalHistory } from "../components/ApprovalHistory";
import { PageHeader } from "../../../components/layout/PageHeader";
import { Button } from "../../../components/common/Button";
import { EmptyState } from "../../../components/common/EmptyState";
import { ErrorMessage } from "../../../components/common/ErrorMessage";
import { Loader } from "../../../components/common/Loader";
import { Modal } from "../../../components/common/Modal";
import { Input, Textarea } from "../../../components/common/Input";
import { StatusBadge } from "../../../components/common/StatusBadge";
import { useToast } from "../../../components/common/Toast";
import { getApiError } from "../../../services/api";
import { formatDate, formatDateTime } from "../../../utils/format";

const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Please add a reason for the requested changes.")
    .max(1000, "Reason must be 1000 characters or less."),
});
type RejectValues = z.infer<typeof rejectSchema>;

export function ApprovalsPage() {
  const [tab, setTab] = useState<"pending" | "history">("pending");
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [rejectingPost, setRejectingPost] = useState<Post | null>(null);
  const pending = usePendingApprovals();
  const history = useApprovalRecords();
  const businesses = useBusinesses();
  const approve = useApprovePost();
  const reject = useRejectPost();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectValues>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: "" },
  });

  const businessName = (post: Post) =>
    post.business?.name ||
    businesses.data?.find((business) => business.id === post.businessId)
      ?.name ||
    "Business";
  const visiblePending = (pending.data || []).filter((post) =>
    `${post.topic} ${post.caption} ${businessName(post)}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const decisions = (history.data || []).filter((entry) =>
    `${entry.post?.topic || ""} ${entry.reason || ""} ${entry.action}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const doApprove = (post: Post) =>
    approve.mutate(post.id, {
      onSuccess: () => {
        toast("Post approved");
        if (selectedPost?.id === post.id) setSelectedPost(null);
      },
      onError: (error) => toast(getApiError(error)),
    });
  const doReject = (values: RejectValues) => {
    if (!rejectingPost) return;
    reject.mutate(
      { postId: rejectingPost.id, reason: values.reason.trim() },
      {
        onSuccess: () => {
          toast("Changes requested");
          setRejectingPost(null);
          reset();
          if (selectedPost?.id === rejectingPost.id) setSelectedPost(null);
        },
        onError: (error) => toast(getApiError(error)),
      },
    );
  };

  return (
    <>
      <PageHeader
        title="Approval center"
        detail="Review content before it moves toward publishing."
      />
      <div className="approval-summary-grid">
        <div className="approval-summary-card">
          <span className="approval-summary-icon amber">
            <Clock3 size={17} />
          </span>
          <div>
            <small>AWAITING REVIEW</small>
            <strong>{pending.data?.length ?? "—"}</strong>
          </div>
        </div>
        <div className="approval-summary-card">
          <span className="approval-summary-icon green">
            <ShieldCheck size={17} />
          </span>
          <div>
            <small>RECENT DECISIONS</small>
            <strong>{history.data?.length ?? "—"}</strong>
          </div>
        </div>
        <div className="approval-note">
          <BadgeCheck size={17} />
          <span>
            <strong>Review before publishing</strong>
            <small>
              Approving a post unlocks simulated publishing actions.
            </small>
          </span>
        </div>
      </div>
      <section className="panel approval-panel">
        <div className="approval-toolbar">
          <div className="approval-tabs">
            <button
              className={tab === "pending" ? "active" : ""}
              onClick={() => setTab("pending")}
            >
              Pending <span>{pending.data?.length ?? 0}</span>
            </button>
            <button
              className={tab === "history" ? "active" : ""}
              onClick={() => setTab("history")}
            >
              Decision history
            </button>
          </div>
          <label className="approval-search">
            <Search size={15} />
            <Input
              placeholder="Search reviews"
              aria-label="Search reviews"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        {tab === "pending" ? (
          pending.isPending ? (
            <Loader label="Loading pending posts" />
          ) : pending.isError ? (
            <div className="approval-error">
              <ErrorMessage error={pending.error} />
              <Button
                variant="secondary"
                onClick={() => void pending.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : visiblePending.length === 0 ? (
            <div className="approval-empty">
              <EmptyState
                title={
                  search ? "No reviews match your search" : "All caught up"
                }
                detail={
                  search
                    ? "Try another search term."
                    : "New posts submitted for approval will appear here."
                }
              />
            </div>
          ) : (
            <div className="pending-list">
              {visiblePending.map((post) => (
                <article className="approval-card" key={post.id}>
                  <div className="approval-card-top">
                    <span className="review-label">
                      <span className="review-dot" /> READY FOR REVIEW
                    </span>
                    <span className="review-date">
                      Submitted {formatDate(post.updatedAt)}
                    </span>
                  </div>
                  <div className="approval-card-title">
                    <div className="business-logo">
                      {businessName(post).slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <small>{businessName(post)}</small>
                      <h3>{post.topic}</h3>
                    </div>
                    <StatusBadge status={post.status} />
                  </div>
                  <p className="approval-caption">{post.caption}</p>
                  {post.hashtags.length > 0 && (
                    <div className="approval-hashtags">
                      {post.hashtags.map((tag) => `#${tag}`).join(" ")}
                    </div>
                  )}
                  {post.cta && (
                    <div className="approval-cta">
                      <span>CALL TO ACTION</span>
                      {post.cta}
                    </div>
                  )}
                  <div className="approval-card-bottom">
                    <div className="platform-cell">
                      {post.platforms.map((platform) => (
                        <span
                          key={platform}
                          className={`platform-pill ${platform.toLowerCase()}`}
                        >
                          {platform === "FACEBOOK"
                            ? "f Facebook"
                            : "◎ Instagram"}
                        </span>
                      ))}
                    </div>
                    <div className="approval-card-actions">
                      <Button
                        variant="secondary"
                        onClick={() => setSelectedPost(post)}
                      >
                        <Eye size={14} /> Preview
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setRejectingPost(post);
                          reset();
                        }}
                      >
                        <X size={14} /> Request changes
                      </Button>
                      <Button
                        onClick={() => doApprove(post)}
                        busy={
                          approve.isPending && approve.variables === post.id
                        }
                      >
                        <Check size={14} /> Approve
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : history.isPending ? (
          <Loader label="Loading decision history" />
        ) : history.isError ? (
          <div className="approval-error">
            <ErrorMessage error={history.error} />
            <Button variant="secondary" onClick={() => void history.refetch()}>
              Try again
            </Button>
          </div>
        ) : decisions.length === 0 ? (
          <div className="approval-empty">
            <EmptyState
              title={
                search ? "No decisions match your search" : "No decisions yet"
              }
              detail="Approval and change requests will be recorded here."
            />
          </div>
        ) : (
          <div className="decision-list">
            {decisions.map((entry) => (
              <DecisionRow
                key={entry.id}
                entry={entry}
                onOpen={() => entry.post && setSelectedPost(entry.post)}
              />
            ))}
          </div>
        )}
      </section>
      {rejectingPost && (
        <Modal title="Request changes" onClose={() => setRejectingPost(null)}>
          <form
            className="reject-form"
            noValidate
            onSubmit={handleSubmit(doReject)}
          >
            <div className="reject-context">
              <span>POST</span>
              <strong>{rejectingPost.topic}</strong>
              <small>{businessName(rejectingPost)}</small>
            </div>
            <label>
              What should be revised?
              <Textarea
                rows={4}
                maxLength={1000}
                placeholder="For example: Please revise the caption to match our brand voice."
                {...register("reason")}
              />
              {errors.reason && (
                <small className="field-error">{errors.reason.message}</small>
              )}
            </label>
            <p className="reject-note">
              The post will return to the author as a rejected draft they can
              edit and resubmit.
            </p>
            <div className="form-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRejectingPost(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="danger" busy={reject.isPending}>
                <MessageSquareWarning size={14} /> Request changes
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {selectedPost && (
        <Modal title="Review post" onClose={() => setSelectedPost(null)}>
          <div className="review-preview">
            <div className="review-preview-head">
              <div className="business-logo">
                {businessName(selectedPost).slice(0, 1).toUpperCase()}
              </div>
              <div>
                <strong>{businessName(selectedPost)}</strong>
                <small>Updated {formatDate(selectedPost.updatedAt)}</small>
              </div>
              <StatusBadge status={selectedPost.status} />
            </div>
            <h3>{selectedPost.topic}</h3>
            <p>{selectedPost.caption}</p>
            {selectedPost.hashtags.length > 0 && (
              <div className="approval-hashtags">
                {selectedPost.hashtags.map((tag) => `#${tag}`).join(" ")}
              </div>
            )}
            {selectedPost.cta && (
              <div className="approval-cta">
                <span>CALL TO ACTION</span>
                {selectedPost.cta}
              </div>
            )}
            <div className="preview-platforms">
              {selectedPost.platforms.map((platform) => (
                <span
                  className={`platform-pill ${platform.toLowerCase()}`}
                  key={platform}
                >
                  {platform === "FACEBOOK" ? "f Facebook" : "◎ Instagram"}
                </span>
              ))}
            </div>
            <div className="review-history-block">
              <div className="review-history-title">
                <Clock3 size={15} />
                <strong>Approval history</strong>
              </div>
              <ApprovalHistory postId={selectedPost.id} />
            </div>
            {selectedPost.status === "PENDING_APPROVAL" && (
              <div className="form-actions">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setRejectingPost(selectedPost);
                    setSelectedPost(null);
                    reset();
                  }}
                >
                  <X size={14} /> Request changes
                </Button>
                <Button
                  busy={
                    approve.isPending && approve.variables === selectedPost.id
                  }
                  onClick={() => doApprove(selectedPost)}
                >
                  <Check size={14} /> Approve post
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

function DecisionRow({
  entry,
  onOpen,
}: {
  entry: Approval;
  onOpen: () => void;
}) {
  const approved = entry.action === "APPROVED";
  return (
    <article className="decision-row">
      <div className={`approval-event-icon ${entry.action.toLowerCase()}`}>
        {approved ? <Check size={14} /> : <X size={14} />}
      </div>
      <div className="decision-body">
        <div className="decision-title">
          <strong>{entry.post?.topic || "Post review"}</strong>
          <span
            className={`decision-label ${approved ? "approved" : "rejected"}`}
          >
            {approved ? "Approved" : "Changes requested"}
          </span>
        </div>
        <small>
          {entry.post?.business?.name || "Business"} ·{" "}
          {formatDateTime(entry.createdAt)}
        </small>
        {entry.reason && <p>{entry.reason}</p>}
      </div>
      {entry.post && (
        <button className="details-link" onClick={onOpen}>
          View post →
        </button>
      )}
    </article>
  );
}

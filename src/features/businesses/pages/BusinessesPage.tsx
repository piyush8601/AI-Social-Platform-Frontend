import { useState } from "react";
import {
  Building2,
  Globe2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { BusinessForm } from "../components/BusinessForm";
import {
  useBusinesses,
  useCreateBusiness,
  useDeleteBusiness,
  useUpdateBusiness,
  useBusiness,
} from "../hooks/useBusinesses";
import type { Business, BusinessInput } from "../../../types/business.types";
import { PageHeader } from "../../../components/layout/PageHeader";
import { Button } from "../../../components/common/Button";
import { EmptyState } from "../../../components/common/EmptyState";
import { Loader } from "../../../components/common/Loader";
import { Modal } from "../../../components/common/Modal";
import { ConfirmDialog } from "../../../components/common/ConfirmDialog";
import { Input } from "../../../components/common/Input";
import { useToast } from "../../../components/common/Toast";
import { getApiError } from "../../../services/api";

export function BusinessesPage() {
  const [search, setSearch] = useState("");
  const [formBusiness, setFormBusiness] = useState<Business | null | undefined>(
    undefined,
  );
  const [deleteBusiness, setDeleteBusiness] = useState<Business | null>(null);
  const [detailBusiness, setDetailBusiness] = useState<Business | null>(null);
  const query = useBusinesses();
  const create = useCreateBusiness();
  const update = useUpdateBusiness();
  const remove = useDeleteBusiness();
  const toast = useToast();
  const detail = useBusinessRefresh(detailBusiness?.id);

  const save = (input: BusinessInput) => {
    if (formBusiness)
      update.mutate(
        { id: formBusiness.id, input },
        {
          onSuccess: (business) => {
            toast("Business details updated");
            setFormBusiness(undefined);
            if (detailBusiness?.id === business.id) setDetailBusiness(business);
          },
          onError: (error) => toast(getApiError(error)),
        },
      );
    else
      create.mutate(input, {
        onSuccess: () => {
          toast("Business created");
          setFormBusiness(undefined);
        },
        onError: (error) => toast(getApiError(error)),
      });
  };
  const visible = (query.data || []).filter((business) =>
    `${business.name} ${business.industry} ${business.targetAudience}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Business profiles"
        detail="Manage the brands and audience details behind your content."
        action={
          <Button onClick={() => setFormBusiness(null)}>
            <Plus size={15} /> Add business
          </Button>
        }
      />
      <section className="panel business-panel">
        <div className="list-toolbar">
          <div>
            <strong>{query.data?.length ?? "—"} businesses</strong>
            <span> in this workspace</span>
          </div>
          <div className="search-field">
            <Search size={15} />
            <Input
              aria-label="Search businesses"
              placeholder="Search businesses"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
        {query.isPending ? (
          <Loader label="Loading businesses" />
        ) : query.isError ? (
          <EmptyState
            title="Businesses couldn't load"
            detail="Check the API connection and try again."
            action={
              <Button variant="secondary" onClick={() => void query.refetch()}>
                Try again
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            title={
              query.data?.length
                ? "No matching businesses"
                : "No businesses yet"
            }
            detail={
              query.data?.length
                ? "Try another search term."
                : "Add a business profile to start organizing content."
            }
            action={
              !query.data?.length ? (
                <Button onClick={() => setFormBusiness(null)}>
                  <Plus size={14} /> Add business
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="business-grid">
            {visible.map((business) => (
              <article className="business-card" key={business.id}>
                <div className="business-card-head">
                  <div className="business-logo">
                    {business.name.trim().slice(0, 1).toUpperCase() || (
                      <Building2 size={18} />
                    )}
                  </div>
                  <div className="business-card-actions">
                    <button
                      className="icon-button"
                      aria-label={`Edit ${business.name}`}
                      title="Edit"
                      onClick={() => setFormBusiness(business)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="icon-button danger-icon"
                      aria-label={`Delete ${business.name}`}
                      title="Delete"
                      onClick={() => setDeleteBusiness(business)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <button
                  className="business-name-button"
                  onClick={() => setDetailBusiness(business)}
                >
                  <h3>{business.name}</h3>
                </button>
                <span className="industry-tag">{business.industry}</span>
                <p className="business-description">{business.description}</p>
                <div className="business-meta">
                  <span>
                    <Users size={13} />
                    {business.targetAudience || "Audience not set"}
                  </span>
                  {business.website && (
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Globe2 size={13} />
                      Website
                    </a>
                  )}
                </div>
                <div className="business-card-bottom">
                  <div className="chip-list">
                    {(business.productsServices || [])
                      .slice(0, 3)
                      .map((item) => (
                        <span className="soft-chip" key={item}>
                          {item}
                        </span>
                      ))}
                    {business.productsServices?.length > 3 && (
                      <span className="soft-chip">
                        +{business.productsServices.length - 3}
                      </span>
                    )}
                  </div>
                  <button
                    className="details-link"
                    onClick={() => setDetailBusiness(business)}
                  >
                    Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {formBusiness !== undefined && (
        <Modal
          title={formBusiness ? "Edit business profile" : "Add a business"}
          onClose={() => setFormBusiness(undefined)}
        >
          <BusinessForm
            business={formBusiness || undefined}
            busy={create.isPending || update.isPending}
            onCancel={() => setFormBusiness(undefined)}
            onSubmit={save}
          />
        </Modal>
      )}
      {deleteBusiness && (
        <ConfirmDialog
          title="Delete this business?"
          detail={`“${deleteBusiness.name}” will be removed. The backend may prevent deletion if posts are associated with this business.`}
          busy={remove.isPending}
          onCancel={() => setDeleteBusiness(null)}
          onConfirm={() =>
            remove.mutate(deleteBusiness.id, {
              onSuccess: () => {
                toast("Business deleted");
                setDeleteBusiness(null);
                if (detailBusiness?.id === deleteBusiness.id)
                  setDetailBusiness(null);
              },
              onError: (error) => toast(getApiError(error)),
            })
          }
        />
      )}
      {detailBusiness && (
        <Modal title="Business profile" onClose={() => setDetailBusiness(null)}>
          <BusinessDetail
            business={detail.data || detailBusiness}
            onEdit={() => {
              setFormBusiness(detail.data || detailBusiness);
              setDetailBusiness(null);
            }}
          />
        </Modal>
      )}
    </>
  );
}

function useBusinessRefresh(id?: string) {
  return useBusiness(id || "");
}

function BusinessDetail({
  business,
  onEdit,
}: {
  business: Business;
  onEdit: () => void;
}) {
  return (
    <div className="business-detail">
      <div className="detail-identity">
        <div className="business-logo">
          {business.name.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <h3>{business.name}</h3>
          <span className="industry-tag">{business.industry}</span>
        </div>
      </div>
      <p>{business.description}</p>
      <div className="detail-block">
        <span>Target audience</span>
        <strong>{business.targetAudience}</strong>
      </div>
      <div className="detail-block">
        <span>Preferred tone</span>
        <strong>{business.preferredTone}</strong>
      </div>
      <div className="detail-block">
        <span>Products and services</span>
        <strong>{business.productsServices?.join(", ") || "—"}</strong>
      </div>
      <div className="detail-block">
        <span>Verified facts</span>
        <strong>{business.verifiedFacts?.join(", ") || "—"}</strong>
      </div>
      <div className="detail-block">
        <span>Website</span>
        <strong>
          {business.website ? (
            <a href={business.website} target="_blank" rel="noreferrer">
              {business.website}
            </a>
          ) : (
            "—"
          )}
        </strong>
      </div>
      <div className="form-actions">
        <Button variant="secondary" onClick={onEdit}>
          <Pencil size={14} /> Edit profile
        </Button>
      </div>
    </div>
  );
}

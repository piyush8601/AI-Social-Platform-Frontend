import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Business } from "../../../types/business.types";
import type {
  Post,
  PostInput,
  SocialPlatform,
} from "../../../types/post.types";
import { Button } from "../../../components/common/Button";
import { Input, Select, Textarea } from "../../../components/common/Input";
import { splitList } from "../../../utils/format";

const schema = z.object({
  businessId: z.string().uuid("Select a business"),
  topic: z
    .string()
    .trim()
    .min(1, "Topic is required")
    .max(250, "Topic must be 250 characters or less"),
  caption: z.string().trim().min(1, "Caption is required"),
  hashtags: z.string(),
  cta: z.string(),
  platforms: z
    .array(z.enum(["FACEBOOK", "INSTAGRAM"]))
    .min(1, "Select at least one platform"),
});
type Values = z.infer<typeof schema>;

export function PostForm({
  post,
  businesses,
  busy,
  onCancel,
  onSubmit,
}: Readonly<{
  post?: Post;
  businesses: Business[];
  busy: boolean;
  onCancel: () => void;
  onSubmit: (input: PostInput) => void;
}>) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      businessId: post?.businessId || "",
      topic: post?.topic || "",
      caption: post?.caption || "",
      hashtags: post?.hashtags?.join(", ") || "",
      cta: post?.cta || "",
      platforms: post?.platforms || [],
    },
  });
  const platforms = watch("platforms");
  const togglePlatform = (platform: SocialPlatform) =>
    setValue(
      "platforms",
      platforms.includes(platform)
        ? platforms.filter((value) => value !== platform)
        : [...platforms, platform],
      { shouldValidate: true, shouldDirty: true },
    );
  const fieldError = (name: keyof Values) =>
    errors[name] && (
      <small className="field-error">{errors[name]?.message}</small>
    );

  return (
    <form
      className="business-form"
      noValidate
      onSubmit={handleSubmit((values) =>
        onSubmit({
          businessId: values.businessId,
          topic: values.topic.trim(),
          caption: values.caption.trim(),
          hashtags: splitList(values.hashtags).map((tag) =>
            tag.replace(/^#/, ""),
          ),
          ...(values.cta.trim() ? { cta: values.cta.trim() } : {}),
          platforms: values.platforms,
        }),
      )}
    >
      <div className="form-grid">
        <label className="span-two">
          Business profile
          <Select {...register("businessId")} disabled={Boolean(post)}>
            <option value="">Select a business</option>
            {businesses.map((business) => (
              <option key={business.id} value={business.id}>
                {business.name}
              </option>
            ))}
          </Select>
          {post && (
            <small className="field-hint">
              A post stays with its original business.
            </small>
          )}
          {fieldError("businessId")}
        </label>
        <label className="span-two">
          Topic
          <Input
            placeholder="What is this post about?"
            maxLength={250}
            {...register("topic")}
          />
          {fieldError("topic")}
        </label>
        <label className="span-two">
          Caption
          <Textarea
            rows={5}
            placeholder="Write the post caption…"
            {...register("caption")}
          />
          {fieldError("caption")}
        </label>
        <div className="span-two">
          <span className="platform-label">Platforms</span>
          <div className="platform-options">
            {(["FACEBOOK", "INSTAGRAM"] as const).map((platform) => (
              <label
                className={`platform-choice ${platforms.includes(platform) ? "selected" : ""}`}
                key={platform}
              >
                <input
                  type="checkbox"
                  checked={platforms.includes(platform)}
                  onChange={() => togglePlatform(platform)}
                />
                <span className={`platform-mark ${platform.toLowerCase()}`}>
                  {platform === "FACEBOOK" ? "f" : "◎"}
                </span>
                {platform[0] + platform.slice(1).toLowerCase()}
              </label>
            ))}
          </div>
          {fieldError("platforms")}
        </div>
        <label className="span-two">
          Hashtags{" "}
          <span className="field-hint">Comma separated; # is optional</span>
          <Input
            placeholder="summer, newproduct, local"
            {...register("hashtags")}
          />
        </label>
        <label className="span-two">
          Call to action <span className="optional">Optional</span>
          <Input placeholder="Visit us this week" {...register("cta")} />
        </label>
      </div>
      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" busy={busy}>
          {post ? "Save draft" : "Create draft"}
        </Button>
      </div>
    </form>
  );
}

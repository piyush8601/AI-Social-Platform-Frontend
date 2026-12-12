import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../../../components/common/Button";
import { Input, Select, Textarea } from "../../../components/common/Input";
import type { Business, BusinessInput } from "../../../types/business.types";
import { splitList } from "../../../utils/format";

const schema = z.object({
  name: z.string().trim().min(1, "Business name is required").max(150),
  industry: z.string().trim().min(1, "Industry is required").max(100),
  description: z.string().trim().min(1, "Description is required"),
  website: z.union([
    z.literal(""),
    z.string().trim().url("Enter a valid URL including https://"),
  ]),
  productsServices: z
    .string()
    .trim()
    .min(1, "Add at least one product or service"),
  targetAudience: z.string().trim().min(1, "Target audience is required"),
  preferredTone: z.enum([
    "Professional",
    "Casual",
    "Friendly",
    "Humorous",
    "Inspirational",
    "Persuasive",
  ]),
  verifiedFacts: z.string(),
});
type FormValues = z.infer<typeof schema>;
const tones = [
  "Professional",
  "Casual",
  "Friendly",
  "Humorous",
  "Inspirational",
  "Persuasive",
];

export function BusinessForm({
  business,
  busy,
  onCancel,
  onSubmit,
  onInvalid,
}: Readonly<{
  business?: Business;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (input: BusinessInput) => void;
  onInvalid?: () => void;
}>) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: business?.name || "",
      industry: business?.industry || "",
      description: business?.description || "",
      website: business?.website || "",
      productsServices: business?.productsServices?.join(", ") || "",
      targetAudience: business?.targetAudience || "",
      preferredTone:
        (business?.preferredTone as FormValues["preferredTone"]) ||
        "Professional",
      verifiedFacts: business?.verifiedFacts?.join(", ") || "",
    },
  });
  const fieldError = (name: keyof FormValues) =>
    errors[name] && (
      <small className="field-error">{errors[name]?.message}</small>
    );
  return (
    <form
      className="business-form"
      noValidate
      onSubmit={handleSubmit(
        (values) =>
          onSubmit({
            name: values.name.trim(),
            industry: values.industry.trim(),
            description: values.description.trim(),
            ...(values.website.trim()
              ? { website: values.website.trim() }
              : {}),
            productsServices: splitList(values.productsServices),
            targetAudience: values.targetAudience.trim(),
            preferredTone: values.preferredTone,
            verifiedFacts: splitList(values.verifiedFacts),
          }),
        onInvalid,
      )}
    >
      <div className="form-grid">
        <label>
          Business name
          <Input placeholder="e.g. Northstar Coffee" {...register("name")} />
          {fieldError("name")}
        </label>
        <label>
          Industry
          <Input placeholder="e.g. Food & beverage" {...register("industry")} />
          {fieldError("industry")}
        </label>
        <label className="span-two">
          Description
          <Textarea
            rows={3}
            placeholder="What does your business do?"
            {...register("description")}
          />
          {fieldError("description")}
        </label>
        <label>
          Website <span className="optional">Optional</span>
          <Input
            type="url"
            placeholder="https://example.com"
            {...register("website")}
          />
          {fieldError("website")}
        </label>
        <label>
          Preferred tone
          <Select {...register("preferredTone")}>
            {tones.map((tone) => (
              <option key={tone}>{tone}</option>
            ))}
          </Select>
        </label>
        <label className="span-two">
          Products or services{" "}
          <span className="field-hint">Separate items with commas</span>
          <Input
            placeholder="Coffee, pastries, catering"
            {...register("productsServices")}
          />
          {fieldError("productsServices")}
        </label>
        <label className="span-two">
          Target audience
          <Input
            placeholder="Who do you want to reach?"
            {...register("targetAudience")}
          />
          {fieldError("targetAudience")}
        </label>
        <label className="span-two">
          Verified facts{" "}
          <span className="optional">Optional · comma separated</span>
          <Input
            placeholder="Locally roasted, family owned"
            {...register("verifiedFacts")}
          />
        </label>
      </div>
      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" busy={busy}>
          {business ? "Save changes" : "Create business"}
        </Button>
      </div>
    </form>
  );
}

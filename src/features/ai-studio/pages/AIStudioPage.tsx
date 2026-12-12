import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AlertTriangle, Check, CheckCircle2, ClipboardCheck, RefreshCw, Save, Sparkles, WandSparkles } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useBusinesses } from '../../businesses/hooks/useBusinesses';
import { postsApi } from '../../posts/services/posts.api';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/common/EmptyState';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { Input, Select, Textarea } from '../../../components/common/Input';
import { Loader } from '../../../components/common/Loader';
import { Modal } from '../../../components/common/Modal';
import { useToast } from '../../../components/common/Toast';
import { getApiError } from '../../../services/api';
import type { Post, PostInput, SocialPlatform } from '../../../types/post.types';
import { splitList } from '../../../utils/format';
import { useGenerateAiContent, useRegenerateAiContent, useValidateAiContent } from '../hooks/useAiContent';
import type { ClaimValidation, GeneratedContent } from '../types/ai.types';

const tones = ['Professional', 'Casual', 'Friendly', 'Humorous', 'Inspirational', 'Persuasive'] as const;
const studioSchema = z.object({
  businessId: z.string().uuid('Select a business profile.'),
  topic: z.string().trim().min(1, 'Enter a topic.').max(250, 'Keep the topic under 250 characters.'),
  targetAudience: z.string().trim().min(1, 'Enter a target audience.').max(300),
  tone: z.enum(tones),
  platforms: z.array(z.enum(['FACEBOOK', 'INSTAGRAM'])).min(1, 'Select at least one platform.'),
});
type StudioValues = z.infer<typeof studioSchema>;
interface EditorContent extends GeneratedContent { topic: string; }

function contentFromPost(post: Post): EditorContent { return { topic: post.topic, caption: post.caption, hashtags: post.hashtags || [], cta: post.cta || '' }; }
function contentFingerprint(content: EditorContent) { return JSON.stringify({ topic: content.topic.trim(), caption: content.caption.trim(), hashtags: content.hashtags.map((item) => item.trim()), cta: content.cta.trim() }); }

export function AIStudioPage() {
  const businesses = useBusinesses();
  const generate = useGenerateAiContent();
  const regenerate = useRegenerateAiContent();
  const validate = useValidateAiContent();
  const queryClient = useQueryClient();
  const toast = useToast();
  const saveDraft = useMutation({ mutationFn: ({ post, input }: { post?: Post; input: PostInput }) => post ? postsApi.update(post.id, input) : postsApi.create(input), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['posts'] }); void queryClient.invalidateQueries({ queryKey: ['dashboard'] }); } });

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<StudioValues>({ resolver: zodResolver(studioSchema), mode: 'onChange', defaultValues: { businessId: '', topic: '', targetAudience: '', tone: 'Professional', platforms: ['INSTAGRAM'] } });
  const formValues = watch();
  const selectedBusiness = businesses.data?.find((business) => business.id === formValues.businessId);
  const [editor, setEditor] = useState<EditorContent | null>(null);
  const [savedPost, setSavedPost] = useState<Post | undefined>();
  const [validation, setValidation] = useState<ClaimValidation | null>(null);
  const [validatedFingerprint, setValidatedFingerprint] = useState('');
  const [instructions, setInstructions] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    if (!selectedBusiness) return;
    setValue('targetAudience', selectedBusiness.targetAudience || '', { shouldValidate: true });
    const tone = tones.find((item) => item === selectedBusiness.preferredTone);
    if (tone) setValue('tone', tone, { shouldValidate: true });
  }, [selectedBusiness?.id, setValue]);

  const currentFingerprint = editor ? contentFingerprint(editor) : '';
  const isValidated = Boolean(validation?.isValid && validatedFingerprint === currentFingerprint);
  const hasUnsavedEdits = Boolean(editor && savedPost && contentFingerprint(contentFromPost(savedPost)) !== currentFingerprint);
  const canSaveNew = Boolean(editor && !savedPost && isValidated);
  const canSaveEdits = Boolean(editor && savedPost && hasUnsavedEdits && isValidated);
  const busy = generate.isPending || regenerate.isPending || validate.isPending || saveDraft.isPending;
  const setEditorField = <K extends keyof EditorContent>(field: K, value: EditorContent[K]) => { setEditor((current) => current ? { ...current, [field]: value } : current); setSuccessMessage(''); setErrorMessage(''); setSavedNotice(false); };
  const openEditor = (content: EditorContent, post?: Post, result?: ClaimValidation, message?: string) => {
    setEditor(content); setSavedPost(post); setValidation(result || null); setValidatedFingerprint(result ? contentFingerprint(content) : ''); setSuccessMessage(message || ''); setErrorMessage(''); setSavedNotice(Boolean(post));
  };
  const toPostInput = (content: EditorContent, values: StudioValues): PostInput => ({ businessId: values.businessId, topic: content.topic.trim(), caption: content.caption.trim(), hashtags: content.hashtags.map((tag) => tag.trim().replace(/^#/, '')).filter(Boolean), cta: content.cta.trim(), platforms: values.platforms as SocialPlatform[] });
  const generationError = (error: unknown) => { const message = getApiError(error); setErrorMessage(message); setSuccessMessage(''); toast(message); };

  const generateContent = handleSubmit((values) => {
    setErrorMessage(''); setSuccessMessage(''); setValidation(null); setSavedPost(undefined); setSavedNotice(false);
    generate.mutate({ businessId: values.businessId, topic: values.topic, targetAudience: values.targetAudience, tone: values.tone, platforms: values.platforms as SocialPlatform[] }, {
      onSuccess: (result) => {
        const content = result.content ? { topic: values.topic, ...result.content } : result.post ? contentFromPost(result.post) : null;
        if (!content) { setErrorMessage(result.message || 'AI returned no content. Try again.'); return; }
        openEditor(content, result.post, result.validation, result.message);
      }, onError: generationError,
    });
  });

  const regenerateContent = () => {
    if (!savedPost) return;
    setErrorMessage(''); setSuccessMessage('');
    regenerate.mutate({ postId: savedPost.id, ...(instructions.trim() ? { instructions: instructions.trim() } : {}) }, {
      onSuccess: (result) => openEditor({ topic: savedPost.topic, ...result.content }, savedPost, result.validation, result.message),
      onError: generationError,
    });
  };

  const validateContent = () => {
    if (!editor || !formValues.businessId) return;
    const fingerprint = currentFingerprint;
    setErrorMessage(''); setSuccessMessage('');
    validate.mutate({ businessId: formValues.businessId, caption: editor.caption, hashtags: editor.hashtags.map((tag) => tag.trim().replace(/^#/, '')).filter(Boolean), cta: editor.cta }, {
      onSuccess: (result) => { setValidation(result.validation); setValidatedFingerprint(fingerprint); setSuccessMessage(result.message); if (!result.success) setErrorMessage(result.message); },
      onError: generationError,
    });
  };

  const saveContent = () => {
    if (!editor || !isValidated) return;
    const input = toPostInput(editor, formValues);
    saveDraft.mutate({ post: savedPost, input }, {
      onSuccess: (post) => { setSavedPost(post); setEditor(contentFromPost(post)); setValidatedFingerprint(contentFingerprint(contentFromPost(post))); setSavedNotice(true); setSuccessMessage('Validated content saved as a draft.'); setErrorMessage(''); setShowSaveDialog(false); toast('Draft saved'); },
      onError: generationError,
    });
  };

  const togglePlatform = (platform: SocialPlatform) => {
    const platforms = formValues.platforms.includes(platform) ? formValues.platforms.filter((item) => item !== platform) : [...formValues.platforms, platform];
    setValue('platforms', platforms, { shouldValidate: true, shouldDirty: true });
  };
  const editorHasChanged = useMemo(() => Boolean(editor && validatedFingerprint && currentFingerprint !== validatedFingerprint), [editor, validatedFingerprint, currentFingerprint]);

  return <>
    <PageHeader title="AI Content Studio" detail="Create on-brand social content, validate its claims, and save drafts." />
    <div className="ai-studio-callout"><span><Sparkles size={17} /></span><div><strong>Grounded in your business details</strong><small>AI uses your business profile and verified facts. Generated claims are checked before you can save.</small></div><span className="ai-model-pill">AI CONTENT ASSISTANT</span></div>
    <div className="ai-studio-grid">
      <section className="panel ai-brief-panel"><div className="ai-panel-heading"><span className="ai-step">01</span><div><h3>Content brief</h3><p>Tell the assistant what you want to say.</p></div></div>
        {businesses.isPending ? <Loader label="Loading business profiles" /> : businesses.isError ? <div className="ai-form-error"><ErrorMessage error={businesses.error} /><Button variant="secondary" onClick={() => void businesses.refetch()}>Try again</Button></div> : businesses.data?.length ? <form className="ai-brief-form" noValidate onSubmit={generateContent}>
          <label>Business profile<Select {...register('businessId')} disabled={Boolean(savedPost)}><option value="">Select a business</option>{businesses.data.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}</Select>{savedPost && <small className="ai-field-note">The business cannot be changed after the draft is created.</small>}{errors.businessId && <small className="field-error">{errors.businessId.message}</small>}</label>
          <label>Content topic<Input maxLength={250} placeholder="e.g. Launching our new summer menu" {...register('topic')} />{errors.topic && <small className="field-error">{errors.topic.message}</small>}</label>
          <label>Target audience<Input maxLength={300} placeholder="Who should this post reach?" {...register('targetAudience')} />{errors.targetAudience && <small className="field-error">{errors.targetAudience.message}</small>}</label>
          <label>Preferred tone<Select {...register('tone')}>{tones.map((tone) => <option key={tone}>{tone}</option>)}</Select></label>
          <div><span className="ai-field-label">Platforms</span><div className="ai-platform-options">{(['FACEBOOK', 'INSTAGRAM'] as const).map((platform) => <button type="button" key={platform} className={`ai-platform-choice ${formValues.platforms.includes(platform) ? 'selected' : ''}`} onClick={() => togglePlatform(platform)}><span>{platform === 'FACEBOOK' ? 'f' : '◎'}</span>{platform === 'FACEBOOK' ? 'Facebook' : 'Instagram'}{formValues.platforms.includes(platform) && <Check size={13} />}</button>)}</div>{errors.platforms && <small className="field-error">{errors.platforms.message}</small>}</div>
          <Button type="submit" busy={generate.isPending} disabled={!formValues.businessId || !formValues.topic?.trim() || !formValues.targetAudience?.trim() || !formValues.platforms.length} className="ai-generate-button"><WandSparkles size={16} /> Generate content</Button>
          <p className="ai-timeout-note">Generation may take a few seconds. Requests time out after 30 seconds.</p>
        </form> : <div className="ai-no-business"><EmptyState title="Add a business first" detail="The assistant needs a business profile and verified facts to write grounded content." action={<a className="button button-primary" href="/businesses">Add business profile</a>} /></div>}
      </section>

      <section className="panel ai-editor-panel"><div className="ai-panel-heading"><span className="ai-step step-two">02</span><div><h3>Review your content</h3><p>Edit the draft and check claims before saving.</p></div>{savedNotice && <span className="ai-saved-badge"><CheckCircle2 size={13} /> Draft saved</span>}</div>
        {!editor ? <div className="ai-editor-empty"><div className="ai-empty-art"><Sparkles size={23} /></div><strong>Your draft will appear here</strong><p>Fill out the brief and generate content to begin.</p></div> : <div className="ai-editor-content">
          <div className="ai-content-topline"><span><Sparkles size={13} /> AI draft</span><span>{savedPost ? `Draft · ${savedPost.id.slice(0, 8)}` : 'Not saved yet'}</span></div>
          <label>Topic<Input value={editor.topic} maxLength={250} onChange={(event) => setEditorField('topic', event.target.value)} /></label>
          <label>Caption<Textarea rows={6} maxLength={10000} value={editor.caption} onChange={(event) => setEditorField('caption', event.target.value)} /><small className="ai-char-count">{editor.caption.length} characters</small></label>
          <label>Hashtags <span className="ai-label-hint">Comma separated</span><Input value={editor.hashtags.join(', ')} onChange={(event) => setEditorField('hashtags', splitList(event.target.value).map((tag) => tag.replace(/^#/, '')))} placeholder="community, newproduct" /></label>
          <label>Call to action <span className="ai-label-hint">Optional</span><Input value={editor.cta} onChange={(event) => setEditorField('cta', event.target.value)} placeholder="Visit us today" /></label>
          {savedPost && <label>Regeneration guidance <span className="ai-label-hint">Optional</span><Textarea rows={2} maxLength={500} value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="What should the next version change?" /><small className="ai-field-note">Regeneration uses the saved topic and the selected business profile’s audience and tone.</small>{instructions.length > 0 && <small className="ai-char-count">{instructions.length}/500</small>}</label>}
          <div className={`ai-validation-card ${isValidated ? 'valid' : validation && !validation.isValid && validatedFingerprint === currentFingerprint ? 'invalid' : ''}`}>
            <span className="ai-validation-icon">{isValidated ? <CheckCircle2 size={16} /> : validation && validatedFingerprint === currentFingerprint ? <AlertTriangle size={16} /> : <ClipboardCheck size={16} />}</span><div><strong>{isValidated ? 'Business claims checked' : validation && validatedFingerprint === currentFingerprint ? 'Review unsupported claims' : 'Validation needed'}</strong><small>{validation && validatedFingerprint === currentFingerprint ? validation.explanation : 'Run validation after editing before saving this content.'}</small>
              {validation && validatedFingerprint === currentFingerprint && validation.unsupportedClaims.length > 0 && <ul>{validation.unsupportedClaims.map((claim, index) => <li key={`${claim}-${index}`}>{claim}</li>)}</ul>}
              {validation && validatedFingerprint === currentFingerprint && validation.warnings.length > 0 && <div className="ai-validation-warnings">{validation.warnings.join(' · ')}</div>}
            </div>
          </div>
          {errorMessage && <div className="ai-inline-error"><AlertTriangle size={15} /><span>{errorMessage}</span></div>}
          {successMessage && !errorMessage && <div className="ai-inline-success"><CheckCircle2 size={15} /><span>{successMessage}</span></div>}
          {editorHasChanged && <div className="ai-revalidate-hint">Content changed since the last check. Validate it again before saving.</div>}
          <div className="ai-editor-actions"><Button variant="secondary" onClick={validateContent} busy={validate.isPending} disabled={!formValues.businessId || busy}><ClipboardCheck size={14} /> Validate claims</Button><Button variant="secondary" onClick={regenerateContent} busy={regenerate.isPending} disabled={!savedPost || hasUnsavedEdits || busy} title={!savedPost ? 'Regeneration requires a saved draft.' : hasUnsavedEdits ? 'Save or discard your edits before regenerating.' : undefined}><RefreshCw size={14} /> Regenerate</Button><Button onClick={() => canSaveNew || canSaveEdits ? setShowSaveDialog(true) : undefined} disabled={!canSaveNew && !canSaveEdits || busy}><Save size={14} /> {savedPost ? 'Save changes' : 'Save as draft'}</Button></div>
          {!savedPost && <p className="ai-generate-save-note">The backend saves valid generated content as a draft automatically. If claims need review, edit and validate before saving.</p>}
        </div>}
      </section>
    </div>
    {showSaveDialog && editor && <Modal title={savedPost ? 'Save draft changes' : 'Save as a draft'} onClose={() => setShowSaveDialog(false)}><div className="ai-save-confirm"><p>{savedPost ? 'Your validated edits will update this draft.' : 'Your validated content will be saved as a new draft.'}</p><div className="ai-save-preview"><strong>{editor.topic}</strong><small>{editor.caption.slice(0, 180)}{editor.caption.length > 180 ? '…' : ''}</small></div><div className="form-actions"><Button variant="secondary" onClick={() => setShowSaveDialog(false)}>Cancel</Button><Button onClick={saveContent} busy={saveDraft.isPending}><Save size={14} /> Confirm save</Button></div></div></Modal>}
  </>;
}

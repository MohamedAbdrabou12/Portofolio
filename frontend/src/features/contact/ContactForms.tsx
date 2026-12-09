import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Send } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useForm, useWatch, type FieldValues, type UseFormReturn } from 'react-hook-form'
import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Button } from '@/components/ui/Button'
import { api, ApiError } from '@/lib/api'
import { cn } from '@/lib/cn'
import { fmt } from '@/lib/format'
import { site } from '@/lib/site'
import { Field, inputClass } from './fields'
import { buildSchemas, type Kind } from './schemas'

interface Receipt {
  id: number | null
  status: 'received'
}

const KINDS: Kind[] = ['contact', 'collaboration', 'feedback']

/** Shared submit flow: honeypot + fill time, honest success/error states. */
function useSubmission(kind: Kind) {
  const { locale } = useI18n()
  const openedAt = useRef(0)
  useEffect(() => {
    openedAt.current = performance.now()
  }, [])
  const [state, setState] = useState<{ status: 'idle' | 'done' | 'error'; error?: ApiError }>({
    status: 'idle',
  })

  async function submit(values: FieldValues, honeypot: string) {
    const clean = Object.fromEntries(
      Object.entries(values).filter(([, v]) => v !== '' && v !== undefined),
    )
    try {
      await api.post<Receipt>('/v1/submissions', {
        kind,
        ...clean,
        website: honeypot,
        elapsed_ms: Math.round(performance.now() - openedAt.current),
        locale,
      })
      setState({ status: 'done' })
    } catch (e) {
      setState({
        status: 'error',
        error: e instanceof ApiError ? e : new ApiError(0, 'network_error', ''),
      })
    }
  }
  const reset = () => {
    openedAt.current = performance.now()
    setState({ status: 'idle' })
  }
  return { state, submit, reset }
}

function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  // Hidden from people and assistive tech; bots that fill every field reveal themselves.
  return (
    <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  )
}

function Status({ error }: { error?: ApiError }) {
  const { t } = useI18n()
  const c = t.pages.contact
  if (!error) return null
  const message =
    error.code === 'rate_limited'
      ? fmt(c.rateLimited, { m: Math.max(1, Math.ceil((error.retryAfter ?? 3600) / 60)) })
      : c.failed
  return (
    <p
      role="alert"
      className="text-danger rounded-xl border border-[color-mix(in_oklab,var(--danger)_35%,transparent)] p-3 text-sm"
    >
      {message}{' '}
      <a className="underline" href={`mailto:${site.contact.email}`} dir="ltr">
        {site.contact.email}
      </a>
    </p>
  )
}

function FormShell<T extends FieldValues>({
  form,
  kind,
  children,
}: {
  form: UseFormReturn<T>
  kind: Kind
  children: React.ReactNode
}) {
  const { t } = useI18n()
  const c = t.pages.contact
  const { state, submit, reset } = useSubmission(kind)
  const [honeypot, setHoneypot] = useState('')
  const successRef = useRef<HTMLDivElement>(null)

  if (state.status === 'done') {
    return (
      <div ref={successRef} role="status" tabIndex={-1} className="py-10 text-center">
        <CheckCircle2 className="text-success mx-auto size-10" aria-hidden="true" />
        <h3 className="mt-4 text-xl font-semibold">{c.successTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{c.successBody}</p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => {
            form.reset()
            reset()
          }}
        >
          {c.another}
        </Button>
      </div>
    )
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((v) => submit(v, honeypot))}
      className="relative grid gap-5"
    >
      <Honeypot value={honeypot} onChange={setHoneypot} />
      {children}
      {state.status === 'error' && <Status error={state.error} />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-muted">
          <Link to="/privacy" className="underline hover:text-fg">
            {c.privacyNote}
          </Link>
        </p>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          <Send className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          {form.formState.isSubmitting ? c.sending : c.submit}
        </Button>
      </div>
    </form>
  )
}

function ContactForm({ draft = '' }: { draft?: string }) {
  const { t } = useI18n()
  const c = t.pages.contact
  const schema = useMemo(() => buildSchemas(c.errors).contact, [c.errors])
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', subject: '', message: draft },
  })
  const e = form.formState.errors
  return (
    <FormShell form={form} kind="contact">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={c.fields.name} error={e.name?.message}>
          {(p) => (
            <input {...p} {...form.register('name')} autoComplete="name" className={inputClass} />
          )}
        </Field>
        <Field label={c.fields.email} error={e.email?.message}>
          {(p) => (
            <input
              {...p}
              {...form.register('email')}
              type="email"
              autoComplete="email"
              dir="ltr"
              className={inputClass}
            />
          )}
        </Field>
      </div>
      <Field label={c.fields.subject} error={e.subject?.message}>
        {(p) => <input {...p} {...form.register('subject')} className={inputClass} />}
      </Field>
      <Field label={c.fields.message} error={e.message?.message}>
        {(p) => <textarea {...p} {...form.register('message')} rows={6} className={inputClass} />}
      </Field>
    </FormShell>
  )
}

function CollaborationForm({ draft = '' }: { draft?: string }) {
  const { t } = useI18n()
  const c = t.pages.contact
  const schema = useMemo(() => buildSchemas(c.errors).collaboration, [c.errors])
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      company: '',
      project_type: 'web_app',
      budget: 'undisclosed',
      timeline: 'flexible',
      message: draft,
    },
  })
  const e = form.formState.errors
  const select = (
    name: 'project_type' | 'budget' | 'timeline',
    label: string,
    options: Record<string, string>,
  ) => (
    <Field label={label}>
      {(p) => (
        <select {...p} {...form.register(name)} className={inputClass}>
          {Object.entries(options).map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
  return (
    <FormShell form={form} kind="collaboration">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={c.fields.name} error={e.name?.message}>
          {(p) => (
            <input {...p} {...form.register('name')} autoComplete="name" className={inputClass} />
          )}
        </Field>
        <Field label={c.fields.email} error={e.email?.message}>
          {(p) => (
            <input
              {...p}
              {...form.register('email')}
              type="email"
              autoComplete="email"
              dir="ltr"
              className={inputClass}
            />
          )}
        </Field>
      </div>
      <Field label={c.fields.company}>
        {(p) => (
          <input
            {...p}
            {...form.register('company')}
            autoComplete="organization"
            className={inputClass}
          />
        )}
      </Field>
      <div className="grid gap-5 sm:grid-cols-3">
        {select('project_type', c.fields.projectType, c.projectTypes)}
        {select('budget', c.fields.budget, c.budgets)}
        {select('timeline', c.fields.timeline, c.timelines)}
      </div>
      <Field label={c.fields.message} error={e.message?.message}>
        {(p) => <textarea {...p} {...form.register('message')} rows={6} className={inputClass} />}
      </Field>
    </FormShell>
  )
}

function FeedbackForm({ draft = '' }: { draft?: string }) {
  const { t } = useI18n()
  const c = t.pages.contact
  const schema = useMemo(() => buildSchemas(c.errors).feedback, [c.errors])
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { message: draft, email: '', rating: undefined },
  })
  const e = form.formState.errors
  const rating = useWatch({ control: form.control, name: 'rating' })
  return (
    <FormShell form={form} kind="feedback">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{c.fields.rating}</legend>
        <div className="flex flex-wrap gap-2">
          {c.ratingLabels.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={rating === i + 1}
              onClick={() => form.setValue('rating', rating === i + 1 ? undefined : i + 1)}
              className={cn(
                'min-h-10 rounded-full border px-3.5 text-sm transition-colors',
                rating === i + 1
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line text-muted hover:text-fg',
              )}
            >
              {i + 1} · {label}
            </button>
          ))}
        </div>
      </fieldset>
      <Field label={c.fields.message} error={e.message?.message}>
        {(p) => <textarea {...p} {...form.register('message')} rows={5} className={inputClass} />}
      </Field>
      <Field label={c.fields.emailOptional} error={e.email?.message}>
        {(p) => (
          <input
            {...p}
            {...form.register('email')}
            type="email"
            autoComplete="email"
            dir="ltr"
            className={inputClass}
          />
        )}
      </Field>
    </FormShell>
  )
}

/** WAI-ARIA tabs (arrow keys, Home/End) switching between the three forms. */
/**
 * `draft` pre-fills the message of the initially selected form (MIRA's prepare_contact action).
 * The visitor reviews and sends it themselves; nothing is submitted automatically.
 */
export function ContactForms({ initial = 'contact', draft }: { initial?: Kind; draft?: string }) {
  const { t, dir } = useI18n()
  const c = t.pages.contact
  const [active, setActive] = useState<Kind>(initial)
  const tabRefs = useRef<Record<Kind, HTMLButtonElement | null>>({
    contact: null,
    collaboration: null,
    feedback: null,
  })

  const onKey = (e: KeyboardEvent) => {
    const i = KINDS.indexOf(active)
    const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    let next: Kind | undefined
    if (e.key === forward) next = KINDS[(i + 1) % KINDS.length]
    else if (e.key === back) next = KINDS[(i - 1 + KINDS.length) % KINDS.length]
    else if (e.key === 'Home') next = KINDS[0]
    else if (e.key === 'End') next = KINDS[KINDS.length - 1]
    if (next) {
      e.preventDefault()
      setActive(next)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <div className="card p-5 md:p-8">
      <div
        role="tablist"
        aria-label={c.eyebrow}
        onKeyDown={onKey}
        className="mb-8 flex flex-wrap gap-2 border-b border-line pb-4"
      >
        {KINDS.map((k) => (
          <button
            key={k}
            ref={(el) => {
              tabRefs.current[k] = el
            }}
            role="tab"
            id={`tab-${k}`}
            aria-selected={active === k}
            aria-controls={`panel-${k}`}
            tabIndex={active === k ? 0 : -1}
            onClick={() => setActive(k)}
            className={cn(
              'min-h-10 rounded-full px-4 text-sm transition-colors',
              active === k
                ? 'bg-[color-mix(in_oklab,var(--accent)_15%,transparent)] text-accent'
                : 'text-muted hover:text-fg',
            )}
          >
            {c.tabs[k]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`}>
        {active === 'contact' && <ContactForm draft={active === initial ? draft : undefined} />}
        {active === 'collaboration' && (
          <CollaborationForm draft={active === initial ? draft : undefined} />
        )}
        {active === 'feedback' && <FeedbackForm draft={active === initial ? draft : undefined} />}
      </div>
    </div>
  )
}

'use client';

import { useId, useState, type FormEvent } from 'react';

/**
 * The backend function that opens a support ticket and emails support.
 * Set NEXT_PUBLIC_SUPPORT_FORM_URL to point a preview or local run elsewhere.
 */
const SUPPORT_FORM_URL =
  process.env.NEXT_PUBLIC_SUPPORT_FORM_URL ||
  'https://us-central1-iloomi-b34f8.cloudfunctions.net/submitSupportRequest';

export const SUPPORT_EMAIL = 'support@iloomi.com';

const NAME_MAX = 80;
const MESSAGE_MAX = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<'email' | 'message', string>>;

type Gtag = (...args: unknown[]) => void;

/** GA4 `support_request_sent`. Queued on dataLayer if gtag.js hasn't loaded yet. */
function trackSupportRequestSent() {
  const w = window as unknown as { gtag?: Gtag; dataLayer?: unknown[] };
  const gtag: Gtag =
    w.gtag ??
    function () {
      // eslint-disable-next-line prefer-rest-params
      (w.dataLayer = w.dataLayer || []).push(arguments);
    };
  gtag('event', 'support_request_sent', { page_path: window.location.pathname });
}

export function SupportForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setServerError(null);

    const next: Errors = {};
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Please enter a valid email address.';
    if (message.trim().length < 5) next.message = 'Please tell us a bit more.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      const response = await fetch(SUPPORT_FORM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim(), website }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (response.ok && data.ok) {
        trackSupportRequestSent();
        setSent(true);
        return;
      }
      setServerError(data.error || `Something went wrong. Please email ${SUPPORT_EMAIL} instead.`);
    } catch {
      setServerError(`We couldn’t send that. Check your connection and try again, or email ${SUPPORT_EMAIL}.`);
    }
    setSending(false);
  };

  if (sent) {
    return (
      <div role="status" className="rounded-md bg-white p-7 shadow-[0_30px_80px_rgba(13,77,64,0.14)] md:p-10">
        <h2 className="font-serif text-3xl text-ink">Thanks, we have it.</h2>
        <p className="mt-3 text-lg leading-relaxed text-muted">We&rsquo;ll reply by email, usually within a day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-md bg-white p-7 shadow-[0_30px_80px_rgba(13,77,64,0.14)] md:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Your name" optional>
          {(props) => (
            <input {...props} type="text" autoComplete="name" maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} />
          )}
        </Field>
        <Field id="email" label="Your email" hint="We’ll reply here." error={errors.email}>
          {(props) => (
            <input
              {...props}
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>
      </div>

      <div className="mt-5">
        <Field id="message" label="How can we help?" error={errors.message}>
          {(props) => (
            <textarea
              {...props}
              required
              rows={6}
              maxLength={MESSAGE_MAX}
              placeholder="Tell us what happened, and on which device."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`${props.className} resize-y leading-relaxed`}
            />
          )}
        </Field>
      </div>

      {/* Honeypot: people never see or fill this; bots that do are dropped. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="support-website">Website</label>
        <input
          id="support-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {serverError && (
        <p role="alert" className="mt-7 rounded-md border border-[#e5b9a8] bg-[#fbeee8] px-4.5 py-3.5 text-[15px] text-[#7a2e14]">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="mt-8 inline-flex min-h-[56px] w-full items-center justify-center rounded-full bg-dark-green px-7 text-[17px] font-semibold text-white transition-colors hover:bg-dark-green/90 disabled:cursor-wait disabled:opacity-70"
      >
        {sending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  children: (props: {
    id: string;
    name: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
    className: string;
  }) => React.ReactNode;
}

function Field({ id, label, hint, optional, error, children }: FieldProps) {
  const describedBy = useId();
  const inputId = `support-${id}`;
  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-[15px] font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children({
        id: inputId,
        name: id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error || hint ? describedBy : undefined,
        className: `block w-full rounded-md border bg-off-white/60 px-3.5 py-3 text-base text-ink placeholder:text-taupe/80 focus:bg-white focus:outline-2 focus:outline-offset-0 focus:outline-dark-green ${
          error ? 'border-[#b8441f]' : 'border-[#d8d0c4]'
        }`,
      })}
      {(error || hint) && (
        <p id={describedBy} className={`mt-1.5 text-sm ${error ? 'text-[#a33a17]' : 'text-muted'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

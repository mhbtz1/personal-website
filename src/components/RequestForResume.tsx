import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import '../css/request-for-resume.css'

export interface RequestForResumeProps {
  open: boolean
  onClose: () => void
  recipient: string
  ownerName: string
  subject?: string
}

interface RequestDraft {
  name: string
  email: string
  organization: string
  role: string
  note: string
}

const EMPTY_DRAFT: RequestDraft = { name: '', email: '', organization: '', role: '', note: '' }

function buildResumeRequestMailto(
  recipient: string,
  ownerName: string,
  draft: RequestDraft,
  subject?: string,
): string {
  const firstName = ownerName.split(' ')[0]
  const from = [draft.name.trim(), draft.organization.trim()].filter(Boolean).join(', ')
  const finalSubject = subject ?? `Resume request${from ? ` from ${from}` : ''}`

  const lines = [
    `Hi ${firstName},`,
    '',
    `I'd like to request a copy of your latest resume${draft.role.trim() ? ` regarding: ${draft.role.trim()}` : ''}.`,
  ]
  if (draft.note.trim()) lines.push('', draft.note.trim())
  lines.push(
    '',
    'Best,',
    draft.name.trim(),
    ...(draft.organization.trim() ? [draft.organization.trim()] : []),
    ...(draft.email.trim() ? [draft.email.trim()] : []),
  )

  const query = `subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(lines.join('\r\n'))}`
  return `mailto:${encodeURIComponent(recipient).replace('%40', '@')}?${query}`
}


export default function RequestForResume({
  open,
  onClose,
  recipient,
  ownerName,
  subject,
}: RequestForResumeProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState<RequestDraft>(EMPTY_DRAFT)
  const [copied, setCopied] = useState(false)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (!open) setCopied(false)
  }, [open])

  const update =
    (field: keyof RequestDraft) =>
    (e: { target: { value: string } }) =>
      setDraft((d) => ({ ...d, [field]: e.target.value }))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    window.location.href = buildResumeRequestMailto(recipient, ownerName, draft, subject)
    onClose()
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(recipient)
      setCopied(true)
    } catch {
      //
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="rfr"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {open && (
        <form className="rfr-body" onSubmit={handleSubmit}>
          <header className="rfr-head">
            <h2 id={titleId} className="rfr-title">
              Request my resume
            </h2>
            <button type="button" className="rfr-close chrome" onClick={onClose} aria-label="Close">
              Esc
            </button>
          </header>

          <p id={descId} className="rfr-lede">
            Provide the following prerequisite information, and 
            I will provide the latest state of my resume. The notes are especially 
            helpful for understanding the context behind your request. Thanks!

            <br/><br/>
            All requests should be made to &nbsp; 
            <span className="rfr-address">{recipient}</span>.
          </p>

          <div className="rfr-fields">
            <label className="rfr-field">
              <span className="chrome">Name</span>
              <input
                required
                autoFocus
                autoComplete="name"
                value={draft.name}
                onChange={update('name')}
              />
            </label>
            <label className="rfr-field">
              <span className="chrome">Your email</span>
              <input
                type="email"
                autoComplete="email"
                value={draft.email}
                onChange={update('email')}
              />
            </label>
            <label className="rfr-field">
              <span className="chrome">Company / org</span>
              <input
                autoComplete="organization"
                value={draft.organization}
                onChange={update('organization')}
              />
            </label>
            <label className="rfr-field">
              <span className="chrome">Role or context</span>
              <input
                placeholder="e.g. ML eng., GPU infra"
                value={draft.role}
                onChange={update('role')}
              />
            </label>
            <label className="rfr-field rfr-field--wide">
              <span className="chrome">Note (optional)</span>
              <textarea rows={4} value={draft.note} onChange={update('note')} />
            </label>
          </div>

          <footer className="rfr-actions">
            <button type="button" className="rfr-copy chrome" onClick={copyAddress}>
              {copied ? 'Copied' : 'Copy address'}
            </button>
            <div className="rfr-actions-main">
              <button type="button" className="btn rfr-cancel" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn rfr-submit">
                Draft email &#8599;
              </button>
            </div>
          </footer>
        </form>
      )}
    </dialog>
  )
}

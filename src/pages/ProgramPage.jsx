import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check } from '@phosphor-icons/react'
import Logo from '../components/Logo'
import BankCard from '../components/BankCard'
import useSeo from '../hooks/useSeo'
import { useAdmin } from '../data/adminStore.jsx'

const normalizeDigits = (value) => String(value)
  .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .replace(/\D/g, '')

const CSS = `
  .pg-shell { min-height: 100vh; background: var(--bg); color: var(--text); direction: rtl; }
  .pg-main { max-width: 760px; margin: 0 auto; padding: 42px 28px 72px; }
  .pg-card { background: var(--surface); border: 1px solid var(--surface-b); border-radius: 20px; padding: clamp(22px, 4vw, 32px); margin-bottom: 20px; }
  .pg-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .pg-field { display: flex; flex-direction: column; gap: 8px; }
  .pg-field.full { grid-column: 1 / -1; }
  .pg-label { font-size: 13px; font-weight: 700; color: var(--t60); }
  .pg-input { width: 100%; min-height: 48px; padding: 12px 14px; color: var(--text); background: var(--bg2); border: 1.5px solid var(--surface-b); border-radius: 11px; outline: none; font: 14px var(--font-body); transition: border-color .2s, box-shadow .2s; }
  .pg-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(39,94,170,.1); }
  .pg-check { display: flex; align-items: flex-start; gap: 9px; cursor: pointer; font-size: 13.5px; color: var(--text); line-height: 1.6; }
  .pg-check input { margin-top: 3px; accent-color: var(--accent); flex-shrink: 0; }
  .pg-radio-row { display: flex; gap: 18px; flex-wrap: wrap; }
  .pg-section-title { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
  .pg-section-title span { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 8px; background: var(--accent); color: #fff; font-size: 13px; font-weight: 900; }
  .pg-section-title h2 { font-size: 17px; margin: 0; }
  .pg-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .pg-meta-item { background: var(--bg2); border: 1px solid var(--surface-b); border-radius: 14px; padding: 14px 16px; }
  .pg-meta-item .k { font-size: 12px; font-weight: 800; color: var(--accent); margin-bottom: 6px; }
  .pg-meta-item .v { font-size: 14.5px; font-weight: 700; line-height: 1.7; }
  .pg-list { margin: 0; padding: 0 18px 0 0; display: grid; gap: 8px; }
  .pg-list li { font-size: 14px; color: var(--t60); line-height: 1.8; }
  @media (max-width: 580px) {
    .pg-main { padding: 28px 18px 56px; }
    .pg-fields, .pg-meta { grid-template-columns: 1fr; }
    .pg-field.full { grid-column: auto; }
  }
`

function Field({ field, value, onChange }) {
  const common = { className: 'pg-input', value: value ?? '', placeholder: field.placeholder || '' }
  if (field.type === 'textarea') {
    return (
      <label className="pg-field full">
        <span className="pg-label">{field.label}{field.required && ' *'}</span>
        <textarea {...common} rows={3} onChange={e => onChange(e.target.value)} style={{ resize: 'vertical', minHeight: 90 }} />
      </label>
    )
  }
  if (field.type === 'radio') {
    return (
      <div className={`pg-field${field.fullWidth ? ' full' : ''}`}>
        <span className="pg-label">{field.label}{field.required && ' *'}</span>
        <div className="pg-radio-row" style={{ marginTop: 4 }}>
          {(field.options || []).map(opt => (
            <label key={opt} className="pg-check">
              <input type="radio" name={field.key} checked={value === opt} onChange={() => onChange(opt)} />
              {opt}
            </label>
          ))}
        </div>
      </div>
    )
  }
  if (field.type === 'select') {
    return (
      <label className={`pg-field${field.fullWidth ? ' full' : ''}`}>
        <span className="pg-label">{field.label}{field.required && ' *'}</span>
        <select className="pg-input" value={value ?? ''} onChange={e => onChange(e.target.value)}>
          <option value="">انتخاب کنید…</option>
          {(field.options || []).map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </label>
    )
  }
  // text | tel | number
  const isNum = field.type === 'tel' || field.type === 'number'
  return (
    <label className={`pg-field${field.fullWidth ? ' full' : ''}`}>
      <span className="pg-label">{field.label}{field.required && ' *'}</span>
      <input
        {...common}
        type={field.type === 'tel' ? 'tel' : 'text'}
        inputMode={isNum ? 'numeric' : undefined}
        dir={isNum ? 'ltr' : undefined}
        maxLength={field.type === 'tel' ? 11 : field.type === 'number' ? 6 : undefined}
        onChange={e => onChange(isNum ? normalizeDigits(e.target.value).slice(0, field.type === 'tel' ? 11 : 6) : e.target.value)}
      />
    </label>
  )
}

export default function ProgramPage() {
  const { slug } = useParams()
  const { programs = [], ready } = useAdmin()
  const program = useMemo(() => programs.find(x => x.slug === slug && x.published), [programs, slug])

  const [values, setValues] = useState({})
  const [consent, setConsent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useSeo(program ? {
    title: program.seo?.title || program.name,
    description: program.seo?.description,
    keywords: program.seo?.keywords,
  } : {})

  useEffect(() => { window.scrollTo(0, 0) }, [slug])

  const allFields = useMemo(() => (program?.formSections || []).flatMap(s => s.fields || []), [program])
  const setField = (key, v) => setValues(cur => ({ ...cur, [key]: v }))

  if (!ready) {
    return <div className="pg-shell" style={{ display: 'grid', placeItems: 'center' }}><div style={{ color: 'var(--t50)', padding: 60 }}>در حال بارگذاری…</div></div>
  }
  if (!program) {
    return (
      <div className="pg-shell" style={{ display: 'grid', placeItems: 'center' }}>
        <div style={{ textAlign: 'center', padding: 60 }}>
          <p style={{ color: 'var(--t50)', marginBottom: 16 }}>صفحه‌ای با این نشانی پیدا نشد.</p>
          <Link to="/" style={{ color: 'var(--accent)', fontWeight: 700 }}>بازگشت به صفحه اصلی</Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const fail = (message) => {
      setError(message)
      requestAnimationFrame(() => document.getElementById('pg-form-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    }

    for (const f of allFields) {
      const v = (values[f.key] ?? '').toString().trim()
      if (f.required && !v) return fail(`«${f.label}» الزامی است.`)
      if (f.type === 'tel' && (f.required || v) && !/^09\d{9}$/.test(v)) return fail(`«${f.label}» باید شماره موبایل ۱۱ رقمی و با ۰۹ باشد.`)
      if (f.type === 'number' && v) {
        const n = Number(v)
        if (f.min != null && n < f.min) return fail(`«${f.label}» نباید کمتر از ${f.min} باشد.`)
        if (f.max != null && n > f.max) return fail(`«${f.label}» نباید بیشتر از ${f.max} باشد.`)
      }
    }
    if (program.consentText && !consent) return fail('برای ثبت‌نام، تأیید رضایت لازم است.')

    setSending(true)
    try {
      const response = await fetch('/api/program-registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: program.slug, values, consent: true, company: values.company || '' }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'ارسال فرم ناموفق بود')
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err.message || 'ارسال فرم ناموفق بود. لطفاً دوباره تلاش کنید.')
    } finally {
      setSending(false)
    }
  }

  let sectionNo = 0

  return (
    <div className="pg-shell">
      <style>{CSS}</style>
      <header style={{ borderBottom: '1px solid var(--line)', background: 'var(--nav)', backdropFilter: 'blur(14px)' }}>
        <div style={{ maxWidth: 760, height: 68, padding: '0 28px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" aria-label="صفحه اصلی"><Logo size={.92} /></Link>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, color: 'var(--t60)', fontWeight: 700 }}>
            <ArrowRight size={18} weight="bold" aria-hidden="true" />
            بازگشت
          </Link>
        </div>
      </header>

      <main className="pg-main">
        {submitted ? (
          <div className="pg-card" style={{ textAlign: 'center', padding: 'clamp(36px, 5vw, 54px) clamp(22px, 4vw, 34px)', marginTop: 40 }}>
            <div style={{ width: 62, height: 62, margin: '0 auto 20px', display: 'grid', placeItems: 'center', borderRadius: '50%', color: '#22C55E', background: 'rgba(34,197,94,.12)', border: '1px solid rgba(34,197,94,.3)' }}>
              <Check size={28} weight="bold" aria-hidden="true" />
            </div>
            <h1 style={{ fontSize: 'clamp(24px, 5vw, 34px)', marginBottom: 10 }}>{program.successTitle || 'ثبت‌نام با موفقیت انجام شد'}</h1>
            {program.price && (
              <p style={{ color: 'var(--text)', fontWeight: 800, fontSize: 18, marginBottom: 28 }}>
                مبلغ قابل پرداخت: <span style={{ color: 'var(--accent)' }}>{program.price}</span> <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--t50)' }}>تومان</span>
              </p>
            )}
            {(program.showBankCard || program.contactPhone) && (
              <div style={{ textAlign: 'right', background: 'var(--bg2)', border: '1px solid var(--surface-b)', borderRadius: 16, padding: '22px 20px', marginBottom: 28, lineHeight: 1.95 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--accent)', marginBottom: 12 }}>مراحل ثبت‌نام قطعی</div>
                {program.price && (
                  <p style={{ fontSize: 14.5, color: 'var(--t60)', margin: '0 0 18px' }}>
                    برای نهایی شدن ثبت‌نام، مبلغ <strong style={{ color: 'var(--text)' }}>{program.price} تومان</strong> را به کارت زیر واریز کنید:
                  </p>
                )}
                {program.showBankCard && <BankCard />}
                {program.contactPhone && (
                  <p style={{ fontSize: 14.5, color: 'var(--t60)', margin: 0 }}>
                    سپس تصویر رسید واریز را در پیام‌رسان بله یا تلگرام به شماره{' '}
                    <a href={`tel:${program.contactPhone}`} dir="ltr" style={{ color: 'var(--accent)', fontWeight: 800, whiteSpace: 'nowrap' }}>{program.contactPhoneDisplay || program.contactPhone}</a>
                    {' '}ارسال کنید تا ثبت‌نام شما قطعی شود.
                  </p>
                )}
              </div>
            )}
            <Link to="/" style={{ display: 'inline-flex', padding: '12px 24px', borderRadius: 11, background: 'var(--accent)', color: '#fff', fontWeight: 800 }}>بازگشت به صفحه اصلی</Link>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 28 }}>
              {program.hero?.badge && <div style={{ color: 'var(--accent)', fontSize: 12, fontWeight: 800, marginBottom: 10 }}>{program.hero.badge}</div>}
              <h1 style={{ fontSize: 'clamp(26px, 5vw, 38px)', lineHeight: 1.3, marginBottom: 12 }}>{program.hero?.title || program.name}</h1>
              {program.hero?.subtitle && <p style={{ color: 'var(--accent)', fontWeight: 700, marginBottom: 8 }}>{program.hero.subtitle}</p>}
              {program.hero?.description && <p style={{ color: 'var(--t60)', lineHeight: 1.9, whiteSpace: 'pre-line' }}>{program.hero.description}</p>}
            </div>

            {(program.metaCards || []).length > 0 && (
              <section className="pg-card">
                <div className="pg-meta">
                  {program.metaCards.map((m, i) => (
                    <div key={i} className="pg-meta-item" style={m.full ? { gridColumn: '1 / -1' } : undefined}>
                      <div className="k">{m.label}</div>
                      <div className="v">{m.value}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(program.infoSections || []).map((sec, i) => {
              sectionNo += 1
              return (
                <section key={i} className="pg-card">
                  <div className="pg-section-title"><span>{sectionNo}</span><h2>{sec.title}</h2></div>
                  <ul className="pg-list">{(sec.items || []).map((it, j) => <li key={j}>{it}</li>)}</ul>
                </section>
              )
            })}

            <form onSubmit={handleSubmit} noValidate>
              <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.company || ''} onChange={e => setField('company', e.target.value)} style={{ position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden', clipPath: 'inset(50%)', pointerEvents: 'none' }} />

              {(program.formSections || []).map((sec, i) => {
                sectionNo += 1
                return (
                  <section key={i} className="pg-card">
                    <div className="pg-section-title"><span>{sectionNo}</span><h2>{sec.title}</h2></div>
                    <div className="pg-fields">
                      {(sec.fields || []).map(f => (
                        <Field key={f.key} field={f} value={values[f.key]} onChange={v => setField(f.key, v)} />
                      ))}
                    </div>
                  </section>
                )
              })}

              <section className="pg-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {program.consentText && (
                  <label className="pg-check">
                    <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
                    <span>{program.consentText}</span>
                  </label>
                )}
                {error && (
                  <div id="pg-form-error" role="alert" style={{ fontSize: 13, color: '#ef4444', background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)', padding: '12px 14px', borderRadius: 11, lineHeight: 1.7 }}>{error}</div>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  {program.price ? (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--t45)', fontWeight: 800, marginBottom: 6 }}>هزینه ثبت‌نام</div>
                      <div style={{ fontSize: 22, fontWeight: 900 }}>{program.price} <small style={{ fontSize: 13, fontWeight: 600, color: 'var(--t50)' }}>تومان</small></div>
                      {program.priceNote && <div style={{ fontSize: 12, color: 'var(--t50)', marginTop: 4 }}>{program.priceNote}</div>}
                    </div>
                  ) : <span />}
                  <button type="submit" disabled={sending} style={{ minWidth: 180, minHeight: 48, padding: '0 28px', borderRadius: 11, background: 'var(--accent)', color: '#fff', fontSize: 15, fontWeight: 900, opacity: sending ? .65 : 1 }}>
                    {sending ? 'در حال ثبت…' : 'ثبت‌نام'}
                  </button>
                </div>
              </section>
            </form>
          </>
        )}
      </main>
    </div>
  )
}

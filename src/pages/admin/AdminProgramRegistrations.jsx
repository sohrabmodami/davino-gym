import { useCallback, useEffect, useMemo, useState } from 'react'

const TOKEN_KEY = 'davino_admin_token'

const STATUSES = {
  pending: { label: 'پیگیری‌نشده', color: '#F59E0B' },
  contacted: { label: 'پیگیری‌شده', color: '#3B82F6' },
  completed: { label: 'ثبت‌نام تکمیل‌شده', color: '#22C55E' },
  cancelled: { label: 'لغوشده', color: '#EF4444' },
}

const CSS = `
  @keyframes prUp { from { transform: translateY(10px); } to { transform: translateY(0); } }
  .pr-card { background: var(--ad-card); border: 1px solid var(--ad-card-b); border-radius: 16px; padding: 20px; animation: prUp .22s ease; }
  .pr-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 22px; }
  .pr-filter { border: none; padding: 7px 14px; border-radius: 999px; background: transparent; color: var(--ad-text2); font: 700 12px 'Vazirmatn'; white-space: nowrap; cursor: pointer; }
  .pr-filter.active { background: #275EAA; color: #fff; }
  .pr-select { min-width: 160px; background: var(--ad-rowh); color: var(--text); border: 1.5px solid var(--ad-card-b); border-radius: 10px; padding: 9px 12px; outline: none; font: 700 12px 'Vazirmatn'; }
  .pr-btn { padding: 8px 14px; border-radius: 9px; border: 1px solid var(--ad-card-b); background: var(--ad-card); color: var(--ad-text2); font: 700 12px 'Vazirmatn'; cursor: pointer; }
  .pr-btn.primary { background: #275EAA; color: #fff; border-color: #275EAA; }
  @media (max-width: 760px) { .pr-grid { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 520px) { .pr-grid { grid-template-columns: 1fr; } }
`

const faDate = (iso) => {
  try { return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) }
  catch { return iso }
}

const csvEscape = (v) => { const t = String(v ?? ''); return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t }

function exportCsv(rows, programName) {
  // ستون‌ها از اتحاد همهٔ labelها ساخته می‌شوند
  const labelSet = []
  rows.forEach(r => (r.items || []).forEach(it => { if (!labelSet.includes(it.label)) labelSet.push(it.label) }))
  const headers = ['تاریخ', 'برنامه', 'وضعیت', 'مبلغ', ...labelSet]
  const body = rows.map(r => {
    const map = Object.fromEntries((r.items || []).map(it => [it.label, it.value]))
    return [r.date, r.programName, STATUSES[r.status]?.label || r.status, r.price, ...labelSet.map(l => map[l] ?? '')].map(csvEscape).join(',')
  })
  const blob = new Blob(['﻿' + [headers.join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${programName || 'program'}-registrations-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminProgramRegistrations() {
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('all')
  const [program, setProgram] = useState('all')
  const token = sessionStorage.getItem(TOKEN_KEY) || ''

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/program-registrations', { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setAll(Array.isArray(data.registrations) ? data.registrations : [])
    } catch { setError('بارگذاری ثبت‌نام‌ها ناموفق بود.') }
    finally { setLoading(false) }
  }, [token])

  useEffect(() => { load() }, [load])

  const programNames = useMemo(() => {
    const m = new Map()
    all.forEach(r => { if (r.slug) m.set(r.slug, r.programName || r.slug) })
    return [...m.entries()] // [slug, name]
  }, [all])

  const updateStatus = async (id, next) => {
    const prev = all
    const updated = all.map(r => r.id === id ? { ...r, status: next, statusUpdatedAt: new Date().toISOString() } : r)
    setAll(updated); setSavingId(id); setError('')
    try {
      const res = await fetch('/api/program-registrations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ registrations: updated }),
      })
      if (!res.ok) throw new Error('failed')
    } catch { setAll(prev); setError('ذخیره وضعیت ناموفق بود.') }
    finally { setSavingId('') }
  }

  const shown = all
    .filter(r => program === 'all' || r.slug === program)
    .filter(r => status === 'all' || r.status === status)

  const counts = Object.keys(STATUSES).reduce((o, k) => { o[k] = all.filter(r => (program === 'all' || r.slug === program) && r.status === k).length; return o }, {})

  return (
    <div style={{ padding: '36px clamp(18px, 4vw, 40px)', maxWidth: 1080 }}>
      <style>{CSS}</style>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: 'var(--text)', marginBottom: 4 }}>ثبت‌نام برنامه‌ها</h1>
          <p style={{ fontSize: 13, color: 'var(--ad-text2)' }}>{counts.pending || 0} درخواست پیگیری‌نشده</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select className="pr-select" value={program} onChange={e => setProgram(e.target.value)}>
            <option value="all">همهٔ برنامه‌ها</option>
            {programNames.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
          </select>
          <button className="pr-btn" onClick={load}>تازه‌سازی</button>
          <button className="pr-btn primary" disabled={!shown.length} onClick={() => exportCsv(shown, program === 'all' ? 'all' : programNames.find(([s]) => s === program)?.[1])}>خروجی CSV</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, padding: 3, marginBottom: 20, width: 'fit-content', maxWidth: '100%', overflowX: 'auto', background: 'var(--ad-card)', border: '1px solid var(--ad-card-b)', borderRadius: 999 }}>
        <button className={`pr-filter${status === 'all' ? ' active' : ''}`} onClick={() => setStatus('all')}>همه ({shown.length})</button>
        {Object.entries(STATUSES).map(([k, s]) => (
          <button key={k} className={`pr-filter${status === k ? ' active' : ''}`} onClick={() => setStatus(k)}>{s.label} ({counts[k] || 0})</button>
        ))}
      </div>

      {error && <div role="alert" style={{ color: '#EF4444', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 11, padding: '11px 14px', fontSize: 13, marginBottom: 16 }}>{error}</div>}
      {loading ? (
        <div style={{ color: 'var(--ad-text3)', fontSize: 14 }}>در حال بارگذاری…</div>
      ) : shown.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--ad-text3)', background: 'var(--ad-card)', border: '1px dashed var(--ad-card-b)', borderRadius: 16 }}>ثبت‌نامی برای نمایش نیست.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {shown.map(r => {
            const st = STATUSES[r.status] || STATUSES.pending
            const phone = (r.items || []).find(it => /phone|mobile|tel/i.test(it.key))?.value
            return (
              <article key={r.id} className="pr-card" style={{ borderRight: `3px solid ${st.color}` }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid var(--ad-card-b)' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap', marginBottom: 5 }}>
                      <h2 style={{ fontSize: 15, fontWeight: 900, color: 'var(--text)' }}>{r.items?.[0]?.value || 'بدون نام'}</h2>
                      <span style={{ fontSize: 10.5, color: '#275EAA', background: 'rgba(39,94,170,.12)', borderRadius: 999, padding: '3px 9px', fontWeight: 800 }}>{r.programName}</span>
                      <span style={{ fontSize: 10.5, color: st.color, background: `${st.color}16`, border: `1px solid ${st.color}38`, borderRadius: 999, padding: '3px 9px', fontWeight: 800 }}>{st.label}</span>
                      {r.price && <span style={{ fontSize: 10.5, color: 'var(--ad-text3)', background: 'var(--ad-rowh)', borderRadius: 999, padding: '3px 9px', fontWeight: 800 }}>{r.price} تومان</span>}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--ad-text3)' }}>ثبت: {faDate(r.date)}</div>
                  </div>
                  <select className="pr-select" value={r.status} disabled={savingId === r.id} onChange={e => updateStatus(r.id, e.target.value)} style={{ opacity: savingId === r.id ? .6 : 1 }}>
                    {Object.entries(STATUSES).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
                  </select>
                </div>

                <div className="pr-grid">
                  {(r.items || []).map((it, i) => {
                    const ltr = /phone|mobile|tel|code|national/i.test(it.key)
                    const long = String(it.value || '').length > 40
                    return (
                      <div key={i} style={{ minWidth: 0, gridColumn: long ? '1 / -1' : undefined }}>
                        <div style={{ fontSize: 10.5, color: 'var(--ad-text3)', fontWeight: 700, marginBottom: 4 }}>{it.label}</div>
                        <div dir={ltr ? 'ltr' : 'rtl'} style={{ fontSize: 13, color: 'var(--ad-text2)', fontWeight: 600, lineHeight: 1.75, wordBreak: 'break-word', textAlign: ltr ? 'right' : undefined }}>{it.value || '—'}</div>
                      </div>
                    )
                  })}
                </div>

                {phone && (
                  <div style={{ marginTop: 16 }}>
                    <a href={`tel:${phone}`} style={{ display: 'inline-flex', alignItems: 'center', padding: '8px 14px', borderRadius: 9, background: 'rgba(39,94,170,.1)', border: '1px solid rgba(39,94,170,.25)', color: '#275EAA', fontSize: 12, fontWeight: 800 }}>تماس</a>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

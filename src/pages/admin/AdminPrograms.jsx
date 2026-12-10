import { useState } from 'react'
import { useAdmin } from '../../data/adminStore.jsx'

const CSS = `
  .pgx-inp { border: 1.5px solid var(--ad-card-b); border-radius: 10px; padding: 9px 13px; font-size: 13.5px; outline: none; font-family: 'Vazirmatn', sans-serif; width: 100%; box-sizing: border-box; color: var(--text); background: var(--ad-card); transition: border-color .18s; }
  .pgx-inp:focus { border-color: #275EAA; box-shadow: 0 0 0 3px rgba(39,94,170,.08); }
  .pgx-sec { background: var(--ad-card); border-radius: 16px; border: 1px solid var(--ad-card-b); padding: 22px; margin-bottom: 18px; }
  .pgx-lbl { display: block; font-size: 12px; font-weight: 700; color: var(--ad-text2); margin-bottom: 6px; }
  .pgx-h { font-size: 14px; font-weight: 900; color: var(--text); margin-bottom: 14px; }
  .pgx-btn { font-family: 'Vazirmatn', sans-serif; font-size: 13px; font-weight: 800; border-radius: 9px; padding: 9px 16px; cursor: pointer; border: none; }
  .pgx-primary { background: #275EAA; color: #fff; }
  .pgx-ghost { background: var(--ad-card); color: var(--ad-text2); border: 1.5px solid var(--ad-card-b); }
  .pgx-mini { font-size: 11.5px; padding: 6px 11px; border-radius: 8px; }
  .pgx-row { display: flex; align-items: center; gap: 12px; background: var(--ad-card); border: 1px solid var(--ad-card-b); border-radius: 13px; padding: 13px 16px; }
  .pgx-sub { border: 1px dashed var(--ad-card-b); border-radius: 12px; padding: 14px; margin-bottom: 12px; background: var(--ad-rowh); }
  .pgx-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 640px) { .pgx-grid2 { grid-template-columns: 1fr; } }
`

const FIELD_TYPES = [
  { v: 'text', l: 'متن کوتاه' },
  { v: 'textarea', l: 'متن بلند' },
  { v: 'number', l: 'عدد' },
  { v: 'tel', l: 'موبایل' },
  { v: 'radio', l: 'انتخاب (رادیو)' },
  { v: 'select', l: 'انتخاب (کشویی)' },
]

// کامپوننت‌های آمادهٔ ورودی — یک کلیک، فیلد کامل اضافه می‌شود (بدون تنظیم تک‌تک)
const FIELD_PRESETS = [
  { btn: 'نام و نام خانوادگی', f: { type: 'text', label: 'نام و نام خانوادگی', placeholder: 'مثلاً علی احمدی', required: true, fullWidth: true, options: [] } },
  { btn: 'موبایل', f: { type: 'tel', label: 'شماره موبایل', placeholder: '09123456789', required: true, fullWidth: false, options: [] } },
  { btn: 'سن', f: { type: 'number', label: 'سن', placeholder: 'مثلاً ۲۸', required: true, fullWidth: false, options: [] } },
  { btn: 'جنسیت', f: { type: 'radio', label: 'جنسیت', required: true, fullWidth: false, options: ['مرد', 'زن'] } },
  { btn: 'ایمیل', f: { type: 'text', label: 'ایمیل', placeholder: 'example@mail.com', required: false, fullWidth: false, options: [] } },
  { btn: 'کد ملی', f: { type: 'number', label: 'کد ملی', placeholder: '', required: false, fullWidth: false, options: [] } },
  { btn: 'تاریخ تولد', f: { type: 'text', label: 'تاریخ تولد', placeholder: '۱۴۰۰/۰۱/۰۱', required: false, fullWidth: false, options: [] } },
  { btn: 'عضویت باشگاه', f: { type: 'radio', label: 'آیا در باشگاه داوینو عضو هستید؟', required: true, fullWidth: true, options: ['بله', 'خیر'] } },
  { btn: 'بیمه ورزشی', f: { type: 'text', label: 'اعتبار بیمه ورزشی (تاریخ)', placeholder: '۱۴۰۵/۱۲/۲۹', required: false, fullWidth: true, options: [] } },
  { btn: 'آدرس', f: { type: 'textarea', label: 'آدرس', placeholder: '', required: false, fullWidth: true, options: [] } },
  { btn: 'توضیحات', f: { type: 'textarea', label: 'توضیحات (اختیاری)', placeholder: '', required: false, fullWidth: true, options: [] } },
  { btn: 'منبع آشنایی', f: { type: 'radio', label: 'از کجا با این برنامه آشنا شدید؟', required: true, fullWidth: true, options: ['اینستاگرام', 'دوستان و آشنایان', 'سایت داوینو', 'کانال تلگرام', 'سایر'] } },
]

const slugify = (s) => String(s || '').trim().toLowerCase()
  .replace(/[\s_]+/g, '-').replace(/[^\p{L}\p{N}-]/gu, '').replace(/-+/g, '-').replace(/^-|-$/g, '')

const randKey = () => 'f' + Math.random().toString(36).slice(2, 7)

const emptyProgram = {
  slug: '', name: '', published: true, inMenu: false, menuLabel: '',
  seo: { title: '', description: '', keywords: '' },
  hero: { badge: '', title: '', subtitle: '', description: '' },
  metaCards: [],
  infoSections: [],
  formSections: [{ title: 'اطلاعات ثبت‌نام', fields: [{ key: randKey(), type: 'text', label: 'نام و نام خانوادگی', placeholder: '', required: true, fullWidth: true, options: [] }] }],
  consentText: '',
  price: '', priceNote: '',
  showBankCard: true, contactPhone: '', contactPhoneDisplay: '', successTitle: 'ثبت‌نام با موفقیت انجام شد',
}

function Editor({ initial, existingSlugs, onSave, onCancel }) {
  const [f, setF] = useState(() => ({ ...emptyProgram, ...initial, seo: { ...emptyProgram.seo, ...initial.seo }, hero: { ...emptyProgram.hero, ...initial.hero } }))
  const [slugTouched, setSlugTouched] = useState(!!initial.slug)
  const [err, setErr] = useState('')

  const set = (patch) => setF(c => ({ ...c, ...patch }))
  const setHero = (k, v) => setF(c => ({ ...c, hero: { ...c.hero, [k]: v } }))
  const setSeo = (k, v) => setF(c => ({ ...c, seo: { ...c.seo, [k]: v } }))
  const onName = (v) => setF(c => ({ ...c, name: v, slug: slugTouched ? c.slug : slugify(v) }))

  // meta cards
  const addMeta = () => set({ metaCards: [...f.metaCards, { label: '', value: '', full: false }] })
  const setMeta = (i, patch) => set({ metaCards: f.metaCards.map((m, j) => j === i ? { ...m, ...patch } : m) })
  const delMeta = (i) => set({ metaCards: f.metaCards.filter((_, j) => j !== i) })

  // info sections
  const addInfo = () => set({ infoSections: [...f.infoSections, { title: '', items: [] }] })
  const setInfo = (i, patch) => set({ infoSections: f.infoSections.map((s, j) => j === i ? { ...s, ...patch } : s) })
  const delInfo = (i) => set({ infoSections: f.infoSections.filter((_, j) => j !== i) })

  // form sections + fields
  const addFormSec = () => set({ formSections: [...f.formSections, { title: '', fields: [] }] })
  const setFormSec = (i, patch) => set({ formSections: f.formSections.map((s, j) => j === i ? { ...s, ...patch } : s) })
  const delFormSec = (i) => set({ formSections: f.formSections.filter((_, j) => j !== i) })
  const addField = (si) => setFormSec(si, { fields: [...f.formSections[si].fields, { key: randKey(), type: 'text', label: '', placeholder: '', required: false, fullWidth: false, options: [] }] })
  const addPresetField = (si, preset) => setFormSec(si, { fields: [...f.formSections[si].fields, { key: randKey(), ...preset.f }] })
  const setField = (si, fi, patch) => setFormSec(si, { fields: f.formSections[si].fields.map((x, j) => j === fi ? { ...x, ...patch } : x) })
  const delField = (si, fi) => setFormSec(si, { fields: f.formSections[si].fields.filter((_, j) => j !== fi) })

  const submit = () => {
    const slug = slugify(f.slug || f.name)
    if (!f.name.trim()) return setErr('نام برنامه لازم است')
    if (!slug) return setErr('نشانی (slug) لازم است')
    if (existingSlugs.includes(slug)) return setErr('این نشانی قبلاً استفاده شده — نشانی یکتا انتخاب کن')
    if (['admin', 'blog', 'classes', 'register', 'workshop', 'trainer', 'wall-construction'].includes(slug)) return setErr('این نشانی رزرو شده است — نشانی دیگری انتخاب کن')
    // keys یکتا در هر فرم
    const keys = f.formSections.flatMap(s => s.fields.map(x => x.key))
    if (new Set(keys).size !== keys.length) return setErr('کلید فیلدها باید یکتا باشد')
    onSave({ ...f, slug })
  }

  return (
    <div>
      <style>{CSS}</style>

      <div className="pgx-sec">
        <div className="pgx-h">اطلاعات پایه</div>
        <label className="pgx-lbl">نام برنامه *</label>
        <input className="pgx-inp" value={f.name} onChange={e => onName(e.target.value)} placeholder="مثلاً سنگ‌نوردی طبیعت کودکان" />
        <div className="pgx-grid2" style={{ marginTop: 12 }}>
          <div>
            <label className="pgx-lbl">نشانی صفحه (slug) *</label>
            <input className="pgx-inp" dir="ltr" style={{ textAlign: 'left' }} value={f.slug} onChange={e => { setSlugTouched(true); set({ slug: e.target.value }) }} placeholder="nature-kids" />
            <div style={{ fontSize: 11, color: 'var(--ad-text3)', marginTop: 5 }}>آدرس: davinclimb.com/{slugify(f.slug || f.name) || '...'}</div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 24, cursor: 'pointer' }}>
            <input type="checkbox" checked={f.published} onChange={e => set({ published: e.target.checked })} style={{ width: 18, height: 18, accentColor: '#275EAA' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>منتشر شود (در سایت فعال باشد)</span>
          </label>
        </div>

        <div style={{ borderTop: '1px solid var(--ad-card-b)', marginTop: 16, paddingTop: 16 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer' }}>
            <input type="checkbox" checked={f.inMenu} onChange={e => set({ inMenu: e.target.checked })} style={{ width: 18, height: 18, accentColor: '#275EAA' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>نمایش در منوی سایت (بالا و فوتر)</span>
          </label>
          {f.inMenu && (
            <div style={{ marginTop: 12 }}>
              <label className="pgx-lbl">عنوان در منو (کوتاه)</label>
              <input className="pgx-inp" value={f.menuLabel} onChange={e => set({ menuLabel: e.target.value })} placeholder={f.name || 'مثلاً اردوی بزرگسالان'} style={{ maxWidth: 320 }} />
              <div style={{ fontSize: 11, color: 'var(--ad-text3)', marginTop: 5 }}>اگر خالی بماند، نام برنامه در منو نمایش داده می‌شود.</div>
            </div>
          )}
        </div>
      </div>

      <div className="pgx-sec">
        <div className="pgx-h">سربرگ صفحه</div>
        <label className="pgx-lbl">برچسب بالا</label>
        <input className="pgx-inp" value={f.hero.badge} onChange={e => setHero('badge', e.target.value)} placeholder="مثلاً برنامه آموزشی کودکان" />
        <label className="pgx-lbl" style={{ marginTop: 12 }}>عنوان اصلی</label>
        <input className="pgx-inp" value={f.hero.title} onChange={e => setHero('title', e.target.value)} placeholder="عنوان برنامه" />
        <label className="pgx-lbl" style={{ marginTop: 12 }}>زیرعنوان (اختیاری)</label>
        <input className="pgx-inp" value={f.hero.subtitle} onChange={e => setHero('subtitle', e.target.value)} />
        <label className="pgx-lbl" style={{ marginTop: 12 }}>توضیح</label>
        <textarea className="pgx-inp" rows={3} value={f.hero.description} onChange={e => setHero('description', e.target.value)} style={{ resize: 'vertical' }} />
      </div>

      <div className="pgx-sec">
        <div className="pgx-h">کارت‌های اطلاعات (زمان، محل، هزینه…)</div>
        {f.metaCards.map((m, i) => (
          <div key={i} className="pgx-sub">
            <div className="pgx-grid2">
              <div><label className="pgx-lbl">عنوان</label><input className="pgx-inp" value={m.label} onChange={e => setMeta(i, { label: e.target.value })} placeholder="مثلاً زمان برنامه" /></div>
              <div><label className="pgx-lbl">مقدار</label><input className="pgx-inp" value={m.value} onChange={e => setMeta(i, { value: e.target.value })} placeholder="مثلاً دوشنبه ۲ شهریور" /></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: 'var(--ad-text2)', cursor: 'pointer' }}>
                <input type="checkbox" checked={m.full} onChange={e => setMeta(i, { full: e.target.checked })} style={{ accentColor: '#275EAA' }} /> تمام‌عرض
              </label>
              <button className="pgx-btn pgx-ghost pgx-mini" style={{ color: '#ef4444' }} onClick={() => delMeta(i)}>حذف</button>
            </div>
          </div>
        ))}
        <button className="pgx-btn pgx-ghost pgx-mini" onClick={addMeta}>+ افزودن کارت</button>
      </div>

      <div className="pgx-sec">
        <div className="pgx-h">بخش‌های لیستی (وسایل، نکات…)</div>
        {f.infoSections.map((s, i) => (
          <div key={i} className="pgx-sub">
            <label className="pgx-lbl">عنوان بخش</label>
            <input className="pgx-inp" value={s.title} onChange={e => setInfo(i, { title: e.target.value })} placeholder="مثلاً فهرست وسایل مورد نیاز" />
            <label className="pgx-lbl" style={{ marginTop: 10 }}>موارد (هر خط یک مورد)</label>
            <textarea className="pgx-inp" rows={4} value={(s.items || []).join('\n')} onChange={e => setInfo(i, { items: e.target.value.split('\n').map(x => x.trim()).filter(Boolean) })} style={{ resize: 'vertical' }} />
            <div style={{ textAlign: 'left', marginTop: 8 }}><button className="pgx-btn pgx-ghost pgx-mini" style={{ color: '#ef4444' }} onClick={() => delInfo(i)}>حذف بخش</button></div>
          </div>
        ))}
        <button className="pgx-btn pgx-ghost pgx-mini" onClick={addInfo}>+ افزودن بخش لیستی</button>
      </div>

      <div className="pgx-sec">
        <div className="pgx-h">سازندهٔ فرم ثبت‌نام</div>
        {f.formSections.map((s, si) => (
          <div key={si} className="pgx-sub" style={{ borderStyle: 'solid' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', marginBottom: 12 }}>
              <div style={{ flex: 1 }}>
                <label className="pgx-lbl">عنوان بخش فرم</label>
                <input className="pgx-inp" value={s.title} onChange={e => setFormSec(si, { title: e.target.value })} placeholder="مثلاً اطلاعات کودک" />
              </div>
              <button className="pgx-btn pgx-ghost pgx-mini" style={{ color: '#ef4444' }} onClick={() => delFormSec(si)}>حذف بخش</button>
            </div>

            {s.fields.map((fld, fi) => (
              <div key={fld.key} style={{ background: 'var(--ad-card)', border: '1px solid var(--ad-card-b)', borderRadius: 10, padding: 12, marginBottom: 10 }}>
                <div className="pgx-grid2">
                  <div><label className="pgx-lbl">برچسب فیلد</label><input className="pgx-inp" value={fld.label} onChange={e => setField(si, fi, { label: e.target.value })} placeholder="مثلاً نام کودک" /></div>
                  <div><label className="pgx-lbl">نوع</label>
                    <select className="pgx-inp" value={fld.type} onChange={e => setField(si, fi, { type: e.target.value })}>
                      {FIELD_TYPES.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}
                    </select>
                  </div>
                </div>
                {(fld.type === 'radio' || fld.type === 'select') && (
                  <div style={{ marginTop: 10 }}>
                    <label className="pgx-lbl">گزینه‌ها (با ویرگول جدا کن)</label>
                    <input className="pgx-inp" value={(fld.options || []).join('، ')} onChange={e => setField(si, fi, { options: e.target.value.split(/[،,]/).map(x => x.trim()).filter(Boolean) })} placeholder="مثلاً پسر، دختر" />
                  </div>
                )}
                {(fld.type === 'text' || fld.type === 'textarea' || fld.type === 'number' || fld.type === 'tel') && (
                  <div style={{ marginTop: 10 }}>
                    <label className="pgx-lbl">متن راهنما (placeholder)</label>
                    <input className="pgx-inp" value={fld.placeholder || ''} onChange={e => setField(si, fi, { placeholder: e.target.value })} />
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ad-text2)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!fld.required} onChange={e => setField(si, fi, { required: e.target.checked })} style={{ accentColor: '#275EAA' }} /> اجباری
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ad-text2)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!fld.fullWidth} onChange={e => setField(si, fi, { fullWidth: e.target.checked })} style={{ accentColor: '#275EAA' }} /> تمام‌عرض
                  </label>
                  <button className="pgx-btn pgx-ghost pgx-mini" style={{ color: '#ef4444', marginRight: 'auto' }} onClick={() => delField(si, fi)}>حذف فیلد</button>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 10, padding: '12px 12px 10px', border: '1px dashed var(--ad-card-b)', borderRadius: 10, background: 'var(--ad-card)' }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--ad-text2)', marginBottom: 9 }}>افزودن سریع (کامپوننت آماده):</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {FIELD_PRESETS.map(p => (
                  <button key={p.btn} type="button" className="pgx-btn pgx-ghost pgx-mini" onClick={() => addPresetField(si, p)}>+ {p.btn}</button>
                ))}
                <button type="button" className="pgx-btn pgx-ghost pgx-mini" style={{ borderStyle: 'dashed' }} onClick={() => addField(si)}>+ فیلد دلخواه</button>
              </div>
            </div>
          </div>
        ))}
        <button className="pgx-btn pgx-ghost pgx-mini" style={{ marginTop: 4 }} onClick={addFormSec}>+ افزودن بخش فرم</button>
      </div>

      <div className="pgx-sec">
        <div className="pgx-h">رضایت، هزینه و پرداخت</div>
        <label className="pgx-lbl">متن رضایت (اگر خالی باشد، چک‌باکس رضایت نمایش داده نمی‌شود)</label>
        <textarea className="pgx-inp" rows={2} value={f.consentText} onChange={e => set({ consentText: e.target.value })} style={{ resize: 'vertical' }} />
        <div className="pgx-grid2" style={{ marginTop: 12 }}>
          <div><label className="pgx-lbl">هزینه (تومان)</label><input className="pgx-inp" value={f.price} onChange={e => set({ price: e.target.value })} placeholder="۱،۲۵۰،۰۰۰" /></div>
          <div><label className="pgx-lbl">توضیح هزینه</label><input className="pgx-inp" value={f.priceNote} onChange={e => set({ priceNote: e.target.value })} placeholder="برای هر نفر" /></div>
        </div>
        <div className="pgx-grid2" style={{ marginTop: 12 }}>
          <div><label className="pgx-lbl">شماره تماس (برای ارسال رسید)</label><input className="pgx-inp" dir="ltr" value={f.contactPhone} onChange={e => set({ contactPhone: e.target.value })} placeholder="09201246057" /></div>
          <div><label className="pgx-lbl">نمایش شماره تماس</label><input className="pgx-inp" dir="ltr" value={f.contactPhoneDisplay} onChange={e => set({ contactPhoneDisplay: e.target.value })} placeholder="0920 124 6057" /></div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={f.showBankCard} onChange={e => set({ showBankCard: e.target.checked })} style={{ width: 18, height: 18, accentColor: '#275EAA' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>نمایش کارت بانکی در صفحهٔ موفقیت</span>
        </label>
        <label className="pgx-lbl" style={{ marginTop: 14 }}>عنوان صفحهٔ موفقیت</label>
        <input className="pgx-inp" value={f.successTitle} onChange={e => set({ successTitle: e.target.value })} />
      </div>

      <div className="pgx-sec">
        <div className="pgx-h">سئو (SEO)</div>
        <label className="pgx-lbl">عنوان سئو</label>
        <input className="pgx-inp" value={f.seo.title} onChange={e => setSeo('title', e.target.value)} placeholder="اگر خالی بماند از نام برنامه استفاده می‌شود" />
        <label className="pgx-lbl" style={{ marginTop: 12 }}>توضیحات سئو</label>
        <textarea className="pgx-inp" rows={2} value={f.seo.description} onChange={e => setSeo('description', e.target.value)} style={{ resize: 'vertical' }} />
        <label className="pgx-lbl" style={{ marginTop: 12 }}>کلمات کلیدی</label>
        <input className="pgx-inp" value={f.seo.keywords} onChange={e => setSeo('keywords', e.target.value)} placeholder="با ویرگول جدا کن" />
      </div>

      {err && <div style={{ fontSize: 13, color: '#ef4444', background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)', borderRadius: 10, padding: '10px 14px', marginBottom: 14 }}>{err}</div>}
      <div style={{ display: 'flex', gap: 12, position: 'sticky', bottom: 0, background: 'var(--ad-page)', padding: '12px 0' }}>
        <button className="pgx-btn pgx-primary" onClick={submit}>ذخیره برنامه</button>
        <button className="pgx-btn pgx-ghost" onClick={onCancel}>انصراف</button>
      </div>
    </div>
  )
}

export default function AdminPrograms() {
  const { programs = [], addProgram, updateProgram, deleteProgram } = useAdmin()
  const [editing, setEditing] = useState(null)

  const save = (data) => {
    if (editing === 'new') addProgram(data)
    else updateProgram(editing.id, data)
    setEditing(null)
  }
  const remove = (p) => { if (window.confirm(`برنامهٔ «${p.name}» حذف شود؟`)) deleteProgram(p.id) }
  const existingSlugs = programs.filter(p => editing === 'new' || p.id !== editing?.id).map(p => p.slug)

  return (
    <div style={{ padding: 'clamp(18px, 3vw, 32px) clamp(20px, 3vw, 40px)', maxWidth: 820 }}>
      <style>{CSS}</style>
      {editing ? (
        <>
          <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)', marginBottom: 20 }}>{editing === 'new' ? 'برنامهٔ جدید' : 'ویرایش برنامه'}</h2>
          <Editor initial={editing === 'new' ? {} : editing} existingSlugs={existingSlugs} onSave={save} onCancel={() => setEditing(null)} />
        </>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--text)' }}>برنامه‌ها / صفحه‌های ثبت‌نام</h2>
              <p style={{ fontSize: 12.5, color: 'var(--ad-text3)', marginTop: 4 }}>{programs.length} برنامه</p>
            </div>
            <button className="pgx-btn pgx-primary" onClick={() => setEditing('new')}>+ برنامهٔ جدید</button>
          </div>
          {programs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--ad-text3)', padding: '50px 0', background: 'var(--ad-card)', border: '1px dashed var(--ad-card-b)', borderRadius: 14 }}>هنوز برنامه‌ای ساخته نشده.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {programs.map(p => (
                <div key={p.id} className="pgx-row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--text)' }}>{p.name}</span>
                      <span style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 9px', borderRadius: 999, background: p.published ? 'rgba(34,197,94,.14)' : 'var(--ad-rowh)', color: p.published ? '#16a34a' : 'var(--ad-text3)' }}>{p.published ? 'منتشر شده' : 'پیش‌نویس'}</span>
                    </div>
                    <a href={`/${p.slug}`} target="_blank" rel="noreferrer" dir="ltr" style={{ fontSize: 11.5, color: '#275EAA', textAlign: 'right', display: 'block' }}>/{p.slug}</a>
                  </div>
                  <button className="pgx-btn pgx-ghost pgx-mini" onClick={() => setEditing(p)}>ویرایش</button>
                  <button className="pgx-btn pgx-ghost pgx-mini" style={{ color: '#ef4444' }} onClick={() => remove(p)}>حذف</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

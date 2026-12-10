import { useState } from 'react'

const CARD_NUMBER = '6219861884441865'
const CARD_NUMBER_DISPLAY = '6219 8618 8444 1865'
const CARD_HOLDER = 'محمد مهدی بنهری'

const CSS = `
  .ws-bank-card {
    position: relative; width: 100%; max-width: 380px; margin: 0 auto 18px;
    aspect-ratio: 1.586; border-radius: 18px; overflow: hidden;
    background: linear-gradient(145deg, #9c7e46 0%, #b29059 42%, #6f5730 100%);
    color: #fff; box-shadow: 0 18px 40px rgba(120, 90, 40, .34), 0 2px 0 rgba(255,255,255,.1) inset;
    text-align: left; direction: ltr; isolation: isolate;
  }
  .ws-bank-card::before {
    content: ''; position: absolute; inset: -40% -20% auto auto; width: 70%; height: 90%;
    background: radial-gradient(circle, rgba(255,245,220,.18) 0%, transparent 68%);
    pointer-events: none;
  }
  .ws-bank-card::after {
    content: ''; position: absolute; inset: auto auto -45% -25%; width: 75%; height: 95%;
    background: radial-gradient(circle, rgba(0,0,0,.14) 0%, transparent 65%);
    pointer-events: none;
  }
  .ws-bank-shine {
    position: absolute; inset: 0;
    background: linear-gradient(115deg, transparent 35%, rgba(255,250,235,.1) 48%, transparent 62%);
    pointer-events: none;
  }
  .ws-bank-inner {
    position: relative; z-index: 1; height: 100%;
    padding: clamp(18px, 4.5vw, 24px); display: flex; flex-direction: column; justify-content: space-between;
  }
  .ws-bank-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
  .ws-bank-brand { font: 800 21px var(--font-latin); color: #fff; line-height: 1; letter-spacing: -.01em; }
  .ws-bank-brand small { display: block; font: 600 9px var(--font-latin); color: rgba(255,255,255,.65); letter-spacing: .01em; margin-top: 4px; }
  .ws-bank-chip {
    width: 42px; height: 32px; border-radius: 7px;
    background: linear-gradient(135deg, #f0d78a 0%, #c9a24a 40%, #f5e3a6 70%, #b8903e 100%);
    box-shadow: 0 2px 6px rgba(0,0,0,.28);
    position: relative; overflow: hidden;
  }
  .ws-bank-chip::before, .ws-bank-chip::after {
    content: ''; position: absolute; left: 0; right: 0; height: 1px; background: rgba(120,80,20,.4);
  }
  .ws-bank-chip::before { top: 33%; }
  .ws-bank-chip::after { top: 66%; }
  .ws-bank-contactless { width: 26px; height: 26px; color: rgba(255,255,255,.8); }
  .ws-bank-number {
    font: 700 clamp(17px, 4.6vw, 22px) var(--font-latin);
    letter-spacing: .14em; color: #fff; margin: 8px 0 0;
    text-shadow: 0 1px 2px rgba(0,0,0,.28);
  }
  .ws-bank-bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .ws-bank-label { font: 600 9px var(--font-latin); letter-spacing: .16em; color: rgba(255,255,255,.55); text-transform: uppercase; margin-bottom: 4px; }
  .ws-bank-name { font: 700 14px var(--font-body); color: #fff; letter-spacing: .02em; }
  .ws-bank-bank { font: 700 14px var(--font-latin); color: #fff; letter-spacing: .01em; }
  .ws-bank-copy {
    border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.12);
    color: #fff; border-radius: 999px; padding: 6px 13px; font: 700 11px var(--font-body);
    backdrop-filter: blur(6px); cursor: pointer; white-space: nowrap;
  }
  .ws-bank-copy:hover { background: rgba(255,255,255,.2); }
`

export default function BankCard() {
  const [copied, setCopied] = useState(false)
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(CARD_NUMBER)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* ignore */ }
  }
  return (
    <>
      <style>{CSS}</style>
      <div className="ws-bank-card" role="img" aria-label={`شماره کارت ${CARD_NUMBER_DISPLAY} به نام ${CARD_HOLDER}`}>
        <div className="ws-bank-shine" aria-hidden="true" />
        <div className="ws-bank-inner">
          <div className="ws-bank-top">
            <div>
              <div className="ws-bank-brand">blu<small>bank, but lovely</small></div>
              <div style={{ marginTop: 14 }} className="ws-bank-chip" aria-hidden="true" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
              <svg className="ws-bank-contactless" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M8.5 8.5c2.2 2.2 2.2 5.8 0 8M12 6c3.9 3.9 3.9 10.1 0 14M15.5 3.5c5.5 5.5 5.5 14.5 0 20" />
              </svg>
              <button type="button" className="ws-bank-copy" onClick={copyNumber}>{copied ? 'کپی شد' : 'کپی شماره'}</button>
            </div>
          </div>
          <div className="ws-bank-number">{CARD_NUMBER_DISPLAY}</div>
          <div className="ws-bank-bottom">
            <div>
              <div className="ws-bank-label">Card Holder</div>
              <div className="ws-bank-name">{CARD_HOLDER}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="ws-bank-label">Bank Card</div>
              <div className="ws-bank-bank">blu bank</div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

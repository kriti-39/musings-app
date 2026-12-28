import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { RiRocketLine, RiCloseLine, RiFileCopyLine, RiCheckLine, RiExternalLinkLine } from 'react-icons/ri'

// ─── The move to the new version ─────────────────────────────────────────────
// A strip at the top of every page and an item in the menu. Until the launch
// both say "Coming soon" and do nothing when tapped. At the launch moment they
// switch on by themselves — no second release is needed — and open a short
// sheet that walks people through getting the new version and removing this one.
//
// Nothing else in the app is touched: no data, no login, no bookings.

const NEW_VERSION_URL = 'https://learn.musingswithdeva.com'

// 1 January 2027, 12:00 midnight in India (IST is UTC+5:30).
const LAUNCH_AT = Date.UTC(2026, 11, 31, 18, 30, 0)

// True once the launch time has passed. If the app is left open across
// midnight it flips by itself, and it checks again whenever the app is brought
// back to the front (a phone may have slept through the timer).
//
// On a Vercel preview link (never the real address) `?preview=launched` shows
// the after-launch look early, so it can be checked before the day.
function previewingLaunch() {
  return window.location.hostname.endsWith('.vercel.app')
    && new URLSearchParams(window.location.search).get('preview') === 'launched'
}

function useNewVersionLive() {
  const [live, setLive] = useState(() => Date.now() >= LAUNCH_AT || previewingLaunch())

  useEffect(() => {
    if (live) return
    const check = () => { if (Date.now() >= LAUNCH_AT) setLive(true) }
    // setTimeout can't wait longer than ~24.8 days; re-check every hour until close.
    const wait = Math.min(Math.max(LAUNCH_AT - Date.now(), 0) + 1000, 3600000)
    const t = setTimeout(check, wait)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      clearTimeout(t)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [live])

  return live
}

function SoonPill() {
  return (
    <span className="ml-auto shrink-0 text-[10px] font-semibold uppercase tracking-wide bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">
      Coming soon
    </span>
  )
}

// ─── The strip under the header ──────────────────────────────────────────────
export function NewVersionBanner() {
  const live = useNewVersionLive()
  const [open, setOpen] = useState(false)

  if (!live) {
    return (
      <div aria-disabled="true"
        className="flex items-center gap-2.5 px-4 lg:px-6 py-2.5 bg-white border-b border-gray-100 text-sm text-gray-400 cursor-default select-none">
        <RiRocketLine size={17} className="shrink-0" />
        <span className="font-medium text-gray-500">New version</span>
        <SoonPill />
      </div>
    )
  }

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="w-full flex items-center gap-2.5 px-4 lg:px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold transition-colors">
        <RiRocketLine size={17} className="shrink-0" />
        <span>The new version is here</span>
        <span className="ml-auto shrink-0 bg-white/20 rounded-full px-2.5 py-0.5 text-xs">Get it</span>
      </button>
      {open && <NewVersionSheet onClose={() => setOpen(false)} />}
    </>
  )
}

// ─── The item in the side menu ───────────────────────────────────────────────
export function NewVersionMenuItem({ onNavigate }) {
  const live = useNewVersionLive()
  const [open, setOpen] = useState(false)

  if (!live) {
    return (
      <div aria-disabled="true"
        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 cursor-default select-none">
        <RiRocketLine size={18} />
        New version
        <SoonPill />
      </div>
    )
  }

  return (
    <>
      <button onClick={() => { onNavigate?.(); setOpen(true) }}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-amber-600 bg-amber-50 hover:bg-amber-100 transition-colors">
        <RiRocketLine size={18} />
        Get the new version
      </button>
      {open && <NewVersionSheet onClose={() => setOpen(false)} />}
    </>
  )
}

// ─── How to move across ──────────────────────────────────────────────────────
function NewVersionSheet({ onClose }) {
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)   // iPadOS
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(NEW_VERSION_URL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copy this link:', NEW_VERSION_URL)
    }
  }

  const steps = isIOS
    ? [
        <>Tap <b>Copy link</b> below.</>,
        <>Open <b>Safari</b>, paste the link in the address bar and go.</>,
        <>Tap <b>Share</b> → <b>Add to Home Screen</b> → <b>Add</b>.</>,
        <>Open the new app from your Home Screen and sign in with the <b>same user ID and password</b>.</>,
        <>Allow <b>notifications</b> when asked, so you get class reminders.</>,
      ]
    : [
        <>Tap <b>Open the new version</b> below.</>,
        <>Tap <b>Install</b> (or ⋮ → <b>Add to Home screen</b> / <b>Install app</b>).</>,
        <>Open the new app from your Home Screen and sign in with the <b>same user ID and password</b>.</>,
        <>Allow <b>notifications</b> when asked, so you get class reminders.</>,
      ]

  return createPortal(
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[90dvh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Get the new version</h2>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600">
            <RiCloseLine size={20} />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm text-gray-500">
            Your account is already set up there. It only takes a minute.
          </p>

          <ol className="mt-4 space-y-2.5">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-700">
                <span className="shrink-0 w-5 h-5 rounded-full bg-amber-50 text-amber-600 text-xs font-semibold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>

          {isIOS ? (
            <button onClick={copyLink}
              className="w-full mt-5 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg py-3 text-sm font-semibold transition-colors">
              {copied ? <><RiCheckLine size={17} /> Link copied</> : <><RiFileCopyLine size={17} /> Copy link</>}
            </button>
          ) : (
            <a href={NEW_VERSION_URL} target="_blank" rel="noopener noreferrer"
              className="w-full mt-5 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg py-3 text-sm font-semibold transition-colors">
              <RiExternalLinkLine size={17} /> Open the new version
            </a>
          )}
          <p className="text-[11px] text-gray-400 text-center mt-2 break-all">{NEW_VERSION_URL.replace('https://', '')}</p>

          {/* Last step: remove this one, so nobody keeps booking in the old app. */}
          <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
            <p className="text-sm font-semibold text-gray-800">Then remove the old app</p>
            <div className="flex items-center gap-4 mt-3">
              <figure className="text-center">
                <img src="/icons/new-version-192.png" alt="New app icon" className="w-12 h-12 rounded-xl mx-auto" />
                <figcaption className="text-[11px] text-green-600 font-medium mt-1">Keep</figcaption>
              </figure>
              <figure className="text-center">
                <img src="/icons/icon-192.png" alt="Old app icon" className="w-12 h-12 rounded-xl mx-auto opacity-80" />
                <figcaption className="text-[11px] text-red-500 font-medium mt-1">Remove</figcaption>
              </figure>
              <p className="text-xs text-gray-500 leading-snug">
                {isIOS
                  ? <>Press and hold the old icon → <b>Remove App</b> → <b>Delete App</b>.</>
                  : <>Press and hold the old icon → <b>Uninstall</b>.</>}
              </p>
            </div>
            <p className="text-[11px] text-gray-400 mt-2.5">
              This only removes the old app from your phone. Your account and classes are safe.
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

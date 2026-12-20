import { useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CircleUserRound, House, BookOpen, Video as Camera } from 'lucide-react'
import { Back, villagePages, pages, type Page, getLocal, setLocal } from './ui'
import Home, { Footer } from './Home'
import { Calculator, Land, Guide, Help, Paper } from './Public'
import VideoPage from './Video'
import Staff from './Staff'
import './shadcn.css'
import './style.css'
import './inside.css'
import './village.css'
import { MotionConfig } from 'motion/react'

function readPage(): Page {
  const id = location.hash.slice(1)
  return Object.hasOwn(pages, id) ? (id as Page) : 'beranda'
}
function App() {
  const [page, navigate] = useState(readPage)
  const [big, changeText] = useState(() => getLocal('besar', false))
  const [chosen, choose] = useState('')
  const [{ area, source, result, saved }, edit] = useState(() =>
    getLocal('kalkulator', { area: '', source: '', result: false, saved: 0 }),
  )
  useEffect(() => {
    const onRoute = (e: HashChangeEvent) => {
      if (history.state == null && e.oldURL) history.replaceState({ localBack: true }, '')
      navigate(readPage())
    }
    if (!history.state) history.replaceState({ localBack: false }, '')
    window.addEventListener('hashchange', onRoute)
    return () => window.removeEventListener('hashchange', onRoute)
  }, [])
  useLayoutEffect(() => {
    document.title = pages[page] + ' • REPLANT-TA’AWUN'
    document.getElementById('utama')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [page])
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('big', big)
    setLocal('besar', big)
  }, [big])
  function calc(value: string, show = false, from = '') {
    const state = { area: value, source: from, result: show, saved: Date.now() }
    if (!setLocal('kalkulator', state)) state.saved = 0
    edit(state)
  }
  return (
    <>
      <a
        className="skip"
        href="#utama"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('utama')?.focus()
        }}
      >
        Langsung ke isi
      </a>
      <header className="top no-print">
        <div className="wrap bar">
          <a href="#beranda" className="brand" title="Kembali ke beranda">
            <img src="./tunas.svg" width="54" height="51" alt="" />
            <span>
              REPLANT-TA’AWUN <small>Simulasi KDMP</small>
            </span>
          </a>
          <nav aria-label="Menu utama">
            {(
              [
                ['beranda', House],
                ['panduan', BookOpen],
                ['video', Camera],
              ] as const
            ).map(([id, Icon]) => (
              <a key={id} href={'#' + id} aria-current={id === page ? 'page' : undefined}>
                <Icon />
                {pages[id]}
              </a>
            ))}
          </nav>
          <div className="account">
            <a href="#daftar" className="link">
              Daftar
            </a>
            <a className="link" href="#masuk">
              <CircleUserRound />
              Masuk
            </a>
          </div>
          <button className="text-toggle" onClick={() => changeText(!big)} aria-pressed={big}>
            <b>{big ? 'A−' : 'A+'}</b> {big ? 'Teks biasa' : 'Perbesar teks'}
          </button>
        </div>
      </header>
      <main
        id="utama"
        tabIndex={-1}
        className={page === 'beranda' ? 'home' : 'inner wrap ' + page + '-page'}
      >
        {page !== 'beranda' && (
          <div className="backrow no-print">
            <Back />
            <div>
              {page !== 'simulasi' && (
                <a className="link" href="#simulasi">
                  Ganti peran
                </a>
              )}
              {page !== 'bantuan' && (
                <a className="link" href="#bantuan">
                  Bantuan
                </a>
              )}
            </div>
          </div>
        )}
        {page === 'beranda' && <Home />}
        {page === 'panduan' && <Guide />}
        {page === 'video' && <VideoPage />}
        {page === 'lahan' && <Land chosen={chosen} choose={choose} calc={calc} />}
        {page === 'hitung' && <Calculator {...{ area, source, result, saved, calc }} />}
        {page === 'bantuan' && <Help plot={chosen} />}
        {page === 'formulir' && <Paper />}
        <div hidden={page !== 'pengurus' && !(page in villagePages)}>
          <Staff page={page} />
        </div>
      </main>
      <Footer />
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
if (
  import.meta.env.PROD &&
  !window.replantMedia &&
  location.protocol !== 'file:' &&
  'serviceWorker' in navigator
) {
  navigator.serviceWorker.register('./sw.js').catch(() => {})
}

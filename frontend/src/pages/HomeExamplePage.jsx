import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import useSeo from '../lib/useSeo'
import HomeQuote from './HomeQuote'

// These are sample briefs, not case histories. Keeping them under the homepage
// hash preserves shareable links and browser history without changing app routes.
export default function HomeExamplePage({ examples, index }) {
  const { t, language } = useLanguage()
  const [quote, setQuote] = useState(false)
  const heading = useRef(null)
  const item = examples.items[index]
  const next = examples.items[(index + 1) % examples.items.length]
  const category = t.services.items[item.service].label
  const intent = 'example:' + item.id
  useSeo({ title: item.title + ' · ' + examples.label, description: item.brief, path: '/', language })
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [index])

  return (
    <article className="vk-case-page" lang={language}>
      <div className="vk-case-mast">
        <div className="vk-case-width">
          <div className="vk-case-nav">
            <Link to="/#home-work">
              <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.6" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
              {examples.back}
            </Link>
            <small dir="ltr">0{index + 1} / 0{examples.items.length}</small>
          </div>
          <p className="vk-case-label">{examples.label} · {category}</p>
          <h1 ref={heading} tabIndex={-1}>{item.title}</h1>
        </div>
      </div>
      <div className="vk-case-width vk-case-content">
        <figure>
          <span className="vk-cover-frame" data-tile={index} aria-hidden="true">
            <img src="/images/projectCovers.webp" alt="" />
          </span>
          <figcaption>{examples.intro}</figcaption>
        </figure>
        <div className="vk-case-copy">
          {['brief', 'approach', 'deliverable'].map((field, i) => (
            <section key={field}>
              <span aria-hidden="true">0{i + 1}</span>
              <div><h2>{examples[field]}</h2><p>{item[field]}</p></div>
            </section>
          ))}
          <button type="button" className="vk-quote" aria-haspopup="dialog" data-quote={intent} onClick={() => setQuote(true)}>
            {examples.quote}
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
          </button>
        </div>
      </div>
      <div className="vk-case-width">
        <Link className="vk-case-next" to={'/#calisma/' + next.id}>
          <span>{examples.next}</span><strong>{next.title} <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg></strong>
        </Link>
      </div>
      {quote && <HomeQuote requested={intent} onClose={() => setQuote(false)} />}
    </article>
  )
}

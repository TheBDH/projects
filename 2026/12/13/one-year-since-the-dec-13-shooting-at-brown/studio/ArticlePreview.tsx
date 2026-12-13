import {useEffect, useRef, useState} from 'react'
import type {UserViewComponent} from 'sanity/structure'

type PreviewWindow = Window & {renderArticle?: (article: unknown, preview: boolean) => void}

export const ArticlePreview: UserViewComponent = ({document}) => {
  const frame = useRef<HTMLIFrameElement>(null)
  const [phone, setPhone] = useState(false)
  const [ready, setReady] = useState(false)
  const article = document.displayed

  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => {
      const page = frame.current?.contentWindow as PreviewWindow | null
      page?.renderArticle?.(article, true)
    }, 150)
    return () => clearTimeout(timer)
  }, [ready, article])

  return (
    <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
      <div style={{display: 'flex', justifyContent: 'center', gap: 8, padding: 10}}>
        <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>Full width</button>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
      </div>
      <iframe ref={frame} title="Article preview" src="/static/preview/index.html"
        onLoad={() => setReady(true)}
        style={{flex: 1, width: phone ? '390px' : '100%', maxWidth: '100%', alignSelf: 'center', border: 0}} />
    </div>
  )
}

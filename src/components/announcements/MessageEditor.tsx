// Message editor with production's toolbar (B, I, U, Normal, bullet list, numbered list, link, image,
// undo, redo) and a "0 / 1000 characters" counter (APM-06, APM-13). Uncontrolled contentEditable:
// the parent remounts it via `key` to load new content (e.g. a template).

import { useEffect, useRef, useState } from 'react'
import { LinkOutlined, OrderedListOutlined, PictureOutlined, RedoOutlined, UndoOutlined, UnorderedListOutlined } from '@ant-design/icons'

export const MAX_CHARS = 1000
const textOf = (html: string) => {
  const d = document.createElement('div')
  d.innerHTML = html
  return d.textContent ?? ''
}

export default function MessageEditor({ value, onChange, disabled, status }: {
  value?: string
  onChange?: (html: string) => void
  disabled?: boolean
  status?: 'error'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(() => textOf(value ?? '').length)

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value ?? '')) {
      ref.current.innerHTML = value ?? ''
      setCount(textOf(value ?? '').length)
    }
    // Only seed when the outside value differs from what the user typed.
  }, [value])

  const emit = () => {
    if (!ref.current) return
    let html = ref.current.innerHTML
    if (textOf(html).length > MAX_CHARS) {
      ref.current.textContent = textOf(html).slice(0, MAX_CHARS)
      html = ref.current.innerHTML
    }
    setCount(textOf(html).length)
    onChange?.(html === '<br>' ? '' : html)
  }
  const exec = (cmd: string, arg?: string) => {
    if (disabled) return
    ref.current?.focus()
    document.execCommand(cmd, false, arg)
    emit()
  }

  const tools: { key: string; label: string; node: React.ReactNode; run: () => void; chip?: boolean }[] = [
    { key: 'b', label: 'Bold', node: <b style={{ fontFamily: 'Georgia, serif', fontSize: 17 }}>B</b>, run: () => exec('bold') },
    { key: 'i', label: 'Italic', node: <i style={{ fontFamily: 'Georgia, serif', fontSize: 16 }}>I</i>, run: () => exec('italic') },
    { key: 'u', label: 'Underline', node: <u style={{ fontFamily: 'Georgia, serif', fontSize: 15 }}>U</u>, run: () => exec('underline') },
    { key: 'n', label: 'Normal', node: 'Normal', run: () => exec('formatBlock', 'p'), chip: true },
    { key: 'ul', label: 'Bullet list', node: <UnorderedListOutlined />, run: () => exec('insertUnorderedList') },
    { key: 'ol', label: 'Numbered list', node: <OrderedListOutlined />, run: () => exec('insertOrderedList') },
    { key: 'a', label: 'Link', node: <LinkOutlined rotate={45} />, run: () => { const url = window.prompt('Link URL'); if (url) exec('createLink', url) } },
    { key: 'img', label: 'Image', node: <PictureOutlined />, run: () => { const url = window.prompt('Image URL'); if (url) exec('insertImage', url) } },
    { key: 'undo', label: 'Undo', node: <UndoOutlined style={{ color: '#8c8c8c' }} />, run: () => exec('undo') },
    { key: 'redo', label: 'Redo', node: <RedoOutlined style={{ color: '#8c8c8c' }} />, run: () => exec('redo') },
  ]

  return (
    <div>
      <div className={`an-editor${status === 'error' ? ' an-editor-error' : ''}${disabled ? ' an-editor-disabled' : ''}`}>
        <div className="an-editor-bar">
          {tools.map((t) => (
            <button key={t.key} type="button" aria-label={t.label} className={t.chip ? 'an-chip' : undefined} disabled={disabled}
              onMouseDown={(e) => { e.preventDefault(); t.run() }}>
              {t.node}
            </button>
          ))}
        </div>
        <div ref={ref} className="an-editor-body" contentEditable={!disabled} suppressContentEditableWarning onInput={emit} role="textbox" aria-label="Message" aria-multiline />
      </div>
      <div className="an-count">{count} / {MAX_CHARS} characters</div>
    </div>
  )
}

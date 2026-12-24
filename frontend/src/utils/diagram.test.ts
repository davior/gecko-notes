// @vitest-environment jsdom
import DOMPurify from 'dompurify'
import { describe, expect, it } from 'vitest'
import { sanitizeDiagramSvg } from './diagram'

const wrap = (label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg"><g><foreignObject width="90" height="48">` +
  `<div xmlns="http://www.w3.org/1999/xhtml"><span><p>${label}</p></span></div>` +
  `</foreignObject></g></svg>`

describe('sanitizeDiagramSvg', () => {
  it('keeps line breaks in HTML labels, and the text after them', () => {
    const out = sanitizeDiagramSvg(DOMPurify, wrap('one<br />two&nbsp;three'))
    expect(out).toMatch(/one<br[^>]*\/>two&#160;three/)
  })

  it('produces well-formed XML, as image exports require', () => {
    const out = sanitizeDiagramSvg(DOMPurify, wrap('one<br />two&nbsp;three'))
    const doc = new window.DOMParser().parseFromString(out, 'image/svg+xml')
    expect(doc.getElementsByTagName('parsererror')).toHaveLength(0)
  })

  it('still strips scripts, event handlers and embedded images', () => {
    const out = sanitizeDiagramSvg(
      DOMPurify,
      wrap('<img src="x" onerror="alert(1)"><script>alert(2)</script><span onclick="alert(3)">ok</span>'),
    )
    expect(out).not.toMatch(/<img|<script|onerror|onclick/i)
    expect(out).toContain('ok')
  })
})

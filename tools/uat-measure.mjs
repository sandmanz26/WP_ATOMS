// Measures our listing pages at 1440×1024 the way UAT was measured (knowledge/modules/UAT_SPEC.md).
// Usage: node tools/uat-measure.mjs "Fleet,Customer" [screenshot-dir]   (labels as in the sidebar; dev server on 5173)
// Uses the newest chrome-headless-shell in the Playwright cache (env EXE overrides it).
import { createRequire } from 'module'
import { execSync } from 'child_process'
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright')
const labels = process.argv[2].split(',').map((s) => s.trim()), dir = process.argv[3]
const b = await chromium.launch({ executablePath: process.env.EXE ?? execSync('find ~/Library/Caches/ms-playwright -type f -name chrome-headless-shell | sort | tail -1').toString().trim() })
await Promise.all(labels.map(async (label) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 1024 } }), errs = []
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 140)))
  await p.goto('http://localhost:5173/'); await p.waitForSelector('.shell-menu li')
  await p.fill('.shell-search input', label); await p.waitForTimeout(400)
  await p.locator('.shell-menu .ant-menu-item').getByText(label, { exact: true }).click(); await p.waitForTimeout(900)
  const o = await p.evaluate(() => {
    const M = document.querySelector('.uat-page') ?? document.querySelector('.ant-layout-content')
    const V = (e) => e.getBoundingClientRect().width > 0
    const R = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 2) / 2).join(',') }
    const S = (e, ps) => { const c = getComputedStyle(e); return ps.map((k) => c[k]).join('|') }
    const q = (s) => [...M.querySelectorAll(s)].filter(V), out = {}
    const t = q('.ant-table')[0], top = t ? t.getBoundingClientRect().top : 500
    out.controls = q('button,input,.ant-select,.ant-picker,.ant-tabs-tab').filter((e) => !e.closest('td,th,.ant-pagination') && !(e.tagName === 'INPUT' && e.closest('.ant-select,.ant-picker')) && e.getBoundingClientRect().top < top).slice(0, 14)
      .map((e) => { const w = e.tagName === 'INPUT' ? e.closest('.ant-input-affix-wrapper') ?? e : e; return `${(e.placeholder || e.innerText || e.querySelector('input')?.placeholder || e.querySelector('.anticon')?.className || '').replace(/\n/g, ' ').slice(0, 32)} [${R(w)}] ${S(w, ['fontSize', 'borderRadius'])}` })
    if (t) {
      out.table = R(t)
      out.th = [...t.querySelectorAll('thead th')].filter(V).map((e) => `${e.innerText.trim()}:${Math.round(e.getBoundingClientRect().width)}${e.querySelector('.ant-table-column-sorter') ? 's' : ''}${e.className.includes('fix') ? 'P' : ''}`).join(', ')
      const th = t.querySelector('thead th'), row = t.querySelector('tbody tr.ant-table-row')
      out.head = Math.round(th.getBoundingClientRect().height * 10) / 10 + ' ' + S(th, ['padding', 'fontSize', 'fontWeight', 'backgroundColor'])
      if (row) out.row = [...t.querySelectorAll('tbody tr.ant-table-row')].map((r) => Math.round(r.getBoundingClientRect().height * 10) / 10).join('/') + ' ' + S(row.children[1], ['padding', 'fontSize', 'color']) + ' cursor=' + getComputedStyle(row).cursor
      const tag = t.querySelector('.ant-tag'); if (tag) out.tag = tag.innerText + ' ' + S(tag, ['fontSize', 'lineHeight', 'padding', 'borderRadius', 'backgroundColor', 'color'])
    }
    const g = q('.ant-pagination')[0]; if (g) out.pagination = R(g) + ' ' + g.innerText.replace(/\n/g, ' ')
    out.cards = q('div,button').filter((e) => { const r = e.getBoundingClientRect(); return r.top > 150 && r.top < 175 && r.height > 90 && r.height < 200 && r.width > 100 && r.width < 320 && getComputedStyle(e).backgroundColor === 'rgb(255, 255, 255)' }).map(R)
    return out
  })
  if (dir) await p.screenshot({ path: `${dir}/m-${label.replace(/\W+/g, '-')}.png` })
  console.log(`## ${label}${errs.length ? ' ERRORS ' + errs.slice(0, 3).join(' ; ') : ''}\n${JSON.stringify(o, null, 1)}`)
}))
await b.close()

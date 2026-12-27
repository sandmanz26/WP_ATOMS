// Sub-contractors nested-leftover fix (18 Dec 2026). Inline into figma_execute (eval is blocked); set NUMS, BUDGET.
// Problem: deepMigrate v1 swapped the outer part (Table cell, Breadcrumb, Button, Form Item…) to COMPASS but kept the
// legacy instance-swap overrides inside it, so old Tag / Avatar / Breadcrumb Link / icons stay nested.
// "Old" = structural mismatch (the nested main differs from the node at the same index path in the outer instance's
// own main) AND its key is in root plugin data `scOldKeys` (keys seen in the 66 OLD clones minus the COMPASS / ATOM BC
// target sets). Needed because COMPASS / ATOM BC masters themselves use some old-catalog parts natively
// (Side Navbar → old Avatar, Date Selector → old Button, Filter 2.0 → old Tag / Status): those are library-owned.
// Target: old Tag / Status → native COMPASS Tag / Status with the colour mapped from the label (ST); otherwise the
// native set's variant with exactly the same property values; otherwise `scSwap[oldKey]`; otherwise skipped + reported.
// One swap at a time, re-resolved by index path from the frame (ids under a swapped instance change); visible texts and
// text visibility written back. Frame marker `nestFix`=1 once nothing old is left.
figma.skipInvisibleInstanceChildren = false;
const pairs = JSON.parse(figma.root.getPluginData('scAllPairs')); const SW = JSON.parse(figma.root.getPluginData('scSwap'));
const OLD = JSON.parse(figma.root.getPluginData('scOldKeys'));
const SKIP = ['43a88843']; // Upload Picture card: accepted leftover (user, 18 Dec)
const ST = { 'Active': 'Success', 'Approved': 'Success', 'Suspended': 'Warning', 'Pending Information': 'Default', 'Pending Verification': 'Default', 'Pending Approval': 'Processing', 'Rejected': 'Error', 'Deactivated': 'Error', 'Inactive': 'Default' };
const t0 = Date.now(); const out = []; const skipped = {};
const keyOf = (m) => m ? ((m.parent && m.parent.type === 'COMPONENT_SET') ? m.parent.key : m.key) : '?';
const fonts = new Set(); const load = async (t) => { const f = t.fontName; if (f === figma.mixed) return false; const k = f.family + '|' + f.style; if (!fonts.has(k)) { await Promise.race([figma.loadFontAsync({ family: f.family, style: f.style }), new Promise(r => setTimeout(r, 4000))]); fonts.add(k); } return true; };
const at = (root, path) => { let n = root; for (const i of path) n = n.children[i]; return n; };
const find = async (frame) => {
  const res = [];
  const walk = async (n, path, outer, rel) => {
    for (let i = 0; i < (n.children || []).length; i++) {
      const c = n.children[i]; const p = path.concat(i);
      if (c.type === 'INSTANCE') {
        if (outer) {
          const om = await outer.getMainComponentAsync(); let mn = null; try { mn = at(om, rel.concat(i)); } catch (e) {}
          const cm = await c.getMainComponentAsync();
          if (mn && mn.type === 'INSTANCE') { const nm = await mn.getMainComponentAsync(); const k = keyOf(cm).slice(0, 8);
            if (nm && cm && keyOf(nm) !== keyOf(cm) && OLD[k]) { if (!SKIP.includes(k)) res.push({ path: p, k, name: cm.name, to: nm.id }); continue; } }
          await walk(c, p, outer, rel.concat(i));
        } else await walk(c, p, c, []);
      } else if (c.children) await walk(c, p, outer, outer ? rel.concat(i) : rel);
    }
  };
  await walk(frame, [], null, []); return res;
};
const vt = (n) => n.findAllWithCriteria({ types: ['TEXT'] });
for (const [o, nid, num] of pairs) {
  if (NUMS && !NUMS.includes(num)) continue;
  if (Date.now() - t0 > BUDGET) { out.push('budget stop at ' + num); break; }
  const F = await figma.getNodeByIdAsync(nid); if (F.getPluginData('nestFix') === '1') continue;
  const list = await find(F); let done = 0, err = 0;
  for (const it of list) {
    if (Date.now() - t0 > BUDGET) break;
    try {
      const native = await figma.getNodeByIdAsync(it.to); let target = null; const want = it.name.split(', ');
      if (it.k === 'f3f4d98b') { const st = ST[(want[0] || '').replace('Status=', '')] || 'Default'; target = native.parent.children.find(v => v.name === 'Status=' + st); }
      else if (native.parent && native.parent.type === 'COMPONENT_SET') target = native.parent.children.find(v => { const vn = v.name.split(', '); return want.every(w => vn.includes(w)) && (vn.length === want.length || (vn.length === want.length + 1 && vn.includes('Library=COMPASS'))); }) || null;
      if (!target && SW[it.k]) { const s = await figma.getNodeByIdAsync(SW[it.k]); if (s) target = s.type === 'COMPONENT_SET' ? (s.children.find(v => want.every(w => v.name.split(', ').includes(w))) || s.defaultVariant) : s; }
      if (!target) { const g = it.k + ' ' + it.name.slice(0, 40); skipped[g] = (skipped[g] || 0) + 1; continue; }
      const c = at(F, it.path); const before = vt(c).map(t => ({ ch: t.characters, v: t.visible }));
      c.swapComponent(target); done++;
      const after = vt(at(F, it.path));
      if (after.length === before.length) for (let i = 0; i < after.length; i++) { if (after[i].visible !== before[i].v) after[i].visible = before[i].v; if (after[i].characters !== before[i].ch && await load(after[i])) after[i].characters = before[i].ch; }
    } catch (e) { err++; }
  }
  const left = await find(F); const lk = {}; left.forEach(x => lk[x.k] = (lk[x.k] || 0) + 1);
  if (!left.length) F.setPluginData('nestFix', '1');
  out.push(num + ' swapped ' + done + ' err ' + err + ' left ' + JSON.stringify(lk));
}
return { out, skipped };

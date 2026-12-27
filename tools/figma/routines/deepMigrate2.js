// STATUS 17 Dec 2026: EXPERIMENT, DO NOT USE AS IS. Tried on Sub-contractors 3.3 / 1.10: name-based replay fails where the
// legacy part is a local wrapper ("Table cell content" > Table Cell) whose layer tree differs from the COMPASS part;
// it doubled cell texts and kept placeholder rows. Kept as a starting point; the rollout used deepMigrate.js (v1).
// deepMigrate2 (17 Dec 2026): migrate one legacy screen to COMPASS / ATOM BC by key, KEEPING overrides.
// Why: swapComponent() drops every override under the swapped instance (visibility, nested instance swaps,
// variant / boolean / text properties). deepMigrate (v1) only wrote visible texts back, so hidden legacy
// content came back (placeholder rows, notes), inputs fell back to placeholder state and nested old
// instances (Input, Avatar, Badge, Select Menu…) survived inside the new parts.
// v2 snapshots the subtree first and replays it after the swap, matching children by (name, nth same name).
// Nested old instances are swapped to their mapped target during the replay (recursively).
// A Form Item whose Type has no equivalent in the target set (e.g. Type=Autocomplete) is detached and walked
// into instead of swapped whole, so its parts are migrated one by one.
// Args (globals in the calling script): swap {oldKey8: targetSetId}, navId, root (the detached clone).
const keyOf = async (i) => { const m = await i.getMainComponentAsync(); if (!m) return '?'; return ((m.parent && m.parent.type === 'COMPONENT_SET') ? m.parent.key : m.key).slice(0, 8); };
const loaded = new Set();
const load = async (f) => { if (f === figma.mixed) return false; const k = f.family + '|' + f.style; if (!loaded.has(k)) { await Promise.race([figma.loadFontAsync({ family: f.family, style: f.style }), new Promise(r => setTimeout(r, 4000))]); loaded.add(k); } return true; };
const sets = {}; for (const [k, id] of Object.entries(swap)) { const s = await figma.getNodeByIdAsync(id); if (s) sets[k] = s; }
const stats = { swapped: 0, detached: 0, nav: 0, restored: 0, skipped: {} };
const snap = async (n) => {
  const s = { name: n.name, visible: n.visible, type: n.type };
  if (n.type === 'TEXT') { s.chars = n.characters; s.font = n.fontName; }
  if (n.type === 'INSTANCE') { const m = await n.getMainComponentAsync(); s.key = await keyOf(n); s.variant = m ? m.name : ''; let cp = {}; try { cp = n.componentProperties; } catch (e) {} s.props = {}; for (const [k, v] of Object.entries(cp)) if (v.type !== 'INSTANCE_SWAP') s.props[k.split('#')[0]] = v.value; }
  if ('children' in n) { s.kids = []; for (const c of n.children) s.kids.push(await snap(c)); }
  return s;
};
const pickVariant = (set, variantName) => {
  if (set.type !== 'COMPONENT_SET') return set; const want = variantName.split(', ');
  const vs = set.children.filter(v => want.every(p => v.name.split(', ').includes(p)));
  return vs.find(v => /Library=COMPASS/.test(v.name)) || vs[0] || set.children.find(v => /Library=COMPASS/.test(v.name)) || set.defaultVariant;
};
const setProps = (n, props) => {
  let cp = {}; try { cp = n.componentProperties; } catch (e) { return; }
  const out = {};
  for (const [full, v] of Object.entries(cp)) { const base = full.split('#')[0]; if (v.type === 'INSTANCE_SWAP') continue; if (base in props && props[base] !== v.value) { if (v.type === 'VARIANT') { const opts = n.componentPropertyDefinitions ? null : null; out[full] = props[base]; } else out[full] = props[base]; } }
  if (cp.Library && cp.Library.value !== 'COMPASS') out.Library = 'COMPASS';
  for (const [k, v] of Object.entries(out)) { try { n.setProperties({ [k]: v }); } catch (e) {} }
};
const replay = async (n, s) => {
  if (!s) return;
  if (n.visible !== s.visible) { n.visible = s.visible; stats.restored++; }
  if (n.type === 'TEXT' && s.chars !== undefined && n.characters !== s.chars) { if (await load(n.fontName)) { try { n.characters = s.chars; stats.restored++; } catch (e) {} } }
  if (n.type === 'INSTANCE' && s.type === 'INSTANCE') {
    const cur = await keyOf(n);
    if (s.key !== cur && sets[s.key]) { n.swapComponent(pickVariant(sets[s.key], s.variant)); stats.swapped++; }
    else if (s.key !== cur && !sets[s.key]) { stats.skipped[s.key] = (stats.skipped[s.key] || 0) + 1; }
    setProps(n, s.props);
  }
  if ('children' in n && s.kids) {
    const seen = {};
    for (const c of [...n.children]) { const i = seen[c.name] = (seen[c.name] || 0) + 1; const sc = s.kids.filter(k => k.name === c.name)[i - 1]; await replay(c, sc); }
  }
};
const FI = /Form Item \/ (Vertical|Horizontal)/;
const walk = async (node) => {
  for (const c of [...(node.children || [])]) {
    if (c.type !== 'INSTANCE') { await walk(c); continue; }
    const k = await keyOf(c);
    if (k === '97e5d782' && navId) { const nav = (await figma.getNodeByIdAsync(navId)).clone(); const p = c.parent; p.insertChild(p.children.indexOf(c), nav); nav.x = c.x; nav.y = c.y; nav.resize(nav.width, c.height); nav.visible = c.visible; c.remove(); stats.nav++; continue; }
    if (sets[k]) {
      const m = await c.getMainComponentAsync(); const set = sets[k];
      const type = (m.name.match(/Type=([^,]+)/) || [])[1];
      const noType = FI.test(c.name) && set.type === 'COMPONENT_SET' && type && set.componentPropertyDefinitions.Type && !set.componentPropertyDefinitions.Type.variantOptions.includes(type);
      if (!noType) {
        const s = await snap(c); c.swapComponent(pickVariant(set, m.name)); stats.swapped++;
        await replay(c, s);
        // ATOM BC Date Selector "Type=Last Updated" stacks its label (64 px); legacy is one line.
        if (c.name === 'Date Selector' && c.height > 40) { const tx = []; for (const t of c.findAllWithCriteria({ types: ['TEXT'] })) if (t.visible) tx.push(t.characters); try { c.setProperties({ Type: 'Date', Table: 'Activity', 'Sub-Module': 'NA', Module: 'Staff' }); } catch (e) {} const nt = c.findAllWithCriteria({ types: ['TEXT'] }).filter(t => t.visible); if (nt.length === tx.length) for (let i = 0; i < nt.length; i++) if (nt[i].characters !== tx[i] && await load(nt[i].fontName)) nt[i].characters = tx[i]; }
        continue;
      }
    }
    if (swap[k] && !sets[k]) { stats.skipped[k] = (stats.skipped[k] || 0) + 1; continue; } // mapped, but the target is not in the file (needs import): keep, report
    if (/^(Icon \/|_)/.test(c.name)) continue; // icons and private parts: their parent decides
    const f = c.detachInstance(); stats.detached++; await walk(f);
  }
};
await walk(root);

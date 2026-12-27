#!/usr/bin/env python3
"""Turn saved Jira search results (JSON from searchJiraIssuesUsingJql,
fields summary/description/status/updated/parent/issuetype, markdown format)
into knowledge/jira/<EPIC>_<SLUG>_TICKETS.md, one file per epic.
Usage: python3 -I tools/jira-snapshot.py <date> page1.json [page2.json ...]"""
import json, re, sys, os, collections
date, files = sys.argv[1], sys.argv[2:]
issues = {}
for f in files:
    _d = json.load(open(f))['issues']
    for x in (_d['nodes'] if isinstance(_d, dict) else _d):
        issues[x['key']] = x
def adf(n):
    # Fallback when Jira returns Atlassian Document Format instead of markdown.
    if isinstance(n, str) or n is None: return n or ''
    t = n.get('type'); c = ''.join(adf(k) for k in n.get('content', []))
    if t == 'text': return n.get('text', '')
    if t in ('paragraph', 'heading', 'tableRow'): return c + '\n\n'
    if t == 'listItem': return '- ' + c.strip() + '\n'
    if t == 'tableCell' or t == 'tableHeader': return c.strip() + ' | '
    if t == 'hardBreak': return '\n'
    return c
desc = lambda f: adf(f.get('description')).strip()
num = lambda k: int(k.split('-')[1])
epics = {k: v for k, v in issues.items() if not v['fields'].get('parent')}
kids = collections.defaultdict(list)
for k, v in issues.items():
    p = v['fields'].get('parent')
    if p: kids[p['key']].append(v)
out = 'knowledge/jira'; os.makedirs(out, exist_ok=True)
index = []
for ek in sorted(epics, key=num):
    e = epics[ek]['fields']
    slug = re.sub(r'[^A-Z0-9]+', '_', e['summary'].upper()).strip('_')[:40]
    name = f"{ek.replace('-', '')}_{slug}_TICKETS.md"
    L = [f"# {ek} · {e['summary']} — Jira snapshot", '',
         f"Snapshot of epic {ek} and all child tickets, fetched {date} for sessions without Jira access. "
         "Jira stays the source of truth; refresh with `tools/jira-snapshot.py` (see `JIRA_SNAPSHOT_README.md`).", '',
         f"- Epic status: {e['status']['name']} · last updated {e['updated'][:10]}",
         f"- Child tickets: {len(kids[ek])}", '', '## Ticket list', '',
         '| Key | Type | Status | Updated | Summary |', '|---|---|---|---|---|']
    ch = sorted(kids[ek], key=lambda v: num(v['key']))
    for v in ch:
        f = v['fields']
        L.append(f"| {v['key']} | {f['issuetype']['name']} | {f['status']['name']} | {f['updated'][:10]} | {f['summary'].replace('|', '/')} |")
    if desc(e):
        L += ['', '## Epic description', '', desc(e)]
    for v in ch:
        f = v['fields']
        L += ['', '---', '', f"## {v['key']} · {f['summary']}", '',
              f"*{f['issuetype']['name']} · {f['status']['name']} · updated {f['updated'][:10]}*", '',
              desc(f) or '_(no description)_']
    open(f'{out}/{name}', 'w').write('\n'.join(L) + '\n')
    index.append((ek, e['summary'], e['status']['name'], len(ch), name))
R = ['# Jira snapshot — index', '',
     f"Offline copy of every module epic in Jira project MOVE (westpoint.atlassian.net), fetched **{date}**. "
     "It exists so a Claude session without the Atlassian connector can still read the tickets. "
     "Each file holds the epic plus every child ticket with its full description (markdown).", '',
     '**Rules:** Jira is the source of truth. A session with Jira access should refresh this snapshot '
     'before relying on it for recent edits. A session without Jira must say it is working from the snapshot dated above.', '',
     '| Epic | Module | Status | Tickets | File |', '|---|---|---|---|---|']
R += [f"| {k} | {s} | {st} | {n} | `{f}` |" for k, s, st, n, f in index]
R += ['', '## Refreshing', '',
      '1. Run `searchJiraIssuesUsingJql` (cloudId `e42e860c-a0bf-47e3-8f55-c39fb332b7c5`) with '
      '`parent in (<epics>) OR key in (<epics>)`, fields `summary, description, status, updated, parent, issuetype`, '
      '`responseContentFormat: markdown`, `maxResults: 100`, paging with `nextPageToken` until `hasNextPage` is false.',
      '2. Large results are saved to files; copy each page to the scratchpad.',
      '3. `python3 -I tools/jira-snapshot.py <YYYY-MM-DD> page1.json page2.json …`',
      '4. Add new epics to the JQL when a new module starts. Not included: comments, attachments, sub-tasks of child tickets, changelog.']
open(f'{out}/JIRA_SNAPSHOT_README.md', 'w').write('\n'.join(R) + '\n')
print(index)

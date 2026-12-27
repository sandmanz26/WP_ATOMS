// The labelled form field shared by the Leave drawers and modals (UAT_SPEC.md "Form page":
// label 14/24 with 8 under it, control 32, 16 below).
import type { ReactNode } from 'react'

export function Field({ label, children, hint }: { label: ReactNode; children: ReactNode; hint?: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ marginBottom: 8, fontSize: 14, lineHeight: '24px' }}>{label}</div>
      {children}
      {hint && <div className="u-sub" style={{ marginTop: 4 }}>{hint}</div>}
    </div>
  )
}

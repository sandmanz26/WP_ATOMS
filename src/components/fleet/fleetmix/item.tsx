// A piece of equipment with its own icon (user, 30 Dec 2026: "tambahkan variant untuk icon juga"). The icon says what it is, never its status.
import type { ReactNode } from 'react'
import { CarOutlined, CreditCardOutlined, DesktopOutlined, EnvironmentOutlined, FireOutlined, MedicineBoxOutlined, MobileOutlined, SafetyOutlined, SoundOutlined, VideoCameraOutlined } from '@ant-design/icons'

const ICONS: Record<string, ReactNode> = {
  'Bus Check': <CarOutlined />, CCTV: <VideoCameraOutlined />, 'ICCID Number': <MobileOutlined />, GPS: <EnvironmentOutlined />, 'Safety Belt Check': <SafetyOutlined />, 'Fire Extinguisher Expiry Date': <FireOutlined />, 'Fire Extinguisher': <FireOutlined />,
  'First Aid Kit': <MedicineBoxOutlined />, 'On-board Unit Number': <CreditCardOutlined />, 'Electronic Display System': <DesktopOutlined />, 'Speaker System': <SoundOutlined />,
}
export const ItemIcon = ({ label, tile }: { label: string; tile?: boolean }) => <i className={`fx-ic${tile ? ' tile' : ''}`} aria-hidden>{ICONS[label]}</i>
/** The name, with the icon before it when asked for; `children` is a second line. */
export const Item = ({ label, icon, children }: { label: string; icon: string; children?: ReactNode }) => (icon === 'none' ? <>{label}{children}</> : <span className="fx-item"><ItemIcon label={label} tile={icon === 'tile'} /><span>{label}{children}</span></span>)

// Which design the trip drawer and its page show: the Default (the same as UAT), the product team's own design
// (user, 23 Dec 2026: next to Default, "agar saya mudah compare") or the theme (../drawermix).
// The earlier design list was taken out on 23 Dec 2026: "kita buang saja yang namanya earlier design agar tidak
// membingungkan". The choice is the theme's, so it goes for every module at once.
import type { ComponentType } from 'react'
import type { AppPage } from '@/App'
import type { Trip } from '../tripsData'
import { MixDrawer } from '../drawermix/MixBody'
import { MixPage } from '../drawermix/PageBody'
import * as F1 from '../figmaclean/F1'
import * as P1 from '../figmaclean/P1'
import { THEME } from '../../detailmix/theme'

export type DesignKey = 'f1' | 'product' | 'mix'
export interface PageProps { trip: Trip; onNavigate: (page: AppPage) => void; onChanged: () => void }
export const DESIGNS: Record<DesignKey, { Page: ComponentType<PageProps>; Drawer: ComponentType<F1.DrawerBodyProps> }> = {
  f1: { Page: F1.Page, Drawer: F1.Drawer }, product: { Page: P1.Page, Drawer: P1.Drawer }, mix: { Page: MixPage, Drawer: MixDrawer },
}
export const useDesign = (): DesignKey => { const t = THEME.use(); return t.on ? 'mix' : t.product ? 'product' : 'f1' }

// Form with map variant (moved from 05-drawers-modals): old 19-form-special-with-map-route-point-create-page story.
import type { CSSProperties } from 'react'
import { Button, ConfigProvider, Form, Input, Select, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { REF_FONT } from './c-drawer'

// Reference: docs/component-compare/19-form-special-with-map-route-point-create-page@2x.png (2266x1216 px = 1133x608 CSS),
// captured at about 95%. Shown at 100%: 1193x640. The scale is taken from the full-page Figma shot
// "Shot Route Point Manager - Create - RPM-CRT-01" (243:6, 1440x922 at 100%): there the form column is 565 wide and the
// map 566x553, which the crop's 537.5 and 538x525.5 match at 95%.
// Route Point create page: "Basic Information" form on the left, a Google map (Singapore city centre) on the right.
//
// The map is a static, offline look-alike: an SVG drawn in the reference's own pixel space (viewBox = the map's
// rectangle in the 2x image), with water, parks, expressways, district/road labels, POI pins and MRT badges placed
// where the screenshot has them, plus HTML copies of the Google Maps controls (Map/Satellite, fullscreen,
// camera control, Pegman, zoom, Google logo and attribution bar). Live tiles are not used because they do not load
// headless and would not match the captured view.


const PAGE_BG = '#f6f7f9'
const ROAD = '#8a9fbc'
const WATER = '#8edbef'
const PARK = '#c3ecd4'
const PARK_LIGHT = '#dcf4e6'
const MAP_FONT = "Roboto, 'Helvetica Neue', Arial, sans-serif"

type Pt = [number, number]
const d = (pts: Pt[], close = false) => 'M' + pts.map((p) => p.join(' ')).join(' L') + (close ? ' Z' : '')

// ---- map geometry, in reference-image pixels ----
const water: Pt[][] = [
  [[2040, 300], [2120, 290], [2233, 280], [2233, 520], [2150, 505], [2050, 520], [1990, 600], [1990, 700], [2233, 688], [2233, 760], [2150, 772], [2080, 742], [1960, 722], [1900, 760], [1850, 782], [1790, 772], [1760, 722], [1722, 690], [1742, 630], [1800, 612], [1868, 642], [1920, 600], [1950, 500], [1965, 420], [1990, 340]],
  [[1157, 1092], [1260, 1072], [1420, 1042], [1520, 1012], [1600, 992], [1700, 992], [1760, 1042], [1820, 1092], [1950, 1082], [2080, 1032], [2233, 962], [2233, 1171], [1157, 1171]],
]
const parks: Pt[][] = [
  [[2010, 522], [2233, 540], [2233, 688], [1996, 700]],
  [[2110, 205], [2233, 175], [2233, 282], [2115, 292]],
  [[1800, 782], [1960, 732], [2080, 752], [2150, 782], [2233, 772], [2233, 942], [2080, 1012], [1950, 1062], [1850, 1080], [1800, 1062], [1762, 1002], [1702, 982], [1722, 900], [1762, 842]],
  [[1500, 420], [1580, 400], [1620, 450], [1610, 530], [1540, 540], [1500, 500]],
  [[1158, 560], [1200, 540], [1215, 600], [1170, 620]],
  [[1500, 700], [1560, 690], [1580, 740], [1520, 760]],
  [[1600, 140], [1650, 130], [1660, 190], [1610, 200]],
]
const lightParks: Pt[][] = [
  [[1380, 1000], [1560, 990], [1560, 1060], [1390, 1080]],
  [[2100, 120], [2233, 120], [2233, 180], [2110, 200]],
]
const pink: Pt[] = [[1205, 800], [1300, 772], [1360, 800], [1362, 880], [1300, 902], [1205, 882]]
const river: Pt[] = [[1290, 562], [1360, 572], [1430, 600], [1520, 612], [1600, 622], [1690, 642], [1742, 642]]
const highways: Pt[][] = [
  [[1157, 872], [1220, 832], [1290, 772], [1350, 722], [1420, 692], [1490, 620], [1525, 520], [1515, 420], [1495, 300], [1515, 200], [1565, 150], [1605, 120]],
  [[1157, 962], [1230, 982], [1330, 990], [1430, 990], [1530, 986], [1600, 976], [1680, 986], [1740, 1012], [1790, 1032], [1860, 1042], [1940, 1022], [2040, 962], [2140, 902], [2233, 862]],
  [[1898, 522], [2000, 502], [2100, 487], [2233, 472]],
  [[1720, 520], [1800, 440], [1880, 380], [1960, 332], [2040, 302], [2233, 262]],
  [[1400, 1171], [1500, 1062], [1560, 982], [1600, 902], [1650, 822], [1700, 742], [1760, 662], [1830, 562], [1878, 482], [1898, 422], [1878, 332], [1850, 252], [1862, 120]],
  [[1157, 182], [1200, 150], [1260, 130], [1300, 120]],
  [[1157, 812], [1200, 800], [1240, 770]],
  [[2233, 362], [2180, 400], [2150, 460], [2150, 505]],
]
const majors: Pt[][] = [
  [[1157, 562], [1230, 522], [1300, 472], [1360, 422], [1420, 332], [1460, 252], [1530, 162]],
  [[1480, 862], [1560, 762], [1640, 682], [1720, 602], [1770, 522], [1810, 422], [1840, 302], [1830, 202], [1810, 120]],
  [[1650, 120], [1720, 180], [1760, 262], [1800, 332], [1880, 402]],
  [[1290, 120], [1350, 152], [1420, 182], [1500, 202]],
  [[1157, 702], [1230, 702], [1290, 762]],
  [[1157, 402], [1260, 392], [1360, 382], [1440, 362]],
  [[1157, 1012], [1230, 1052], [1290, 1112], [1330, 1171]],
]
const streets: Pt[][] = [
  [[1680, 782], [1800, 852], [1920, 922], [2000, 970]],
  [[1640, 820], [1760, 900], [1880, 960]],
  [[1300, 300], [1420, 360], [1520, 420]],
  [[1240, 460], [1330, 480], [1440, 500], [1560, 560]],
  [[1250, 500], [1290, 560], [1310, 640]],
  [[1210, 520], [1240, 600]],
  [[1180, 260], [1300, 280], [1400, 330]],
  [[1600, 300], [1660, 400], [1700, 470], [1760, 540]],
  [[1560, 560], [1640, 600], [1740, 600], [1850, 620]],
  [[1340, 640], [1440, 640], [1520, 660], [1640, 700]],
  [[1380, 820], [1460, 760], [1520, 720]],
  [[1240, 880], [1340, 940], [1440, 980]],
  [[1980, 160], [2060, 200], [2140, 210]],
  [[1700, 300], [1780, 260], [1900, 230]],
]

type Label = { x: number; y: number; t: string; r?: number; s?: number; c?: string; w?: number; ls?: number; a?: 'start' | 'middle' | 'end' }
const districts: Label[] = [
  { x: 1990, y: 155, t: 'KALLANG' },
  { x: 1695, y: 232, t: 'LITTLE INDIA' },
  { x: 1675, y: 264, t: 'ROCHOR' },
  { x: 1540, y: 789, t: 'CHINATOWN' },
  { x: 1442, y: 865, t: 'TANJONG PAGAR' },
  { x: 2118, y: 571, t: 'MARINA EAST' },
  { x: 1188, y: 967, t: 'IRMEI' },
  { x: 1440, y: 214, t: 'NEWTON' },
]
const roadLabels: Label[] = [
  { x: 1350, y: 322, t: 'Orchard Rd', r: 22 },
  { x: 1300, y: 468, t: 'River Valley Rd', r: 8 },
  { x: 1283, y: 536, t: 'Kim Seng Rd', r: 68 },
  { x: 1240, y: 526, t: 'Zion Rd', r: 72 },
  { x: 1375, y: 622, t: 'Havelock Rd', r: 10 },
  { x: 1330, y: 742, t: 'Central Expw.', r: -28 },
  { x: 1525, y: 690, t: 'New Bridge Rd', r: -52 },
  { x: 1922, y: 386, t: 'Nicoll Hwy', r: -36 },
  { x: 1988, y: 512, t: 'ECP', r: -12 },
  { x: 1473, y: 990, t: 'Keppel Viaduct' },
  { x: 1770, y: 1012, t: 'MCE', r: 32 },
  { x: 2012, y: 946, t: 'MCE', r: -32 },
  { x: 1855, y: 872, t: 'Marina Blvd', r: 30 },
  { x: 1868, y: 932, t: 'Central Blvd', r: 30 },
  { x: 1702, y: 158, t: 'Race Course', r: -60 },
  { x: 1822, y: 170, t: 'Jln Besar', r: -66 },
  { x: 1208, y: 402, t: 'ange Rd', r: -12 },
  { x: 1206, y: 592, t: 'anges Ave', r: 4 },
  { x: 1340, y: 135, t: 'ad', r: -40 },
  { x: 2222, y: 600, t: 'M', r: 60 },
  { x: 2222, y: 180, t: 'Kr', r: 70 },
]
type Poi = { x: number; y: number; c: string; label?: string[]; lc?: string; lx?: number; anchor?: 'start' | 'end'; glyph?: string }
const BLUE = '#1a73e8'
const PURPLE = '#a142f4'
const pois: Poi[] = [
  { x: 1255, y: 262, c: BLUE, label: ['chard'], lc: '#1a73e8', lx: 1225, anchor: 'end', glyph: 'bag' },
  { x: 1500, y: 267, c: PURPLE, label: ['Sri Temasek'], lc: '#9334e6', lx: 1472, anchor: 'end', glyph: 'pin' },
  { x: 1853, y: 300, c: '#7b8794', label: ['Sultan Mosque'], lc: '#6b7280', lx: 1882, glyph: 'cols' },
  { x: 1622, y: 422, c: PURPLE, label: ['National Museum', 'of Singapore'], lc: '#9334e6', lx: 1652, glyph: 'museum' },
  { x: 1577, y: 556, c: BLUE, label: ['CQ @ Clarke Quay'], lc: '#1a73e8', lx: 1548, anchor: 'end', glyph: 'bag' },
  { x: 1659, y: 543, c: BLUE, label: ['Funan'], lc: '#1a73e8', lx: 1688, glyph: 'bag' },
  { x: 1946, y: 585, c: PURPLE, label: ['Singapore Flyer'], lc: '#9334e6', lx: 1916, anchor: 'end', glyph: 'cam' },
  { x: 1754, y: 642, c: PURPLE, label: ['Merlion'], lc: '#9334e6', lx: 1726, anchor: 'end', glyph: 'cam' },
  { x: 1858, y: 710, c: '#e8459b', label: ['Marina Bay', 'Sands Singapore'], lc: '#e0378f', lx: 1886, glyph: 'bed' },
  { x: 2127, y: 780, c: PURPLE, label: ['Marina', 'Green'], lc: '#9334e6', lx: 2157, glyph: 'cam' },
  { x: 2205, y: 262, c: '#1e8e3e', glyph: 'tree' },
  { x: 2197, y: 336, c: '#1e8e3e', label: ['S', 'I'], lc: '#1e8e3e', lx: 2226, glyph: 'tree' },
]
const greenLabels: Label[] = [
  { x: 1957, y: 788, t: 'Gardens', a: 'middle' },
  { x: 1957, y: 814, t: 'by the Bay', a: 'middle' },
  { x: 2095, y: 641, t: 'Bay East', a: 'middle' },
  { x: 2095, y: 667, t: 'Garden', a: 'middle' },
]
const MRT = { g: '#2e9b47', r: '#e2312a', b: '#0b5aa8', y: '#f5a623', br: '#9d5b25' }
type Badge = { x: number; y: number; t: string; c: string }
const badges: Badge[] = [
  { x: 2120, y: 122, t: 'EW10', c: MRT.g }, { x: 1940, y: 216, t: 'EW11', c: MRT.g }, { x: 1713, y: 297, t: 'DT13', c: MRT.b },
  { x: 1478, y: 318, t: '4', c: MRT.g }, { x: 1415, y: 372, t: 'NS23', c: MRT.r }, { x: 1766, y: 374, t: 'DT14', c: MRT.b },
  { x: 1812, y: 374, t: 'EW12', c: MRT.g }, { x: 2177, y: 441, t: 'TE23', c: MRT.br }, { x: 2205, y: 479, t: '14A', c: MRT.g },
  { x: 1876, y: 525, t: 'CC4', c: MRT.y }, { x: 1917, y: 525, t: 'DT15', c: MRT.b }, { x: 1926, y: 646, t: '15', c: MRT.g },
  { x: 1459, y: 654, t: '2', c: MRT.g }, { x: 1418, y: 685, t: '1B', c: MRT.g }, { x: 1663, y: 714, t: 'EW14', c: MRT.g },
  { x: 1712, y: 714, t: 'NS26', c: MRT.r }, { x: 1243, y: 805, t: '1A', c: MRT.g }, { x: 1717, y: 833, t: 'DT17', c: MRT.b },
  { x: 1669, y: 872, t: 'TE19', c: MRT.br }, { x: 2054, y: 828, t: 'TE22', c: MRT.br }, { x: 1563, y: 898, t: 'EW15', c: MRT.g },
  { x: 1213, y: 933, t: '2B', c: MRT.g }, { x: 1358, y: 978, t: 'CC31', c: MRT.y }, { x: 1598, y: 971, t: 'CC32', c: MRT.y },
  { x: 1663, y: 976, t: '1A', c: MRT.g }, { x: 1737, y: 978, t: '1', c: MRT.g }, { x: 1941, y: 1012, t: 'NS28', c: MRT.r },
  { x: 1220, y: 1041, t: 'CC30', c: MRT.y }, { x: 1160, y: 693, t: '7', c: MRT.g },
]

function PoiPin({ p }: { p: Poi }) {
  const anchor = p.anchor ?? 'start'
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={17} fill="#fff" />
      <circle cx={p.x} cy={p.y} r={14} fill={p.c} />
      <path d={`M${p.x - 6} ${p.y + 14} L${p.x} ${p.y + 22} L${p.x + 6} ${p.y + 14} Z`} fill="#fff" />
      <rect x={p.x - 6} y={p.y - 5} width={12} height={10} rx={2} fill="#fff" opacity={0.95} />
      {p.label?.map((line, i) => (
        <text
          key={line}
          x={p.lx}
          y={p.y + 8 + i * 26 - (p.label!.length - 1) * 8}
          textAnchor={anchor}
          fontSize={25}
          fill={p.lc}
          stroke="#fff"
          strokeWidth={4}
          paintOrder="stroke"
        >
          {line}
        </text>
      ))}
    </g>
  )
}

function MapIllustration() {
  return (
    <svg viewBox="1157 120 1076 1051" width={566} height={553} style={{ display: 'block', fontFamily: MAP_FONT }}>
      <defs>
        <pattern id="rp-streets" width={46} height={38} patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <path d="M0 0H46M0 0V38" stroke="#fff" strokeWidth={3} />
          <path d="M0 0H46M0 0V38" stroke="#e3e6ec" strokeWidth={0.8} />
        </pattern>
      </defs>
      <rect x={1157} y={120} width={1076} height={1051} fill="#f4f5f2" />
      <rect x={1157} y={120} width={1076} height={1051} fill="url(#rp-streets)" opacity={0.8} />
      {/* faint beige blocks */}
      <path d={d([[1560, 300], [1700, 330], [1760, 420], [1700, 470], [1580, 420]], true)} fill="#faf3e2" />
      <path d={d([[1560, 800], [1680, 760], [1700, 860], [1600, 900]], true)} fill="#faf3e2" />
      <path d={d(pink, true)} fill="#fbe6df" />
      {lightParks.map((p, i) => <path key={i} d={d(p, true)} fill={PARK_LIGHT} />)}
      {parks.map((p, i) => <path key={i} d={d(p, true)} fill={PARK} />)}
      {water.map((p, i) => <path key={i} d={d(p, true)} fill={WATER} />)}
      <path d={d([[2233, 205], [2150, 235], [2080, 262], [2040, 302]])} stroke={WATER} strokeWidth={22} fill="none" />
      <path d={d(river)} stroke={WATER} strokeWidth={10} fill="none" strokeLinejoin="round" />
      {streets.map((p, i) => <path key={i} d={d(p)} stroke="#fff" strokeWidth={6} fill="none" strokeLinejoin="round" />)}
      {streets.map((p, i) => <path key={'s' + i} d={d(p)} stroke="#dfe3ea" strokeWidth={1.5} fill="none" strokeLinejoin="round" />)}
      {majors.map((p, i) => <path key={i} d={d(p)} stroke="#b4c2d6" strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />)}
      {highways.map((p, i) => <path key={i} d={d(p)} stroke={ROAD} strokeWidth={13} fill="none" strokeLinejoin="round" strokeLinecap="round" />)}
      {roadLabels.map((l) => (
        <text key={l.t + l.x} x={l.x} y={l.y} fontSize={20} fill="#5f6368" textAnchor="middle" transform={l.r ? `rotate(${l.r} ${l.x} ${l.y})` : undefined} stroke="#fff" strokeWidth={4} paintOrder="stroke">
          {l.t}
        </text>
      ))}
      {districts.map((l) => (
        <text key={l.t} x={l.x} y={l.y + 7} fontSize={20} fontWeight={600} letterSpacing={2.5} fill="#4a4f55" textAnchor="middle" stroke="#fff" strokeWidth={4} paintOrder="stroke">
          {l.t}
        </text>
      ))}
      {greenLabels.map((l) => (
        <text key={l.t} x={l.x} y={l.y} fontSize={24} fill="#2d7a4a" textAnchor="middle" stroke="#fff" strokeWidth={3} paintOrder="stroke">
          {l.t}
        </text>
      ))}
      {badges.map((b) => {
        const w = Math.max(16, b.t.length * 11 + 4)
        return (
          <g key={b.t + b.x}>
            <rect x={b.x - w / 2} y={b.y - 10} width={w} height={20} rx={2} fill={b.c} stroke="#fff" strokeWidth={1.5} />
            <text x={b.x} y={b.y + 6} fontSize={15} fill="#fff" textAnchor="middle">{b.t}</text>
          </g>
        )
      })}
      {pois.map((p) => <PoiPin key={p.x} p={p} />)}
    </svg>
  )
}

const ctl: CSSProperties = { position: 'absolute', background: '#fff', borderRadius: 2, boxShadow: 'rgba(0,0,0,0.3) 0 1px 4px -1px' }

function GoogleMapLookalike() {
  return (
    <div style={{ position: 'absolute', left: 609, top: 63, width: 566, height: 553, overflow: 'hidden', borderRadius: 3 }}>
      <MapIllustration />
      {/* Map / Satellite */}
      <div style={{ ...ctl, left: 10.5, top: 9.5, height: 39, display: 'flex', fontFamily: MAP_FONT, fontSize: 18.5, lineHeight: '39px' }}>
        <div style={{ width: 67, textAlign: 'center', fontWeight: 500, color: '#000' }}>Map</div>
        <div style={{ width: 1, background: '#e6e6e6' }} />
        <div style={{ width: 99, textAlign: 'center', color: '#565656' }}>Satellite</div>
      </div>
      {/* fullscreen */}
      <div style={{ ...ctl, left: 516, top: 9, width: 39.5, height: 39.5 }}>
        <svg width={39.5} height={39.5} viewBox="0 0 18 18">
          <path d="M4.5 7.5v-3h3M10.5 4.5h3v3M13.5 10.5v3h-3M7.5 13.5h-3v-3" stroke="#666" strokeWidth={0.9} fill="none" />
        </svg>
      </div>
      {/* camera control */}
      <div style={{ ...ctl, left: 517, top: 306, width: 38, height: 38, borderRadius: 19 }}>
        <svg width={38} height={38} viewBox="0 0 36 36">
          <path d="M18 9l3 3h-6zM18 27l-3-3h6zM9 18l3-3v6zM27 18l-3 3v-6z" fill="#666" />
        </svg>
      </div>
      {/* Pegman */}
      <div style={{ ...ctl, left: 516, top: 377, width: 39.5, height: 39.5 }}>
        <svg width={39.5} height={39.5} viewBox="0 0 38 38">
          <circle cx={19} cy={9.5} r={3.6} fill="#fdbc12" />
          <path d="M13.5 15.5c0-1.5 1.2-2.5 2.6-2.5h5.8c1.4 0 2.6 1 2.6 2.5v8.5h-2v7.5h-2.8V25h-1.4v6.5h-2.8V24h-2z" fill="#fdbc12" />
          <path d="M16.2 25v6.5M21.8 25v6.5" stroke="#d99a00" strokeWidth={0.6} />
        </svg>
      </div>
      {/* zoom */}
      <div style={{ ...ctl, left: 516, top: 448.5, width: 39.5, height: 80.5 }}>
        <svg width={39.5} height={80.5} viewBox="0 0 37.5 76.5">
          <path d="M18.75 11v16M10.75 19h16" stroke="#666" strokeWidth={2.2} />
          <path d="M8 38.25h21.5" stroke="#e6e6e6" strokeWidth={1} />
          <path d="M10.75 57.5h16" stroke="#666" strokeWidth={2.2} />
        </svg>
      </div>
      {/* Google logo */}
      <div style={{ position: 'absolute', left: 1.5, bottom: 4.5, fontFamily: MAP_FONT, fontSize: 18, fontWeight: 500, color: '#5f6368', letterSpacing: -0.2, textShadow: '0 0 2px #fff, 0 0 2px #fff' }}>
        <span style={{ marginRight: 1 }}>ı</span>Google
      </div>
      {/* attribution bar */}
      <div style={{ position: 'absolute', right: 0, bottom: 0, height: 15, display: 'flex', alignItems: 'center', background: 'rgba(245,245,245,0.75)', fontFamily: MAP_FONT, fontSize: 9.7, color: '#222', whiteSpace: 'nowrap' }}>
        {['Keyboard shortcuts', 'Map Data'].map((t) => (
          <span key={t} style={{ padding: '0 6px', borderRight: '1px solid #fff' }}>{t}</span>
        ))}
        <span style={{ padding: '0 6px', borderRight: '1px solid #fff', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
          500 m
          <span style={{ display: 'inline-block', width: 55, height: 4.5, border: '2px solid #222', borderTop: 'none', marginTop: 1 }} />
        </span>
        {['Terms', 'Report a map error'].map((t, i) => (
          <span key={t} style={{ padding: '0 6px', borderRight: i === 0 ? '1px solid #fff' : undefined }}>{t}</span>
        ))}
      </div>
    </div>
  )
}

export function RoutePointCreate() {
  return (
    <div data-compare-root style={{ width: 1193, height: 640, position: 'relative', background: PAGE_BG, fontFamily: REF_FONT }}>
      <ConfigProvider
        theme={{
          token: { fontFamily: REF_FONT, fontSize: 14, controlHeight: 32, colorBorder: '#f0f1f3', colorTextPlaceholder: 'rgba(0,0,0,0.45)' },
          components: { Form: { verticalLabelPadding: '0 0 11px', itemMarginBottom: 16, labelFontSize: 14 } },
        }}
      >
        <div style={{ position: 'absolute', left: 16, top: 17, fontSize: 20, fontWeight: 600, lineHeight: '27px', color: 'rgba(0,0,0,0.85)' }}>Basic Information</div>
        <Form layout="vertical" style={{ position: 'absolute', left: 16.5, top: 62, width: 566 }}>
          <Form.Item label="Address" required>
            {/* Google Places autocomplete input: keeps the browser's inset border */}
            <Input placeholder="Enter a location" style={{ borderStyle: 'inset', borderColor: '#b1b1b1 #e4e4e4 #f4f4f4 #c8c8c8', borderRadius: 4, paddingLeft: 15.5 }} />
          </Form.Item>
          <Form.Item label="Landmark Type" required>
            <Select options={[]} />
          </Form.Item>
          <Form.Item label="Town" required>
            <Select options={[]} />
          </Form.Item>
          <Form.Item label="Point Description" required>
            <Input />
          </Form.Item>
          <Form.Item label="Point Image" style={{ marginBottom: 0 }}>
            <div style={{ marginTop: -1.5 }}>
            <Upload showUploadList={false}>
              <Button size="large" icon={<UploadOutlined />} style={{ width: 109, borderColor: '#f3f3f3', gap: 10 }}>Upload</Button>
            </Upload>
            </div>
            <div style={{ marginTop: 2.5, fontSize: 12, lineHeight: '16px', color: '#959da9' }}>
              Maximum image file size: 2MB
              <br />
              Accepted file types: image/png, image/jpg, image/jpeg
            </div>
          </Form.Item>
        </Form>
      </ConfigProvider>
      {/* splitter between form and map */}
      <div style={{ position: 'absolute', left: 593, top: 63, width: 4, height: 553.5, background: 'linear-gradient(90deg, #f4f5f7, #eff0f2 50%, #f4f5f7)' }} />
      <div style={{ position: 'absolute', left: 594.5, top: 329.5, width: 1.5, height: 19, background: '#d4d6da' }} />
      <GoogleMapLookalike />
    </div>
  )
}

// Route map (drawer, details, create/edit). Production uses Google Maps with numbered pins and the
// driving line between them; this app has no Google key, so it uses react-leaflet + OpenStreetMap
// tiles with the same Map / Satellite and fullscreen controls, and a drawn street background when
// tiles cannot load (offline / headless), so the page always looks the same.

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { LatLng } from './routesData'

const SG: LatLng = [1.3245, 103.785]
const TILES = {
  map: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
}

const pin = (n: number) => L.divIcon({
  className: 'rtx-pin',
  iconSize: [30, 44],
  iconAnchor: [15, 44],
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="44" viewBox="0 0 30 44"><path d="M15 0C6.7 0 0 6.6 0 14.8 0 25.4 13 32.5 13.8 43c.1.6.6 1 1.2 1s1.1-.4 1.2-1C17 32.5 30 25.4 30 14.8 30 6.6 23.3 0 15 0z" fill="#111"/><circle cx="15" cy="14.5" r="10" fill="#1677ff"/><text x="15" y="19.5" text-anchor="middle" font-family="Helvetica Neue, Arial" font-weight="700" font-size="13" fill="#fff">${n}</text></svg>`,
})

const ctl: CSSProperties = {
  position: 'absolute', zIndex: 500, background: '#fff', border: 'none', borderRadius: 2, boxShadow: 'rgba(0,0,0,0.3) 0 1px 4px -1px',
  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, color: '#666',
}

function Streets() {
  const roads = ['M-20 120 L620 60', 'M-20 300 L620 250', 'M-20 470 L620 520', 'M90 -20 L160 620', 'M300 -20 L260 620', 'M470 -20 L520 620']
  const streets = ['M-20 200 L620 170', 'M-20 560 L620 590', 'M200 -20 L210 620', 'M380 -20 L370 620', 'M40 -20 L60 620']
  return (
    <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
      <rect width="600" height="600" fill="#f1efe9" />
      <path d="M-10 420 C80 400 160 430 230 410 C300 390 330 340 400 330 L420 350 C350 370 310 420 240 440 C160 462 80 440 -10 460 Z" fill="#aadaff" />
      <rect x="110" y="70" width="70" height="60" rx="6" fill="#c8ecd0" />
      <rect x="330" y="480" width="90" height="70" rx="6" fill="#c8ecd0" />
      {streets.map((d) => <path key={d} d={d} stroke="#fff" strokeWidth={4} fill="none" />)}
      {roads.map((d) => <path key={d} d={d} stroke="#fff2c6" strokeWidth={7} fill="none" />)}
    </svg>
  )
}

function Fit({ points, size }: { points: LatLng[]; size: string }) {
  const map = useMap()
  const sig = points.map((p) => p.join(',')).join('|')
  const fit = () => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [50, 50] })
    else if (points.length === 1) map.setView(points[0], 15)
    else map.setView(SG, 12)
  }
  useEffect(fit, [sig])
  useEffect(() => {
    const t = [0, 300, 700].map((ms) => window.setTimeout(() => { map.invalidateSize(); fit() }, ms))
    return () => t.forEach(clearTimeout)
  }, [size])
  return null
}

export default function RoutesMap({ points, height = 400, style }: { points: LatLng[]; height?: number | string; style?: CSSProperties }) {
  const [satellite, setSatellite] = useState(false)
  const [full, setFull] = useState(false)
  const [failed, setFailed] = useState(false)
  const loaded = useRef(false)
  const errors = useRef(0)
  const box: CSSProperties = full ? { position: 'fixed', inset: 0, zIndex: 2000 } : { position: 'relative', height, width: '100%', ...style }
  const tab = (on: boolean): CSSProperties => ({ height: 40, padding: '0 17px', border: 'none', background: '#fff', cursor: 'pointer', fontSize: 18, color: on ? '#000' : '#565656', fontWeight: on ? 500 : 400 })
  return (
    <div className="rtx-map" style={{ ...box, overflow: 'hidden', background: '#f1efe9' }}>
      {failed && <Streets />}
      <MapContainer center={points[0] ?? SG} zoom={13} zoomControl={false} attributionControl={false} style={{ position: 'absolute', inset: 0, background: 'transparent' }}>
        {!failed && (
          <TileLayer
            key={satellite ? 's' : 'm'} url={satellite ? TILES.satellite : TILES.map}
            eventHandlers={{
              tileload: () => { loaded.current = true },
              tileerror: () => { errors.current += 1; if (!loaded.current && errors.current >= 3) setFailed(true) },
            }}
          />
        )}
        {points.length > 1 && <Polyline positions={points} pathOptions={{ color: '#1a73e8', weight: 5, opacity: 0.85 }} />}
        {points.map((p, i) => <Marker key={i} position={p} icon={pin(i + 1)} />)}
        <Fit points={points} size={`${full}-${height}`} />
      </MapContainer>
      <div style={{ ...ctl, top: 10, left: 10, overflow: 'hidden' }}>
        <button type="button" style={tab(!satellite)} onClick={() => setSatellite(false)}>Map</button>
        <button type="button" style={tab(satellite)} onClick={() => setSatellite(true)}>Satellite</button>
      </div>
      <button type="button" aria-label="Toggle fullscreen view" style={{ ...ctl, top: 10, right: 10, width: 40, height: 40 }} onClick={() => setFull(!full)}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#666" strokeWidth="2"><path d="M1 6V1h5M12 1h5v5M17 12v5h-5M6 17H1v-5" /></svg>
      </button>
      <div style={{ position: 'absolute', left: 8, bottom: 4, zIndex: 500, fontSize: 10, color: '#444', pointerEvents: 'none' }}>
        {failed ? 'Map preview (offline)' : '© OpenStreetMap contributors'}
      </div>
    </div>
  )
}

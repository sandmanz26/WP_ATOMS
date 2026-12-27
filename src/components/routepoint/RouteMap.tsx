// Map for the Route Point pages. Production uses Google Maps; this app has no Google
// key, so it uses react-leaflet with OpenStreetMap tiles and copies Google's controls
// (Map / Satellite, fullscreen, camera, Pegman, zoom). When tiles cannot load (offline,
// headless) or `offline` is set (stories), it shows a plain drawn street background
// with the same pin and controls, so it looks the same every time.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { LatLng } from './routePointData'

const SG_CENTRE: LatLng = [1.2865, 103.8505]
const TILES = {
  map: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
}

const PIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="27" height="43" viewBox="0 0 27 43"><path d="M13.5 0C6 0 0 6 0 13.4c0 9.6 11.7 18.3 12.4 28.6.1.6.5 1 1.1 1s1-.4 1.1-1C15.3 31.7 27 23 27 13.4 27 6 21 0 13.5 0z" fill="#ea4335" stroke="#b31412" stroke-width="1"/><circle cx="13.5" cy="13.5" r="4.6" fill="#b31412"/></svg>`
const pinIcon = L.divIcon({ html: PIN_SVG, className: 'rp-pin', iconSize: [27, 43], iconAnchor: [13.5, 43] })

const ctl: CSSProperties = {
  position: 'absolute', zIndex: 500, background: '#fff', border: 'none', borderRadius: 2, boxShadow: 'rgba(0,0,0,0.3) 0 1px 4px -1px',
  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, color: '#666',
}

/** The plain street background used when tiles do not load. Drawn in a 600 x 600 box, scaled to fill. */
function OfflineStreets({ satellite }: { satellite: boolean }) {
  const land = satellite ? '#4b5a45' : '#f5f1ea'
  const road = satellite ? '#8c8c7c' : '#ffffff'
  const casing = satellite ? '#5d6556' : '#e3dfd6'
  const major = satellite ? '#b5ab8c' : '#fff2c6'
  const majorCasing = satellite ? '#5d6556' : '#ecd9a2'
  const roads = ['M-20 120 L620 60', 'M-20 300 L620 250', 'M-20 470 L620 520', 'M90 -20 L160 620', 'M300 -20 L260 620', 'M470 -20 L520 620', 'M-20 380 L300 170 L620 140']
  const streets = ['M-20 200 L620 170', 'M-20 560 L620 590', 'M200 -20 L210 620', 'M380 -20 L370 620', 'M560 -20 L600 620', 'M40 -20 L60 620', 'M-20 30 L620 0']
  return (
    <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
      <rect width="600" height="600" fill={land} />
      <path d="M420 -10 C460 120 400 200 450 300 C500 400 640 420 640 420 L640 -10 Z" fill={satellite ? '#2c4a5a' : '#aadaff'} />
      <path d="M-10 420 C80 400 160 430 230 410 C300 390 330 340 400 330 L420 350 C350 370 310 420 240 440 C160 462 80 440 -10 460 Z" fill={satellite ? '#2c4a5a' : '#aadaff'} />
      <rect x="110" y="70" width="70" height="60" rx="6" fill={satellite ? '#3f5a35' : '#c8ecd0'} />
      <rect x="310" y="480" width="90" height="70" rx="6" fill={satellite ? '#3f5a35' : '#c8ecd0'} />
      {streets.map((d) => <path key={d} d={d} stroke={casing} strokeWidth={5} fill="none" />)}
      {streets.map((d) => <path key={d + 'i'} d={d} stroke={road} strokeWidth={3.5} fill="none" />)}
      {roads.map((d) => <path key={d} d={d} stroke={majorCasing} strokeWidth={8} fill="none" />)}
      {roads.map((d) => <path key={d + 'i'} d={d} stroke={major} strokeWidth={6} fill="none" />)}
    </svg>
  )
}

function Clicks({ onPick }: { onPick?: (pos: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick?.([e.latlng.lat, e.latlng.lng]) })
  return null
}

/** Keeps the view on the pin when it moves, and resizes with the container (drawer animation, fullscreen). */
function Follow({ pin, size }: { pin?: LatLng; size: string }) {
  const map = useMap()
  useEffect(() => { if (pin) map.setView(pin, Math.max(map.getZoom(), 17)) }, [pin?.[0], pin?.[1]])
  useEffect(() => {
    const t = [0, 250, 600].map((ms) => window.setTimeout(() => map.invalidateSize(), ms))
    return () => t.forEach(clearTimeout)
  }, [size])
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map])
  return null
}

function Controls({ satellite, setSatellite, full, setFull, pin }: { satellite: boolean; setSatellite: (v: boolean) => void; full: boolean; setFull: (v: boolean) => void; pin?: LatLng }) {
  const map = useMap()
  const stop = (e: React.MouseEvent) => e.stopPropagation()
  const tab = (on: boolean): CSSProperties => ({
    height: 40, padding: '0 17px', border: 'none', background: '#fff', cursor: 'pointer', fontSize: 18, fontFamily: 'Roboto, Arial, sans-serif',
    color: on ? '#000' : '#565656', fontWeight: on ? 500 : 400,
  })
  return (
    <div onClick={stop} onDoubleClick={stop} onMouseDown={stop}>
      <div style={{ ...ctl, top: 10, left: 10, padding: 0, overflow: 'hidden' }}>
        <button type="button" style={tab(!satellite)} onClick={() => setSatellite(false)}>Map</button>
        <button type="button" style={tab(satellite)} onClick={() => setSatellite(true)}>Satellite</button>
      </div>
      <button type="button" aria-label="Toggle fullscreen view" style={{ ...ctl, top: 10, right: 10, width: 40, height: 40 }} onClick={() => setFull(!full)}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#666" strokeWidth="2"><path d="M1 6V1h5M12 1h5v5M17 12v5h-5M6 17H1v-5" /></svg>
      </button>
      <button type="button" aria-label="Centre on point" style={{ ...ctl, right: 10, bottom: 222, width: 40, height: 40 }} onClick={() => map.setView(pin ?? SG_CENTRE, 17)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#666"><path d="M12 2l3 4h-6zM12 22l-3-4h6zM2 12l4-3v6zM22 12l-4 3V9z" /><circle cx="12" cy="12" r="2.2" /></svg>
      </button>
      <div aria-hidden style={{ ...ctl, right: 10, bottom: 128, width: 40, height: 40, cursor: 'default' }}>
        <svg width="16" height="30" viewBox="0 0 16 30"><circle cx="8" cy="5" r="4.5" fill="#fdbc00" /><path d="M2 12c0-2 2-3 6-3s6 1 6 3v8h-2.5v9h-7v-9H2z" fill="#fdbc00" /><path d="M8 18v11" stroke="#d99a00" /></svg>
      </div>
      <div style={{ ...ctl, right: 10, bottom: 24, width: 40, height: 81, flexDirection: 'column' }}>
        <button type="button" aria-label="Zoom in" onClick={() => map.zoomIn()} style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', fontSize: 26, color: '#666', lineHeight: 1 }}>+</button>
        <span style={{ width: 30, height: 1, background: '#e6e6e6' }} />
        <button type="button" aria-label="Zoom out" onClick={() => map.zoomOut()} style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', fontSize: 30, color: '#666', lineHeight: 1 }}>−</button>
      </div>
    </div>
  )
}

export default function RouteMap({ pin, onPick, height = 600, offline: forceOffline, draggable, style, overlay }: {
  pin?: LatLng
  /** Map clicks and pin drags place the point; leave unset for a read-only map. */
  onPick?: (pos: LatLng) => void
  height?: number | string
  /** Skip tiles and draw the offline background (stories). */
  offline?: boolean
  draggable?: boolean
  style?: CSSProperties
  overlay?: ReactNode
}) {
  const [satellite, setSatellite] = useState(false)
  const [full, setFull] = useState(false)
  const [failed, setFailed] = useState(false)
  const loaded = useRef(false)
  const errors = useRef(0)
  const offline = forceOffline || failed

  const box: CSSProperties = full
    ? { position: 'fixed', inset: 0, zIndex: 2000, height: '100vh', width: '100vw' }
    : { position: 'relative', height, width: '100%', ...style }
  return (
    <div className="rp-map" style={{ ...box, overflow: 'hidden', background: '#f5f1ea' }}>
      {offline && <OfflineStreets satellite={satellite} />}
      <MapContainer
        center={pin ?? SG_CENTRE} zoom={pin ? 17 : 15} zoomControl={false} attributionControl={false}
        style={{ position: 'absolute', inset: 0, height: '100%', width: '100%', background: 'transparent' }}
      >
        {!offline && (
          <TileLayer
            key={satellite ? 's' : 'm'} url={satellite ? TILES.satellite : TILES.map}
            eventHandlers={{
              tileload: () => { loaded.current = true },
              tileerror: () => { errors.current += 1; if (!loaded.current && errors.current >= 3) setFailed(true) },
            }}
          />
        )}
        {pin && (
          <Marker
            position={pin} icon={pinIcon} draggable={!!draggable && !!onPick}
            eventHandlers={{ dragend: (e) => { const ll = (e.target as L.Marker).getLatLng(); onPick?.([ll.lat, ll.lng]) } }}
          />
        )}
        <Clicks onPick={onPick} />
        <Follow pin={pin} size={`${full}-${height}`} />
        <Controls satellite={satellite} setSatellite={setSatellite} full={full} setFull={setFull} pin={pin} />
      </MapContainer>
      <div style={{ position: 'absolute', left: 8, bottom: 4, zIndex: 500, fontFamily: 'Roboto, Arial, sans-serif', fontSize: 10, color: satellite && offline ? '#fff' : '#444', pointerEvents: 'none' }}>
        {offline ? 'Map preview (offline)' : '© OpenStreetMap contributors'}
      </div>
      {overlay}
    </div>
  )
}

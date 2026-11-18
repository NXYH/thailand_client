"use client"

import L from "leaflet"
import { useEffect } from "react"
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet"

export type MapPoint = { n: number; lat: number; lng: number; name: string }
export type Props = { points: MapPoint[]; active: number | null; onPick: (n: number) => void }

const pin = (n: number, on: boolean) =>
  L.divIcon({
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `<div style="width:30px;height:30px;border-radius:9999px;background:#106482;color:#fff;display:flex;align-items:center;justify-content:center;font:600 13px Poppins,sans-serif;border:2px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);transform:scale(${on ? 1.3 : 1});${on ? "outline:3px solid rgba(16,100,130,.35);" : ""}">${n}</div>`,
  })

function Fit({ pts }: { pts: [number, number][] }) {
  const map = useMap()
  const key = JSON.stringify(pts) // refit only when the point set changes, not on every render
  useEffect(() => {
    const p = JSON.parse(key) as [number, number][]
    if (p.length) map.fitBounds(L.latLngBounds(p), { padding: [40, 40], maxZoom: 14 })
  }, [map, key])
  return null
}

export default function RawMap({ points, active, onPick }: Props) {
  const pts = points.filter((p) => !(p.lat === 0 && p.lng === 0))
  const line = pts.map((p) => [p.lat, p.lng] as [number, number])
  return (
    <MapContainer center={line[0] ?? [13.75, 100.5]} zoom={9} scrollWheelZoom={false} className="size-full">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors" />
      <Polyline positions={line} pathOptions={{ color: "#106482", weight: 3, dashArray: "6 6" }} />
      {pts.map((p, i) => (
        <Marker key={i} position={[p.lat, p.lng]} icon={pin(p.n, p.n === active)} title={p.name} eventHandlers={{ click: () => onPick(p.n) }} />
      ))}
      <Fit pts={line} />
    </MapContainer>
  )
}

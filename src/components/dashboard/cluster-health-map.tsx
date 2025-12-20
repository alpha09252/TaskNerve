'use client'

import { MapContainer, TileLayer, Circle, Popup, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import 'leaflet/dist/leaflet.css'

// Fix for default markers in react-leaflet
import L from 'leaflet'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

interface Branch {
    id: string
    name: string
    lat: number
    lng: number
    workerCount: number
    tenant_id: string
}

interface ClusterHealthMapProps {
    branches: Branch[]
}

// Component to fit map bounds to show all branches
function FitBounds({ branches }: { branches: Branch[] }) {
    const map = useMap()

    useEffect(() => {
        if (branches.length > 0) {
            const bounds = L.latLngBounds(branches.map(b => [b.lat, b.lng]))
            map.fitBounds(bounds, { padding: [20, 20] })
        }
    }, [branches, map])

    return null
}

export function ClusterHealthMap({ branches }: ClusterHealthMapProps) {
    // Calculate circle properties based on worker count
    const getCircleProps = (workerCount: number) => {
        // Dynamic radius: base 20, +2 per worker, max 80
        const radius = Math.min(20 + workerCount * 2, 80)

        // Color based on capacity
        let color: string
        let healthLabel: string
        if (workerCount <= 30) {
            color = '#3b82f6' // blue - low
            healthLabel = 'Low Capacity'
        } else if (workerCount <= 50) {
            color = '#10b981' // green - medium
            healthLabel = 'Medium Capacity'
        } else {
            color = '#ef4444' // red - high
            healthLabel = 'High Capacity'
        }

        return { radius, color, healthLabel }
    }

    return (
        <MapContainer
            center={[20.5937, 78.9629]} // Center of India
            zoom={5}
            style={{ height: '100%', width: '100%' }}
            className="rounded-b-lg"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <FitBounds branches={branches} />

            {branches.map((branch) => {
                const { radius, color, healthLabel } = getCircleProps(branch.workerCount)

                return (
                    <Circle
                        key={branch.id}
                        center={[branch.lat, branch.lng]}
                        radius={radius * 1000} // Convert to meters for Leaflet
                        pathOptions={{
                            color: color,
                            fillColor: color,
                            fillOpacity: 0.4,
                            weight: 2,
                        }}
                    >
                        <Popup>
                            <div className="p-2 min-w-[200px]">
                                <h3 className="font-semibold text-lg mb-2">{branch.name}</h3>
                                <div className="space-y-1 text-sm">
                                    <p><strong>Cluster Health:</strong> <span style={{ color }}>{healthLabel}</span></p>
                                    <p><strong>Location:</strong> {branch.lat.toFixed(4)}, {branch.lng.toFixed(4)}</p>
                                </div>
                            </div>
                        </Popup>
                    </Circle>
                )
            })}
        </MapContainer>
    )
}
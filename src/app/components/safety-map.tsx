import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Circle, Popup, useMap } from 'react-leaflet';
import { SafetyZone } from './safety-zone-types';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface SafetyMapProps {
  zones: SafetyZone[];
  userLocation?: { lat: number; lng: number } | null;
  onZoneClick?: (zone: SafetyZone) => void;
  height?: string;
}

// Component to update map center when user location changes
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);

  return null;
}

// Component to add heatmap layer
function HeatmapLayer({ zones }: { zones: SafetyZone[] }) {
  const map = useMap();

  useEffect(() => {
    // Create heat points from zones
    const heatPoints: [number, number, number][] = zones.flatMap((zone) => {
      // Intensity based on risk level and number of reports
      const baseIntensity = 
        zone.riskLevel === 'red' ? 1.0 :
        zone.riskLevel === 'yellow' ? 0.6 :
        0.2;
      
      const reportIntensity = Math.min(zone.reports.length * 0.1, 0.5);
      const intensity = baseIntensity + reportIntensity;

      // Create multiple points around the zone for better heatmap effect
      const points: [number, number, number][] = [];
      const numPoints = 5;
      
      for (let i = 0; i < numPoints; i++) {
        const angle = (2 * Math.PI * i) / numPoints;
        const radiusOffset = zone.radius / 111320; // Convert meters to degrees (approximate)
        const lat = zone.center.lat + radiusOffset * Math.cos(angle);
        const lng = zone.center.lng + radiusOffset * Math.sin(angle);
        points.push([lat, lng, intensity]);
      }
      
      // Add center point with higher intensity
      points.push([zone.center.lat, zone.center.lng, intensity * 1.5]);
      
      return points;
    });

    // Add heatmap using canvas
    if (heatPoints.length > 0 && typeof (L as any).heatLayer === 'function') {
      const heat = (L as any).heatLayer(heatPoints, {
        radius: 50,
        blur: 40,
        maxZoom: 17,
        gradient: {
          0.0: 'green',
          0.5: 'yellow',
          1.0: 'red',
        },
      }).addTo(map);

      return () => {
        map.removeLayer(heat);
      };
    }
  }, [zones, map]);

  return null;
}

export function SafetyMap({ zones, userLocation, onZoneClick, height = '500px' }: SafetyMapProps) {
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.0060]);

  useEffect(() => {
    if (userLocation) {
      setMapCenter([userLocation.lat, userLocation.lng]);
    } else if (zones.length > 0) {
      setMapCenter([zones[0].center.lat, zones[0].center.lng]);
    }
  }, [userLocation, zones]);

  const getZoneColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'red':
        return '#ef4444';
      case 'yellow':
        return '#eab308';
      case 'green':
        return '#22c55e';
      default:
        return '#6b7280';
    }
  };

  const getZoneFillOpacity = (riskLevel: string) => {
    switch (riskLevel) {
      case 'red':
        return 0.3;
      case 'yellow':
        return 0.2;
      case 'green':
        return 0.1;
      default:
        return 0.1;
    }
  };

  return (
    <div style={{ height, width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
      <MapContainer
        center={mapCenter}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapUpdater center={mapCenter} />
        
        {/* Draw zones as circles */}
        {zones.map((zone) => (
          <Circle
            key={zone.id}
            center={[zone.center.lat, zone.center.lng]}
            radius={zone.radius}
            pathOptions={{
              color: getZoneColor(zone.riskLevel),
              fillColor: getZoneColor(zone.riskLevel),
              fillOpacity: getZoneFillOpacity(zone.riskLevel),
              weight: 2,
            }}
            eventHandlers={{
              click: () => onZoneClick?.(zone),
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-sm mb-1">{zone.name}</h3>
                <div className="space-y-1 text-xs">
                  <p>
                    Risk Level:{' '}
                    <span
                      className="font-semibold"
                      style={{ color: getZoneColor(zone.riskLevel) }}
                    >
                      {zone.riskLevel.toUpperCase()}
                    </span>
                  </p>
                  <p>Reports: {zone.reports.length}</p>
                  <p>Radius: {zone.radius}m</p>
                  {zone.manualOverride && (
                    <p className="text-orange-600 font-semibold">
                      Manual Override Active
                    </p>
                  )}
                </div>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* User location marker */}
        {userLocation && (
          <Circle
            center={[userLocation.lat, userLocation.lng]}
            radius={50}
            pathOptions={{
              color: '#3b82f6',
              fillColor: '#3b82f6',
              fillOpacity: 0.6,
              weight: 2,
            }}
          >
            <Popup>
              <div className="p-2 text-xs">
                <p className="font-semibold">Your Location</p>
              </div>
            </Popup>
          </Circle>
        )}
      </MapContainer>
    </div>
  );
}

// Safety Zones Heatmap Component

import { useState, useEffect } from 'react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { MapPin, AlertTriangle, Shield, Navigation } from 'lucide-react';
import type { SafetyZone, ZoneAlert, UserLocation } from './safety-zone-types';
import { geofencingService } from './geofencing-service';
import { toast } from 'sonner';

interface SafetyHeatmapProps {
  zones: SafetyZone[];
  onReportIncident?: () => void;
}

export function SafetyHeatmap({ zones, onReportIncident }: SafetyHeatmapProps) {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [tracking, setTracking] = useState(false);
  const [currentZoneAlert, setCurrentZoneAlert] = useState<ZoneAlert | null>(null);
  
  // Get zone color based on risk level
  const getZoneColor = (riskLevel: string): string => {
    switch (riskLevel) {
      case 'red':
        return '#ef4444';
      case 'yellow':
        return '#eab308';
      case 'green':
        return '#22c55e';
      default:
        return '#94a3b8';
    }
  };

  // Get zone emoji
  const getZoneEmoji = (riskLevel: string): string => {
    switch (riskLevel) {
      case 'red':
        return '🔴';
      case 'yellow':
        return '🟡';
      case 'green':
        return '🟢';
      default:
        return '⚪';
    }
  };

  // Start location tracking
  const startTracking = () => {
    if ('geolocation' in navigator) {
      setTracking(true);
      
      // Get initial position
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation: UserLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: new Date().toISOString(),
          };
          setUserLocation(newLocation);
          
          // Check for zone alerts
          geofencingService.updateLocation(newLocation, zones);
          
          toast.success('Location Tracking Active', {
            description: 'You will be alerted when entering risk zones',
          });
        },
        (error) => {
          console.error('Location error:', error);
          toast.error('Location Access Denied', {
            description: 'Please enable location permissions to use this feature',
          });
          setTracking(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );

      // Watch position changes
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation: UserLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: new Date().toISOString(),
          };
          setUserLocation(newLocation);
          
          // Check for zone alerts
          geofencingService.updateLocation(newLocation, zones);
        },
        (error) => {
          console.error('Location tracking error:', error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 30000,
          timeout: 27000,
        }
      );

      // Store watch ID for cleanup
      (window as any).geolocationWatchId = watchId;
    } else {
      toast.error('Location Not Supported', {
        description: 'Your device does not support geolocation',
      });
    }
  };

  // Stop location tracking
  const stopTracking = () => {
    setTracking(false);
    if ((window as any).geolocationWatchId) {
      navigator.geolocation.clearWatch((window as any).geolocationWatchId);
      (window as any).geolocationWatchId = null;
    }
    toast.info('Location Tracking Stopped');
  };

  // Setup zone alert listener
  useEffect(() => {
    const unsubscribe = geofencingService.onZoneAlert((alert) => {
      setCurrentZoneAlert(alert);
      
      // Show toast notification
      const toastConfig = {
        duration: 5000,
      };

      if (alert.riskLevel === 'red') {
        toast.error(`🔴 ${alert.zoneName}`, {
          description: alert.message,
          ...toastConfig,
        });
      } else if (alert.riskLevel === 'yellow') {
        toast.warning(`🟡 ${alert.zoneName}`, {
          description: alert.message,
          ...toastConfig,
        });
      } else {
        toast.success(`🟢 ${alert.zoneName}`, {
          description: alert.message,
          duration: 3000,
        });
      }

      // Trigger vibration/sound
      geofencingService.triggerAlertNotification(alert.riskLevel);
    });

    return () => {
      unsubscribe();
      if ((window as any).geolocationWatchId) {
        navigator.geolocation.clearWatch((window as any).geolocationWatchId);
      }
    };
  }, [zones]);

  // Count zones by risk level
  const zoneCounts = zones.reduce(
    (acc, zone) => {
      acc[zone.riskLevel]++;
      return acc;
    },
    { red: 0, yellow: 0, green: 0 } as Record<string, number>
  );

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Zones</p>
              <p className="text-2xl font-bold">{zones.length}</p>
            </div>
            <MapPin className="h-8 w-8 text-gray-500" />
          </div>
        </Card>

        <Card className="p-4 border-red-200 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700">High Risk</p>
              <p className="text-2xl font-bold text-red-600">{zoneCounts.red}</p>
            </div>
            <div className="text-3xl">🔴</div>
          </div>
        </Card>

        <Card className="p-4 border-yellow-200 bg-yellow-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700">Moderate Risk</p>
              <p className="text-2xl font-bold text-yellow-600">{zoneCounts.yellow}</p>
            </div>
            <div className="text-3xl">🟡</div>
          </div>
        </Card>

        <Card className="p-4 border-green-200 bg-green-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700">Safe Zones</p>
              <p className="text-2xl font-bold text-green-600">{zoneCounts.green}</p>
            </div>
            <div className="text-3xl">🟢</div>
          </div>
        </Card>
      </div>

      {/* Current Zone Alert */}
      {currentZoneAlert && (
        <Card className={`p-4 border-2 ${
          currentZoneAlert.riskLevel === 'red' ? 'border-red-500 bg-red-50' :
          currentZoneAlert.riskLevel === 'yellow' ? 'border-yellow-500 bg-yellow-50' :
          'border-green-500 bg-green-50'
        }`}>
          <div className="flex items-start gap-3">
            {currentZoneAlert.riskLevel === 'red' && <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />}
            {currentZoneAlert.riskLevel === 'yellow' && <AlertTriangle className="h-6 w-6 text-yellow-600 flex-shrink-0" />}
            {currentZoneAlert.riskLevel === 'green' && <Shield className="h-6 w-6 text-green-600 flex-shrink-0" />}
            <div className="flex-1">
              <h3 className="font-semibold mb-1">
                {getZoneEmoji(currentZoneAlert.riskLevel)} {currentZoneAlert.zoneName}
              </h3>
              <p className="text-sm">{currentZoneAlert.message}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          {!tracking ? (
            <Button onClick={startTracking} className="flex items-center gap-2">
              <Navigation className="h-4 w-4" />
              Start Location Tracking
            </Button>
          ) : (
            <Button onClick={stopTracking} variant="destructive" className="flex items-center gap-2">
              <Navigation className="h-4 w-4" />
              Stop Tracking
            </Button>
          )}
          
          {onReportIncident && (
            <Button onClick={onReportIncident} variant="outline" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Report Incident
            </Button>
          )}

          {userLocation && (
            <div className="ml-auto text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 inline mr-1" />
              {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
            </div>
          )}
        </div>
      </Card>

      {/* Zone List */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Safety Zones in Your Area</h3>
        <div className="space-y-3">
          {zones.map((zone) => (
            <div 
              key={zone.id}
              className={`p-4 rounded-lg border-2 ${
                zone.riskLevel === 'red' ? 'border-red-200 bg-red-50' :
                zone.riskLevel === 'yellow' ? 'border-yellow-200 bg-yellow-50' :
                'border-green-200 bg-green-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">
                    {getZoneEmoji(zone.riskLevel)} {zone.name}
                  </h4>
                  <div className="text-sm space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Risk Level:</span>
                      <Badge
                        className={
                          zone.riskLevel === 'red' ? 'bg-red-500' :
                          zone.riskLevel === 'yellow' ? 'bg-yellow-500' :
                          'bg-green-500'
                        }
                      >
                        {zone.riskLevel.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Risk Score:</span>
                      <span className="font-semibold">{zone.riskScore}/100</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Reports:</span>
                      <span className="font-semibold">{zone.reports.length}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Location: {zone.center.lat.toFixed(4)}, {zone.center.lng.toFixed(4)} • Radius: {zone.radius}m
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Last updated: {new Date(zone.lastUpdated).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Recent Reports */}
              {zone.reports.length > 0 && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs font-semibold mb-2">Recent Incidents:</p>
                  <div className="space-y-2">
                    {zone.reports.slice(0, 3).map((report) => (
                      <div key={report.id} className="text-xs bg-white/50 p-2 rounded">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">
                            {report.severity.toUpperCase()}
                          </Badge>
                          <span className="text-muted-foreground">
                            {report.category}
                          </span>
                          {report.verified && (
                            <span className="text-green-600">✓ Verified</span>
                          )}
                        </div>
                        <p>{report.description}</p>
                        <p className="text-muted-foreground mt-1">
                          {new Date(report.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Legend */}
      <Card className="p-4">
        <h3 className="font-semibold mb-3">Zone Risk Levels</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-red-500" />
            <div>
              <p className="font-medium text-sm">🔴 Red Zone</p>
              <p className="text-xs text-muted-foreground">Multiple serious incidents</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-yellow-500" />
            <div>
              <p className="font-medium text-sm">🟡 Yellow Zone</p>
              <p className="text-xs text-muted-foreground">Moderate safety concerns</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-green-500" />
            <div>
              <p className="font-medium text-sm">🟢 Green Zone</p>
              <p className="text-xs text-muted-foreground">Safe area, no recent incidents</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Info Card */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-blue-900 mb-1">How Safety Zones Work</p>
            <ul className="space-y-1 text-blue-800">
              <li>• Risk levels are calculated based on reported incidents, severity, and recency</li>
              <li>• Enable location tracking to receive automatic alerts when entering risk zones</li>
              <li>• Older incidents have less impact on the risk score (time decay)</li>
              <li>• Verified reports carry more weight in risk calculations</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
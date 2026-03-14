import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { SafetyMap } from './safety-map';
import { SafetyZone } from './safety-zone-types';
import { geofencingService } from './geofencing-service';
import { generateMockSafetyZones, updateZoneRiskLevel } from './safety-zone-utils';
import { toast } from 'sonner';
import { MapPin, Shield, AlertTriangle, CheckCircle, Bell, BellOff, RefreshCw } from 'lucide-react';

export function SafetyZones() {
  const [zones, setZones] = useState<SafetyZone[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [currentZone, setCurrentZone] = useState<SafetyZone | null>(null);

  // Load zones from localStorage or generate mock data
  useEffect(() => {
    const savedZones = localStorage.getItem('safetyZones');
    if (savedZones) {
      setZones(JSON.parse(savedZones));
    } else {
      const mockZones = generateMockSafetyZones();
      setZones(mockZones);
      localStorage.setItem('safetyZones', JSON.stringify(mockZones));
    }
  }, []);

  // Get user location
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        },
        {
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    }
  }, []);

  // Handle zone change notifications
  const handleZoneChange = (zone: SafetyZone, entered: boolean) => {
    if (entered) {
      setCurrentZone(zone);
      
      // Trigger notification based on zone risk
      if (zone.riskLevel === 'red') {
        toast.error('🔴 High Risk Zone Alert', {
          description: `Caution: You've entered ${zone.name}. This area has reported ${zone.reports.length} serious safety incidents recently. Stay alert!`,
          duration: 10000,
        });

        // Play alert sound
        playAlertSound();
        
        // Vibrate if supported
        if ('vibrate' in navigator) {
          navigator.vibrate([200, 100, 200, 100, 200]);
        }
      } else if (zone.riskLevel === 'yellow') {
        toast.warning('🟡 Moderate Risk Zone', {
          description: `You've entered ${zone.name}. This area has some reported incidents. Please stay aware of your surroundings.`,
          duration: 8000,
        });

        if ('vibrate' in navigator) {
          navigator.vibrate([200, 100, 200]);
        }
      } else if (zone.riskLevel === 'green') {
        toast.success('🟢 Safe Zone', {
          description: `You've entered ${zone.name}. This area is currently marked safe with no recent incidents.`,
          duration: 5000,
        });
      }
    } else {
      if (currentZone?.id === zone.id) {
        setCurrentZone(null);
        toast.info('Zone Exit', {
          description: `You've left ${zone.name}`,
          duration: 3000,
        });
      }
    }
  };

  // Play alert sound
  const playAlertSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  // Toggle geofencing tracking
  const toggleTracking = () => {
    if (isTracking) {
      geofencingService.stopTracking();
      setIsTracking(false);
      setCurrentZone(null);
      toast.info('Zone Monitoring Stopped', {
        description: 'You will no longer receive zone alerts',
      });
    } else {
      geofencingService.startTracking(zones, handleZoneChange);
      setIsTracking(true);
      toast.success('Zone Monitoring Active', {
        description: 'You will be notified when entering risk zones',
      });
    }
  };

  // Update zones (recalculate risk levels)
  const handleRefreshZones = () => {
    const updatedZones = zones.map((zone) => updateZoneRiskLevel(zone));
    setZones(updatedZones);
    localStorage.setItem('safetyZones', JSON.stringify(updatedZones));
    
    if (isTracking) {
      geofencingService.updateZones(updatedZones);
    }

    toast.success('Zones Updated', {
      description: 'Risk levels have been recalculated',
    });
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'red':
        return <AlertTriangle className="h-4 w-4" />;
      case 'yellow':
        return <Shield className="h-4 w-4" />;
      case 'green':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <MapPin className="h-4 w-4" />;
    }
  };

  const getRiskBadgeVariant = (level: string): "destructive" | "default" | "secondary" => {
    switch (level) {
      case 'red':
        return 'destructive';
      case 'yellow':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Safety Zones</h2>
          <p className="text-muted-foreground">
            Real-time safety heatmap and zone monitoring
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshZones}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Zones
          </Button>
        </div>
      </div>

      {/* Tracking Toggle */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isTracking ? (
                <Bell className="h-5 w-5 text-green-600" />
              ) : (
                <BellOff className="h-5 w-5 text-gray-400" />
              )}
              <div>
                <Label htmlFor="tracking" className="text-base font-semibold">
                  Zone Monitoring
                </Label>
                <p className="text-sm text-muted-foreground">
                  Receive alerts when entering risk zones
                </p>
              </div>
            </div>
            <Switch
              id="tracking"
              checked={isTracking}
              onCheckedChange={toggleTracking}
            />
          </div>
        </CardContent>
      </Card>

      {/* Current Zone Alert */}
      {currentZone && isTracking && (
        <Card className={`border-2 ${
          currentZone.riskLevel === 'red' ? 'border-red-500 bg-red-50 dark:bg-red-950' :
          currentZone.riskLevel === 'yellow' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950' :
          'border-green-500 bg-green-50 dark:bg-green-950'
        }`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getRiskIcon(currentZone.riskLevel)}
              Current Zone: {currentZone.name}
            </CardTitle>
            <CardDescription>
              <Badge variant={getRiskBadgeVariant(currentZone.riskLevel)}>
                {currentZone.riskLevel.toUpperCase()} RISK
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p>
                <strong>Reports:</strong> {currentZone.reports.length} incident(s)
              </p>
              <p>
                <strong>Radius:</strong> {currentZone.radius}m
              </p>
              {currentZone.manualOverride && (
                <p className="text-orange-600 font-semibold">
                  ⚠️ Manual override active
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Map */}
      <Card>
        <CardHeader>
          <CardTitle>Safety Heatmap</CardTitle>
          <CardDescription>
            Live view of safety zones in your area
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SafetyMap
            zones={zones}
            userLocation={userLocation}
            height="500px"
          />
        </CardContent>
      </Card>

      {/* Zone List */}
      <Card>
        <CardHeader>
          <CardTitle>All Safety Zones</CardTitle>
          <CardDescription>
            {zones.length} zone(s) monitored
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getRiskIcon(zone.riskLevel)}
                  <div>
                    <h4 className="font-semibold">{zone.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {zone.reports.length} report(s) • {zone.radius}m radius
                    </p>
                  </div>
                </div>
                <Badge variant={getRiskBadgeVariant(zone.riskLevel)}>
                  {zone.riskLevel.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle>Zone Risk Levels</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <div>
                <p className="font-semibold">🔴 Red Zone - High Risk</p>
                <p className="text-sm text-muted-foreground">
                  Multiple serious reports. Stay alert and consider alternative routes.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
              <div>
                <p className="font-semibold">🟡 Yellow Zone - Moderate Risk</p>
                <p className="text-sm text-muted-foreground">
                  Some incidents reported. Be aware of your surroundings.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <div>
                <p className="font-semibold">🟢 Green Zone - Safe</p>
                <p className="text-sm text-muted-foreground">
                  No recent incidents. Area marked safe.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

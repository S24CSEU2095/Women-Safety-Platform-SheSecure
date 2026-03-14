import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { SafetyZone, SafetyReport } from './safety-zone-types';
import { updateZoneRiskLevel, calculateDistance } from './safety-zone-utils';
import { toast } from 'sonner';
import { AlertTriangle, MapPin } from 'lucide-react';

interface ReportIncidentProps {
  zones: SafetyZone[];
  onReportSubmitted: (updatedZones: SafetyZone[]) => void;
}

export function ReportIncident({ zones, onReportSubmitted }: ReportIncidentProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsGettingLocation(false);
        toast.success('Location obtained', {
          description: 'Your current location has been recorded',
        });
      },
      (error) => {
        console.error('Error getting location:', error);
        setIsGettingLocation(false);
        toast.error('Location Error', {
          description: 'Could not get your current location. Please try again.',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleSubmit = () => {
    if (!description.trim()) {
      toast.error('Error', {
        description: 'Please provide a description of the incident',
      });
      return;
    }

    if (!location) {
      toast.error('Error', {
        description: 'Please get your current location first',
      });
      return;
    }

    // Create new report
    const newReport: SafetyReport = {
      id: Date.now().toString(),
      location,
      timestamp: new Date().toISOString(),
      severity,
      description: description.trim(),
      reportedBy: 'CurrentUser',
      verified: false,
    };

    // Find the nearest zone or create a new one
    let updatedZones = [...zones];
    let addedToExistingZone = false;

    // Try to add to existing zone within 1km
    for (let i = 0; i < updatedZones.length; i++) {
      const zone = updatedZones[i];
      const distance = calculateDistance(
        location.lat,
        location.lng,
        zone.center.lat,
        zone.center.lng
      );

      if (distance <= 1000) {
        // Within 1km - add to this zone
        const updatedReports = [...zone.reports, newReport];
        updatedZones[i] = updateZoneRiskLevel({
          ...zone,
          reports: updatedReports,
        });
        addedToExistingZone = true;
        break;
      }
    }

    // If not added to existing zone, create a new zone
    if (!addedToExistingZone) {
      const newZone: SafetyZone = {
        id: Date.now().toString(),
        name: `Reported Area ${updatedZones.length + 1}`,
        center: location,
        radius: 500, // 500m radius for new zones
        riskLevel: 'yellow',
        reports: [newReport],
        lastUpdated: new Date().toISOString(),
        manualOverride: false,
      };
      updatedZones.push(updateZoneRiskLevel(newZone));
    }

    // Save and notify
    onReportSubmitted(updatedZones);

    // Reset form
    setDescription('');
    setSeverity('medium');
    setLocation(null);
    setIsOpen(false);

    toast.success('Incident Reported', {
      description: addedToExistingZone
        ? 'Your report has been added to an existing safety zone'
        : 'A new safety zone has been created based on your report',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="w-full">
          <AlertTriangle className="h-4 w-4 mr-2" />
          Report Incident
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Report Safety Incident</DialogTitle>
          <DialogDescription>
            Help keep your community safe by reporting incidents in your area
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Location */}
          <div className="space-y-2">
            <Label>Location</Label>
            {location ? (
              <div className="flex items-center justify-between p-3 border rounded-md bg-green-50 dark:bg-green-950">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">Location obtained</p>
                    <p className="text-xs text-muted-foreground">
                      {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                >
                  Update
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full"
                onClick={getCurrentLocation}
                disabled={isGettingLocation}
              >
                <MapPin className="h-4 w-4 mr-2" />
                {isGettingLocation ? 'Getting Location...' : 'Get Current Location'}
              </Button>
            )}
          </div>

          {/* Severity */}
          <div className="space-y-2">
            <Label htmlFor="severity">Severity</Label>
            <Select
              value={severity}
              onValueChange={(value) =>
                setSeverity(value as 'low' | 'medium' | 'high' | 'critical')
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low - Minor concern</SelectItem>
                <SelectItem value="medium">Medium - Notable issue</SelectItem>
                <SelectItem value="high">High - Serious concern</SelectItem>
                <SelectItem value="critical">Critical - Immediate danger</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe what happened or what you observed..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setIsOpen(false);
              setDescription('');
              setSeverity('medium');
              setLocation(null);
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Submit Report</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

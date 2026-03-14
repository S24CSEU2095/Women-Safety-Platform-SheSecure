import { useState, useEffect } from 'react';
import { CheckCircle, MapPin, Clock, AlertCircle, Phone, Navigation } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';

interface GuardianResponseProps {
  alertId: string;
}

export function GuardianResponse({ alertId }: GuardianResponseProps) {
  const [hasResponded, setHasResponded] = useState(false);
  const [alert, setAlert] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load alert data from localStorage
    const alerts = JSON.parse(localStorage.getItem('activeAlerts') || '[]');
    const foundAlert = alerts.find((a: any) => a.id === alertId);
    setAlert(foundAlert);
    setLoading(false);

    // Check if already responded
    const responded = localStorage.getItem(`responded_${alertId}`);
    if (responded) {
      setHasResponded(true);
    }
  }, [alertId]);

  const handleRespond = () => {
    if (!alert) return;

    // Mark as responded
    localStorage.setItem(`responded_${alertId}`, 'true');
    setHasResponded(true);

    // Update alert responses (in production, this would be via API)
    const alerts = JSON.parse(localStorage.getItem('activeAlerts') || '[]');
    const updatedAlerts = alerts.map((a: any) =>
      a.id === alertId
        ? {
            ...a,
            responses: [
              ...a.responses,
              {
                guardianId: 'current-guardian',
                respondedAt: new Date().toISOString(),
              },
            ],
          }
        : a
    );
    localStorage.setItem('activeAlerts', JSON.stringify(updatedAlerts));
  };

  const openInMaps = () => {
    if (!alert?.location) return;
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${alert.location.lat},${alert.location.lng}`,
      '_blank'
    );
  };

  const callEmergency = () => {
    window.location.href = 'tel:911';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading alert...</p>
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="p-8 max-w-md text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">Alert Not Found</h2>
          <p className="text-muted-foreground">
            This SOS alert may have been resolved or doesn't exist.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 to-white dark:from-red-950 dark:to-gray-900 p-4">
      <div className="max-w-2xl mx-auto space-y-6 py-8">
        {/* Header */}
        <Card className="p-6 border-red-500 bg-red-50 dark:bg-red-950">
          <div className="flex items-center gap-4 mb-4">
            <AlertCircle className="h-12 w-12 text-red-600 animate-pulse" />
            <div>
              <h1 className="text-2xl font-bold text-red-900 dark:text-red-100">
                🚨 EMERGENCY SOS ALERT
              </h1>
              <p className="text-red-700 dark:text-red-300">
                Someone you care about needs help
              </p>
            </div>
          </div>
          <Badge variant="destructive" className="w-fit">
            URGENT RESPONSE NEEDED
          </Badge>
        </Card>

        {/* Response Status */}
        {hasResponded ? (
          <Card className="p-6 border-green-500 bg-green-50 dark:bg-green-950">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <h2 className="text-xl font-semibold text-green-900 dark:text-green-100">
                  You've Responded ✓
                </h2>
                <p className="text-green-700 dark:text-green-300">
                  The person has been notified that you're helping
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">
              Respond to Emergency Alert
            </h2>
            <p className="text-muted-foreground mb-6">
              Click the button below to confirm you've received the alert and are
              taking action to help.
            </p>
            <Button
              onClick={handleRespond}
              className="w-full bg-green-600 hover:bg-green-700 text-white text-lg h-14"
            >
              <CheckCircle className="h-5 w-5 mr-2" />
              I'm Responding - On My Way
            </Button>
          </Card>
        )}

        {/* Alert Information */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Alert Information</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Alert Time</p>
                <p className="font-medium">
                  {new Date(alert.timestamp).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Location</p>
                {alert.location ? (
                  <div className="space-y-2">
                    <p className="font-medium">
                      {alert.location.lat.toFixed(6)}, {alert.location.lng.toFixed(6)}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() =>
                          window.open(
                            `https://www.google.com/maps?q=${alert.location.lat},${alert.location.lng}`,
                            '_blank'
                          )
                        }
                        variant="outline"
                        size="sm"
                      >
                        <MapPin className="h-4 w-4 mr-2" />
                        View on Map
                      </Button>
                      <Button onClick={openInMaps} variant="outline" size="sm">
                        <Navigation className="h-4 w-4 mr-2" />
                        Get Directions
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="font-medium">Location unavailable</p>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="grid gap-3">
            <Button
              onClick={callEmergency}
              variant="destructive"
              className="w-full justify-start h-auto py-4"
            >
              <Phone className="h-5 w-5 mr-3" />
              <div className="text-left">
                <p className="font-semibold">Call Emergency Services</p>
                <p className="text-sm opacity-90">Dial 911 or local emergency number</p>
              </div>
            </Button>

            {alert.location && (
              <Button
                onClick={openInMaps}
                variant="outline"
                className="w-full justify-start h-auto py-4"
              >
                <Navigation className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <p className="font-semibold">Navigate to Location</p>
                  <p className="text-sm text-muted-foreground">
                    Open in Google Maps
                  </p>
                </div>
              </Button>
            )}
          </div>
        </Card>

        {/* Important Notice */}
        <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200">
          <p className="text-sm text-blue-900 dark:text-blue-100">
            <strong>Important:</strong> This is a real emergency alert. Please take
            immediate action to ensure the safety of the person who sent this alert.
            If you cannot respond, please forward this to someone who can help.
          </p>
        </Card>
      </div>
    </div>
  );
}

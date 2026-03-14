import { useState, useEffect } from 'react';
import { AlertTriangle, Clock, MapPin, CheckCircle, XCircle, Share2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import type { Guardian } from './guardian-circle';

interface SOSAlert {
  id: string;
  timestamp: string;
  location: { lat: number; lng: number } | null;
  battery: number;
  guardians: Guardian[];
  responses: { guardianId: string; respondedAt: string }[];
  escalated: boolean;
  escalatedAt?: string;
}

interface SOSAlertProps {
  alert: SOSAlert;
  onStopSOS: () => void;
}

export function SOSAlertComponent({ alert, onStopSOS }: SOSAlertProps) {
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [autoEscalateIn, setAutoEscalateIn] = useState(120); // 120 seconds
  const ESCALATION_TIME = 120; // seconds

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor(
        (Date.now() - new Date(alert.timestamp).getTime()) / 1000
      );
      setTimeElapsed(elapsed);

      // Calculate auto-escalation countdown
      const remaining = ESCALATION_TIME - elapsed;
      setAutoEscalateIn(Math.max(0, remaining));

      // Auto-escalate if no responses and time exceeded
      if (remaining <= 0 && alert.responses.length === 0 && !alert.escalated) {
        handleAutoEscalate();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [alert]);

  const handleAutoEscalate = () => {
    // Mark as escalated in localStorage
    const alerts = JSON.parse(localStorage.getItem('activeAlerts') || '[]');
    const updatedAlerts = alerts.map((a: SOSAlert) =>
      a.id === alert.id
        ? { ...a, escalated: true, escalatedAt: new Date().toISOString() }
        : a
    );
    localStorage.setItem('activeAlerts', JSON.stringify(updatedAlerts));

    // In production, this would trigger actual escalation
    console.log('Auto-escalating to emergency contacts');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getLocationLink = () => {
    if (!alert.location) return '#';
    return `https://www.google.com/maps?q=${alert.location.lat},${alert.location.lng}`;
  };

  const shareViaWhatsApp = (guardian: Guardian) => {
    const message = encodeURIComponent(
      `🚨 EMERGENCY SOS ALERT 🚨\n\n` +
      `I need help! Please respond immediately.\n\n` +
      `Time: ${new Date(alert.timestamp).toLocaleString()}\n` +
      `Battery: ${alert.battery}%\n` +
      `Location: ${getLocationLink()}\n\n` +
      `Click here to respond: ${window.location.origin}/guardian-response/${alert.id}`
    );
    window.open(`https://wa.me/${guardian.phone.replace(/\D/g, '')}?text=${message}`, '_blank');
  };

  const respondedGuardians = alert.responses.length;
  const totalGuardians = alert.guardians.length;
  const responseRate = (respondedGuardians / totalGuardians) * 100;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Alert Header */}
      <Card className="p-6 border-red-500 bg-red-50 dark:bg-red-950">
        <div className="flex items-start gap-4">
          <AlertTriangle className="h-8 w-8 text-red-600 animate-pulse flex-shrink-0" />
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-red-900 dark:text-red-100 mb-2">
              SOS ALERT ACTIVE
            </h2>
            <div className="space-y-1 text-red-700 dark:text-red-300">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span className="text-sm">
                  Active for {formatTime(timeElapsed)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {alert.location ? (
                  <a
                    href={getLocationLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm underline hover:text-red-900"
                  >
                    View Live Location
                  </a>
                ) : (
                  <span className="text-sm">Getting location...</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Escalation Warning */}
      {!alert.escalated && alert.responses.length === 0 && autoEscalateIn > 0 && (
        <Card className="p-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-yellow-900 dark:text-yellow-100">
                ⏰ Auto-escalation in {formatTime(autoEscalateIn)}
              </p>
              <Badge variant="outline" className="border-yellow-500">
                {Math.round((autoEscalateIn / ESCALATION_TIME) * 100)}%
              </Badge>
            </div>
            <Progress
              value={((ESCALATION_TIME - autoEscalateIn) / ESCALATION_TIME) * 100}
              className="h-2"
            />
            <p className="text-xs text-yellow-700 dark:text-yellow-300">
              If no guardian responds, the alert will be sent to emergency contacts
            </p>
          </div>
        </Card>
      )}

      {/* Escalated Alert */}
      {alert.escalated && (
        <Card className="p-4 border-orange-500 bg-orange-50 dark:bg-orange-950">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-orange-600" />
            <div>
              <p className="font-semibold text-orange-900 dark:text-orange-100">
                Alert Escalated
              </p>
              <p className="text-sm text-orange-700 dark:text-orange-300">
                Emergency contacts have been notified
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Guardian Responses */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Guardian Responses</h3>
            <Badge variant={responseRate > 0 ? 'default' : 'secondary'}>
              {respondedGuardians}/{totalGuardians} Responded
            </Badge>
          </div>

          <Progress value={responseRate} className="h-2" />

          <div className="space-y-2">
            {alert.guardians.map((guardian) => {
              const response = alert.responses.find(
                (r) => r.guardianId === guardian.id
              );
              const hasResponded = !!response;

              return (
                <div
                  key={guardian.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    {hasResponded ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-gray-400" />
                    )}
                    <div>
                      <p className="font-medium">{guardian.name}</p>
                      {hasResponded && response && (
                        <p className="text-xs text-muted-foreground">
                          Responded at{' '}
                          {new Date(response.respondedAt).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </div>
                  {!hasResponded && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => shareViaWhatsApp(guardian)}
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      Resend
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Alert Details */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Alert Details</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Started At</p>
            <p className="font-medium">
              {new Date(alert.timestamp).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Battery Level</p>
            <p className="font-medium">{alert.battery}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">Location Status</p>
            <p className="font-medium">
              {alert.location ? 'Tracking Active' : 'Acquiring...'}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Recording</p>
            <p className="font-medium">Audio Active</p>
          </div>
        </div>
      </Card>

      {/* Stop SOS Button */}
      <Button
        onClick={onStopSOS}
        variant="outline"
        className="w-full border-green-500 text-green-700 hover:bg-green-50"
      >
        <CheckCircle className="h-4 w-4 mr-2" />
        I'm Safe - Stop SOS
      </Button>
    </div>
  );
}

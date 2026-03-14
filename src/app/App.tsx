import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Shield, Users, FileText, Settings, AlertCircle, User, Map } from 'lucide-react';
import { LandingPage } from '@/app/components/landing-page';
import { SOSTrigger } from '@/app/components/sos-trigger';
import { GuardianCircle, type Guardian } from '@/app/components/guardian-circle';
import { SOSAlertComponent } from '@/app/components/sos-alert';
import { GuardianResponse } from '@/app/components/guardian-response';
import { IncidentLog } from '@/app/components/incident-log';
import { SafeCheck } from '@/app/components/safe-check';
import { SafetyHeatmap } from '@/app/components/safety-heatmap';
import { DUMMY_SAFETY_ZONES } from '@/app/components/dummy-safety-data';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { toast } from 'sonner';
import { Toaster } from '@/app/components/ui/sonner';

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

function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeAlert, setActiveAlert] = useState<SOSAlert | null>(null);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [showSafeCheck, setShowSafeCheck] = useState(false);
  const [viewMode, setViewMode] = useState<'user' | 'guardian'>('user');
  const [guardianAlertId, setGuardianAlertId] = useState<string>('');

  // Check if user has completed setup
  useEffect(() => {
    const storedGuardians = localStorage.getItem('guardians');
    const hasCompletedSetup = localStorage.getItem('setupCompleted');
    
    if (storedGuardians) {
      setGuardians(JSON.parse(storedGuardians));
    }
    
    if (hasCompletedSetup === 'true') {
      setShowLanding(false);
    }

    // Check for active alerts
    const alerts = JSON.parse(localStorage.getItem('activeAlerts') || '[]');
    if (alerts.length > 0) {
      setActiveAlert(alerts[0]);
    }

    // Check if accessing via guardian response link
    const params = new URLSearchParams(window.location.search);
    const alertId = params.get('alertId');
    if (alertId) {
      setViewMode('guardian');
      setGuardianAlertId(alertId);
      setShowLanding(false);
    }
  }, []);

  const handleGetStarted = () => {
    setShowLanding(false);
    localStorage.setItem('setupCompleted', 'true');
  };

  const handleSOSTriggered = () => {
    // Get current location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        createSOSAlert({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        // Location failed, create alert without location
        createSOSAlert(null);
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 0
      }
    );
  };

  const createSOSAlert = (location: { lat: number; lng: number } | null) => {
    // Get battery level
    let battery = 100;
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((batteryManager: any) => {
        battery = Math.round(batteryManager.level * 100);
      });
    }

    const alert: SOSAlert = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      location,
      battery,
      guardians,
      responses: [],
      escalated: false,
    };

    // Save to localStorage
    const alerts = JSON.parse(localStorage.getItem('activeAlerts') || '[]');
    alerts.push(alert);
    localStorage.setItem('activeAlerts', JSON.stringify(alerts));

    setActiveAlert(alert);

    // Send alerts to guardians
    sendAlertsToGuardians(alert);

    toast.error('SOS ALERT SENT', {
      description: `${guardians.length} guardians have been notified`,
      duration: 5000,
    });
  };

  const sendAlertsToGuardians = (alert: SOSAlert) => {
    // In production, this would send actual SMS/WhatsApp messages
    // For demo, we'll simulate it
    alert.guardians.forEach((guardian) => {
      const alertLink = `${window.location.origin}?alertId=${alert.id}`;
      const message = 
        `🚨 EMERGENCY SOS ALERT 🚨\n\n` +
        `Someone needs your help!\n\n` +
        `Time: ${new Date(alert.timestamp).toLocaleString()}\n` +
        `Battery: ${alert.battery}%\n` +
        `Location: ${alert.location ? `https://www.google.com/maps?q=${alert.location.lat},${alert.location.lng}` : 'Not available'}\n\n` +
        `Respond here: ${alertLink}`;

      console.log(`Alert sent to ${guardian.name}:`, message);

      // Simulate WhatsApp share (opens in new tab)
      // Uncomment to actually send
      // const whatsappMsg = encodeURIComponent(message);
      // window.open(`https://wa.me/${guardian.phone.replace(/\D/g, '')}?text=${whatsappMsg}`, '_blank');
    });

    toast.success('Guardians Notified', {
      description: 'Alert messages sent via WhatsApp/SMS',
    });
  };

  const handleStopSOS = () => {
    setShowSafeCheck(true);
  };

  const handleSafeCheckConfirm = (success: boolean) => {
    if (success && activeAlert) {
      // Mark alert as resolved
      const alerts = JSON.parse(localStorage.getItem('activeAlerts') || '[]');
      const updatedAlerts = alerts.filter((a: SOSAlert) => a.id !== activeAlert.id);
      localStorage.setItem('activeAlerts', JSON.stringify(updatedAlerts));

      // Update incident log
      const incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
      const updatedIncidents = incidents.map((i: any) =>
        i.id === activeAlert.id
          ? { ...i, resolved: true, resolvedAt: new Date().toISOString() }
          : i
      );
      localStorage.setItem('incidents', JSON.stringify(updatedIncidents));

      // Stop audio recording
      if ((window as any).activeRecorder) {
        (window as any).activeRecorder.stop();
        (window as any).activeRecorder = null;
      }

      setActiveAlert(null);
      setShowSafeCheck(false);

      toast.success('SOS Alert Stopped', {
        description: 'You are now safe. Alert has been resolved.',
      });
    }
  };

  // Guardian View
  if (viewMode === 'guardian' && guardianAlertId) {
    return (
      <>
        <GuardianResponse alertId={guardianAlertId} />
        <Toaster />
      </>
    );
  }

  // Landing Page
  if (showLanding) {
    return (
      <>
        <LandingPage onGetStarted={handleGetStarted} />
        <Toaster />
      </>
    );
  }

  // Active SOS Alert View
  if (activeAlert) {
    return (
      <>
        <div className="min-h-screen bg-background p-4">
          <div className="max-w-4xl mx-auto py-8">
            <SOSAlertComponent alert={activeAlert} onStopSOS={handleStopSOS} />
          </div>
        </div>
        <SafeCheck
          isOpen={showSafeCheck}
          onConfirm={handleSafeCheckConfirm}
          onCancel={() => setShowSafeCheck(false)}
        />
        <Toaster />
      </>
    );
  }

  // Main App View
  return (
    <>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-8 w-8 text-red-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text text-transparent">
                  SheSecure
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full hover:bg-red-50"
                >
                  <User className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowLanding(true)}
                >
                  About
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-4 py-8">
          {guardians.length === 0 && (
            <Card className="p-6 mb-6 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                    Setup Required
                  </h3>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    Please add at least 3 guardians to your circle before using SOS features.
                    Go to the "Guardian Circle" tab to get started.
                  </p>
                </div>
              </div>
            </Card>
          )}

          <Tabs defaultValue="sos" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
              <TabsTrigger value="sos" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">SOS</span>
              </TabsTrigger>
              <TabsTrigger value="safety-zones" className="flex items-center gap-2">
                <Map className="h-4 w-4" />
                <span className="hidden sm:inline">Safety Zones</span>
              </TabsTrigger>
              <TabsTrigger value="guardians" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Guardians</span>
              </TabsTrigger>
              <TabsTrigger value="incidents" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Incidents</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sos" className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2">Emergency SOS</h2>
                <p className="text-muted-foreground">
                  Press the button below or press 'S' three times quickly
                </p>
              </div>
              <SOSTrigger onSOSTriggered={handleSOSTriggered} />
            </TabsContent>

            <TabsContent value="safety-zones">
              <div className="mb-6">
                <h2 className="text-3xl font-bold mb-2">Safety Zones</h2>
                <p className="text-muted-foreground">
                  View safety zones in your area and get alerts when entering risk areas
                </p>
              </div>
              <SafetyHeatmap zones={DUMMY_SAFETY_ZONES} />
            </TabsContent>

            <TabsContent value="guardians">
              <GuardianCircle onGuardiansChange={setGuardians} />
            </TabsContent>

            <TabsContent value="incidents">
              <IncidentLog />
            </TabsContent>
          </Tabs>
        </main>

        {/* Footer */}
        <footer className="border-t mt-16">
          <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
            <p>SheSecure - Women Safety App • Designed for her. Built to protect.</p>
          </div>
        </footer>
      </div>
      <Toaster />
    </>
  );
}

export default App;
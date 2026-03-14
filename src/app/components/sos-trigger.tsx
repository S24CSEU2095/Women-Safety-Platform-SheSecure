import { useState, useEffect, useCallback } from 'react';
import { Shield, AlertCircle, MapPin, Battery, Clock } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Progress } from '@/app/components/ui/progress';

interface SOSTriggerProps {
  onSOSTriggered: () => void;
}

export function SOSTrigger({ onSOSTriggered }: SOSTriggerProps) {
  const [keyPressCount, setKeyPressCount] = useState(0);
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [battery, setBattery] = useState<number>(100);

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          // Silently handle - location is optional
          console.log('Location unavailable - will continue without it');
        },
        {
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 0
        }
      );
    }
  }, []);

  // Get battery level (if supported)
  useEffect(() => {
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((batteryManager: any) => {
        setBattery(Math.round(batteryManager.level * 100));
        batteryManager.addEventListener('levelchange', () => {
          setBattery(Math.round(batteryManager.level * 100));
        });
      });
    }
  }, []);

  // Keyboard shortcut detection (press 'S' 3 times)
  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 's') {
        setKeyPressCount((prev) => {
          const newCount = prev + 1;
          if (newCount >= 3) {
            triggerSOS();
            return 0;
          }
          return newCount;
        });

        clearTimeout(timeout);
        timeout = setTimeout(() => {
          setKeyPressCount(0);
        }, 2000);
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      clearTimeout(timeout);
    };
  }, []);

  const triggerSOS = useCallback(() => {
    setIsSOSActive(true);
    onSOSTriggered();

    // Start audio recording (simulated for demo)
    startAudioRecording();

    // Log the incident
    logIncident();
  }, [onSOSTriggered]);

  const startAudioRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      mediaRecorder.addEventListener('dataavailable', (event) => {
        audioChunks.push(event.data);
      });

      mediaRecorder.addEventListener('stop', () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        // In production, this would be uploaded to storage
        console.log('Audio recording saved:', audioBlob);
        
        // Stop the stream
        stream.getTracks().forEach(track => track.stop());
      });

      mediaRecorder.start();
      
      // Store the recorder instance for later stopping
      (window as any).activeRecorder = mediaRecorder;
    } catch (error) {
      console.error('Error starting audio recording:', error);
    }
  };

  const logIncident = () => {
    const incident = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      location: location,
      battery: battery,
      type: 'SOS_TRIGGERED',
    };

    // Store in localStorage for demo
    const incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
    incidents.push(incident);
    localStorage.setItem('incidents', JSON.stringify(incidents));
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* SOS Status */}
      {isSOSActive && (
        <Card className="p-4 border-red-500 bg-red-50 dark:bg-red-950">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 text-red-600 animate-pulse" />
            <div className="flex-1">
              <p className="font-semibold text-red-900 dark:text-red-100">SOS ACTIVE</p>
              <p className="text-sm text-red-700 dark:text-red-300">Help is being notified</p>
            </div>
          </div>
        </Card>
      )}

      {/* Main SOS Button */}
      <div className="relative">
        <Button
          onClick={triggerSOS}
          disabled={isSOSActive}
          className="w-full h-64 rounded-full bg-gradient-to-br from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 disabled:opacity-50 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/20 animate-pulse" />
          <div className="relative z-10 flex flex-col items-center justify-center gap-4">
            <Shield className="h-24 w-24 text-white" />
            <span className="text-3xl font-bold text-white">
              {isSOSActive ? 'HELP ACTIVATED' : 'TRIGGER SOS'}
            </span>
            {!isSOSActive && (
              <span className="text-sm text-white/90">One tap is all it takes</span>
            )}
          </div>
        </Button>
      </div>

      {/* Keyboard Shortcut Indicator */}
      {keyPressCount > 0 && (
        <Card className="p-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <div className="space-y-2">
            <p className="text-sm text-yellow-900 dark:text-yellow-100">
              Press 'S' {3 - keyPressCount} more time(s) to trigger SOS
            </p>
            <Progress value={(keyPressCount / 3) * 100} className="h-2" />
          </div>
        </Card>
      )}

      {/* Info Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-500" />
            <div>
              <p className="text-xs text-muted-foreground">Location</p>
              <p className="text-sm font-medium">
                {location ? 'Active' : 'Getting...'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Battery className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-xs text-muted-foreground">Battery</p>
              <p className="text-sm font-medium">{battery}%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Instructions */}
      <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
            Quick Trigger Methods:
          </p>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1 list-disc list-inside">
            <li>Press the big red button above</li>
            <li>Press 'S' key 3 times quickly</li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
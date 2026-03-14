import { useState, useEffect } from 'react';
import { FileText, Clock, MapPin, Mic, Download, Trash2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/app/components/ui/alert-dialog';

interface Incident {
  id: string;
  timestamp: string;
  location: { lat: number; lng: number } | null;
  battery: number;
  type: string;
  resolved?: boolean;
  resolvedAt?: string;
  audioRecording?: boolean;
}

export function IncidentLog() {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = () => {
    const stored = localStorage.getItem('incidents');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Sort by timestamp, newest first
      setIncidents(parsed.sort((a: Incident, b: Incident) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ));
    }
  };

  const deleteIncident = (id: string) => {
    const updated = incidents.filter(i => i.id !== id);
    localStorage.setItem('incidents', JSON.stringify(updated));
    setIncidents(updated);
  };

  const exportIncidents = () => {
    const dataStr = JSON.stringify(incidents, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `incident-log-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const formatDuration = (start: string, end?: string) => {
    const startTime = new Date(start).getTime();
    const endTime = end ? new Date(end).getTime() : Date.now();
    const duration = Math.floor((endTime - startTime) / 1000);
    
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    
    return `${minutes}m ${seconds}s`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6 text-primary" />
          <h2 className="text-xl font-semibold">Incident Log</h2>
          <Badge variant="secondary">{incidents.length}</Badge>
        </div>
        {incidents.length > 0 && (
          <Button variant="outline" size="sm" onClick={exportIncidents}>
            <Download className="h-4 w-4 mr-2" />
            Export Log
          </Button>
        )}
      </div>

      {incidents.length === 0 ? (
        <Card className="p-8 text-center">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-2">No incidents recorded</p>
          <p className="text-sm text-muted-foreground">
            All SOS triggers and safety incidents will be logged here
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {incidents.map((incident) => (
            <Card key={incident.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    incident.resolved 
                      ? 'bg-green-100 dark:bg-green-900' 
                      : 'bg-red-100 dark:bg-red-900'
                  }`}>
                    <FileText className={`h-5 w-5 ${
                      incident.resolved 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">SOS Alert</h3>
                      <Badge variant={incident.resolved ? 'default' : 'destructive'}>
                        {incident.resolved ? 'Resolved' : 'Active'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(incident.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Incident Record?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this
                        incident record from your log.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteIncident(incident.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-muted-foreground">Duration</p>
                    <p className="font-medium">
                      {formatDuration(incident.timestamp, incident.resolvedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-muted-foreground">Location</p>
                    {incident.location ? (
                      <a
                        href={`https://www.google.com/maps?q=${incident.location.lat},${incident.location.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-blue-600 hover:underline"
                      >
                        View Map
                      </a>
                    ) : (
                      <p className="font-medium">Not available</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Mic className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-muted-foreground">Audio Evidence</p>
                    <p className="font-medium">
                      {incident.audioRecording !== false ? 'Recorded' : 'Not available'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <div className="h-4 w-4 text-muted-foreground mt-0.5">🔋</div>
                  <div>
                    <p className="text-muted-foreground">Battery Level</p>
                    <p className="font-medium">{incident.battery}%</p>
                  </div>
                </div>
              </div>

              {incident.resolved && incident.resolvedAt && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-muted-foreground">
                    Resolved at {new Date(incident.resolvedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {incidents.length > 0 && (
        <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200">
          <p className="text-sm text-blue-900 dark:text-blue-100">
            <strong>Evidence Storage:</strong> All incident logs include timestamps, 
            location data, and audio recordings. This information can be used as evidence 
            if needed. Export your logs regularly for backup.
          </p>
        </Card>
      )}
    </div>
  );
}

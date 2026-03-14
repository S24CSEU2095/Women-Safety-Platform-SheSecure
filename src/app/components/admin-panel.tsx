import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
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
import { SafetyZone, SafetyReport, ZoneRiskLevel } from './safety-zone-types';
import { calculateZoneRiskScore, updateZoneRiskLevel } from './safety-zone-utils';
import { toast } from 'sonner';
import {
  Shield,
  CheckCircle,
  XCircle,
  BarChart3,
  AlertTriangle,
  MapPin,
  TrendingUp,
  Users,
  Clock,
} from 'lucide-react';

export function AdminPanel() {
  const [zones, setZones] = useState<SafetyZone[]>([]);
  const [selectedZone, setSelectedZone] = useState<SafetyZone | null>(null);
  const [isOverrideDialogOpen, setIsOverrideDialogOpen] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideLevel, setOverrideLevel] = useState<ZoneRiskLevel>('yellow');

  // Load zones
  useEffect(() => {
    loadZones();
  }, []);

  const loadZones = () => {
    const savedZones = localStorage.getItem('safetyZones');
    if (savedZones) {
      setZones(JSON.parse(savedZones));
    }
  };

  const saveZones = (updatedZones: SafetyZone[]) => {
    setZones(updatedZones);
    localStorage.setItem('safetyZones', JSON.stringify(updatedZones));
  };

  // Verify a report
  const handleVerifyReport = (zoneId: string, reportId: string) => {
    const updatedZones = zones.map((zone) => {
      if (zone.id === zoneId) {
        const updatedReports = zone.reports.map((report) =>
          report.id === reportId
            ? {
                ...report,
                verified: true,
                verifiedBy: 'Admin',
                verifiedAt: new Date().toISOString(),
              }
            : report
        );
        return updateZoneRiskLevel({
          ...zone,
          reports: updatedReports,
        });
      }
      return zone;
    });

    saveZones(updatedZones);
    toast.success('Report Verified', {
      description: 'The incident report has been verified',
    });
  };

  // Reject/Delete a report
  const handleRejectReport = (zoneId: string, reportId: string) => {
    const updatedZones = zones.map((zone) => {
      if (zone.id === zoneId) {
        const updatedReports = zone.reports.filter(
          (report) => report.id !== reportId
        );
        return updateZoneRiskLevel({
          ...zone,
          reports: updatedReports,
        });
      }
      return zone;
    });

    saveZones(updatedZones);
    toast.success('Report Rejected', {
      description: 'The incident report has been removed',
    });
  };

  // Manual zone override
  const handleZoneOverride = () => {
    if (!selectedZone || !overrideReason.trim()) {
      toast.error('Error', {
        description: 'Please provide a reason for the override',
      });
      return;
    }

    const updatedZones = zones.map((zone) =>
      zone.id === selectedZone.id
        ? {
            ...zone,
            riskLevel: overrideLevel,
            manualOverride: true,
            overrideBy: 'Admin',
            overrideReason,
            lastUpdated: new Date().toISOString(),
          }
        : zone
    );

    saveZones(updatedZones);
    setIsOverrideDialogOpen(false);
    setOverrideReason('');
    setSelectedZone(null);

    toast.success('Zone Override Applied', {
      description: `${selectedZone.name} is now marked as ${overrideLevel.toUpperCase()} risk`,
    });
  };

  // Remove manual override
  const handleRemoveOverride = (zoneId: string) => {
    const updatedZones = zones.map((zone) => {
      if (zone.id === zoneId) {
        return updateZoneRiskLevel({
          ...zone,
          manualOverride: false,
          overrideBy: undefined,
          overrideReason: undefined,
        });
      }
      return zone;
    });

    saveZones(updatedZones);
    toast.success('Override Removed', {
      description: 'Zone risk level is now calculated automatically',
    });
  };

  // Calculate analytics
  const analytics = {
    totalZones: zones.length,
    redZones: zones.filter((z) => z.riskLevel === 'red').length,
    yellowZones: zones.filter((z) => z.riskLevel === 'yellow').length,
    greenZones: zones.filter((z) => z.riskLevel === 'green').length,
    totalReports: zones.reduce((sum, zone) => sum + zone.reports.length, 0),
    verifiedReports: zones.reduce(
      (sum, zone) => sum + zone.reports.filter((r) => r.verified).length,
      0
    ),
    unverifiedReports: zones.reduce(
      (sum, zone) => sum + zone.reports.filter((r) => !r.verified).length,
      0
    ),
    manualOverrides: zones.filter((z) => z.manualOverride).length,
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
      <div>
        <h2 className="text-2xl font-bold">Admin Panel</h2>
        <p className="text-muted-foreground">
          Manage safety zones, verify incidents, and view analytics
        </p>
      </div>

      {/* Analytics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Zones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <MapPin className="h-8 w-8 text-blue-600" />
              <span className="text-3xl font-bold">{analytics.totalZones}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {analytics.redZones} red • {analytics.yellowZones} yellow •{' '}
              {analytics.greenZones} green
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-8 w-8 text-purple-600" />
              <span className="text-3xl font-bold">{analytics.totalReports}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {analytics.verifiedReports} verified •{' '}
              {analytics.unverifiedReports} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              High Risk Zones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-8 w-8 text-red-600" />
              <span className="text-3xl font-bold">{analytics.redZones}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Require immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Manual Overrides
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-orange-600" />
              <span className="text-3xl font-bold">{analytics.manualOverrides}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Admin-controlled zones
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Zone Management */}
      <Card>
        <CardHeader>
          <CardTitle>Zone Management</CardTitle>
          <CardDescription>
            View and manage all safety zones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className="border rounded-lg p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-lg">{zone.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={getRiskBadgeVariant(zone.riskLevel)}>
                        {zone.riskLevel.toUpperCase()}
                      </Badge>
                      {zone.manualOverride && (
                        <Badge variant="outline" className="bg-orange-50">
                          Manual Override
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {zone.manualOverride ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveOverride(zone.id)}
                      >
                        Remove Override
                      </Button>
                    ) : (
                      <Dialog
                        open={isOverrideDialogOpen && selectedZone?.id === zone.id}
                        onOpenChange={(open) => {
                          setIsOverrideDialogOpen(open);
                          if (open) setSelectedZone(zone);
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            Override Zone
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Manual Zone Override</DialogTitle>
                            <DialogDescription>
                              Override the automatic risk calculation for {zone.name}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="risk-level">Risk Level</Label>
                              <Select
                                value={overrideLevel}
                                onValueChange={(value) =>
                                  setOverrideLevel(value as ZoneRiskLevel)
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="red">Red - High Risk</SelectItem>
                                  <SelectItem value="yellow">Yellow - Moderate Risk</SelectItem>
                                  <SelectItem value="green">Green - Safe</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="reason">Reason for Override</Label>
                              <Textarea
                                id="reason"
                                placeholder="Explain why you're manually setting this zone's risk level..."
                                value={overrideReason}
                                onChange={(e) => setOverrideReason(e.target.value)}
                                rows={3}
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setIsOverrideDialogOpen(false);
                                setOverrideReason('');
                              }}
                            >
                              Cancel
                            </Button>
                            <Button onClick={handleZoneOverride}>
                              Apply Override
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Risk Score</p>
                    <p className="font-semibold">
                      {calculateZoneRiskScore(zone).toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Reports</p>
                    <p className="font-semibold">{zone.reports.length}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Radius</p>
                    <p className="font-semibold">{zone.radius}m</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Last Updated</p>
                    <p className="font-semibold">
                      {new Date(zone.lastUpdated).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {zone.manualOverride && zone.overrideReason && (
                  <div className="bg-orange-50 dark:bg-orange-950 p-3 rounded-md">
                    <p className="text-sm font-semibold text-orange-900 dark:text-orange-100">
                      Override Reason:
                    </p>
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      {zone.overrideReason}
                    </p>
                  </div>
                )}

                {/* Reports List */}
                {zone.reports.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="font-semibold text-sm">Incident Reports</h5>
                    {zone.reports.map((report) => (
                      <div
                        key={report.id}
                        className="bg-muted/50 p-3 rounded-md space-y-2"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge
                                variant={
                                  report.severity === 'critical' || report.severity === 'high'
                                    ? 'destructive'
                                    : 'default'
                                }
                              >
                                {report.severity}
                              </Badge>
                              {report.verified && (
                                <Badge variant="secondary" className="bg-green-100">
                                  ✓ Verified
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm">{report.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(report.timestamp).toLocaleString()}
                            </p>
                          </div>
                          {!report.verified && (
                            <div className="flex gap-2 ml-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8"
                                onClick={() => handleVerifyReport(zone.id, report.id)}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Verify
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-red-600 hover:text-red-700"
                                onClick={() => handleRejectReport(zone.id, report.id)}
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Safety Zone Utilities and Calculations

import {
  SafetyZone,
  SafetyReport,
  ZoneRiskLevel,
  SEVERITY_WEIGHTS,
  ZONE_THRESHOLDS,
  TIME_DECAY_DAYS,
} from './safety-zone-types';

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Check if a point is inside a zone
 */
export function isPointInZone(
  pointLat: number,
  pointLng: number,
  zone: SafetyZone
): boolean {
  const distance = calculateDistance(
    pointLat,
    pointLng,
    zone.center.lat,
    zone.center.lng
  );
  return distance <= zone.radius;
}

/**
 * Calculate time decay factor for a report
 */
export function calculateTimeDecay(reportTimestamp: string): number {
  const now = new Date();
  const reportDate = new Date(reportTimestamp);
  const daysPassed = (now.getTime() - reportDate.getTime()) / (1000 * 60 * 60 * 24);

  if (daysPassed > TIME_DECAY_DAYS) {
    return 0.1; // Very old reports have minimal impact
  }

  // Linear decay: 1.0 at day 0, 0.1 at TIME_DECAY_DAYS
  return 1 - (daysPassed / TIME_DECAY_DAYS) * 0.9;
}

/**
 * Calculate risk score for a zone based on reports
 */
export function calculateZoneRiskScore(zone: SafetyZone): number {
  if (zone.manualOverride) {
    // If manually overridden, use predefined score based on level
    return zone.riskLevel === 'red' ? 15 : zone.riskLevel === 'yellow' ? 7 : 0;
  }

  let totalScore = 0;

  zone.reports.forEach((report) => {
    const severityWeight = SEVERITY_WEIGHTS[report.severity];
    const timeDecay = calculateTimeDecay(report.timestamp);
    const verifiedBonus = report.verified ? 1.5 : 1;

    totalScore += severityWeight * timeDecay * verifiedBonus;
  });

  return totalScore;
}

/**
 * Determine risk level based on risk score
 */
export function determineRiskLevel(riskScore: number): ZoneRiskLevel {
  if (riskScore >= ZONE_THRESHOLDS.red) {
    return 'red';
  } else if (riskScore >= ZONE_THRESHOLDS.yellow) {
    return 'yellow';
  }
  return 'green';
}

/**
 * Update zone risk level based on current reports
 */
export function updateZoneRiskLevel(zone: SafetyZone): SafetyZone {
  if (zone.manualOverride) {
    return zone; // Don't update if manually overridden
  }

  const riskScore = calculateZoneRiskScore(zone);
  const riskLevel = determineRiskLevel(riskScore);

  return {
    ...zone,
    riskScore,
    riskLevel,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Find all zones that contain a given point
 */
export function findZonesContainingPoint(
  lat: number,
  lng: number,
  zones: SafetyZone[]
): SafetyZone[] {
  return zones.filter((zone) => isPointInZone(lat, lng, zone));
}

/**
 * Get the highest risk zone at a location
 */
export function getHighestRiskZone(
  lat: number,
  lng: number,
  zones: SafetyZone[]
): SafetyZone | null {
  const containingZones = findZonesContainingPoint(lat, lng, zones);

  if (containingZones.length === 0) {
    return null;
  }

  // Sort by risk level (red > yellow > green)
  const riskPriority = { red: 3, yellow: 2, green: 1 };
  containingZones.sort((a, b) => riskPriority[b.riskLevel] - riskPriority[a.riskLevel]);

  return containingZones[0];
}

/**
 * Generate mock safety zones for demo purposes
 */
export function generateMockSafetyZones(): SafetyZone[] {
  return [
    {
      id: '1',
      name: 'Downtown Area',
      center: { lat: 40.7128, lng: -74.0060 },
      radius: 1000,
      riskLevel: 'red',
      riskScore: 15,
      reports: [
        {
          id: 'r1',
          zoneId: '1',
          location: { lat: 40.7128, lng: -74.0060 },
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          severity: 'critical',
          category: 'harassment',
          description: 'Reported harassment incident',
          reportedBy: 'User123',
          verified: true,
          verifiedBy: 'Admin',
          verifiedAt: new Date().toISOString(),
        },
        {
          id: 'r2',
          zoneId: '1',
          location: { lat: 40.7130, lng: -74.0058 },
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          severity: 'high',
          category: 'assault',
          description: 'Unsafe lighting conditions',
          reportedBy: 'User456',
          verified: false,
        },
      ],
      lastUpdated: new Date().toISOString(),
      manualOverride: false,
    },
    {
      id: '2',
      name: 'Park Avenue',
      center: { lat: 40.7580, lng: -73.9855 },
      radius: 800,
      riskLevel: 'yellow',
      riskScore: 7,
      reports: [
        {
          id: 'r3',
          zoneId: '2',
          location: { lat: 40.7580, lng: -73.9855 },
          timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          severity: 'medium',
          category: 'stalking',
          description: 'Suspicious activity reported',
          reportedBy: 'User789',
          verified: true,
          verifiedBy: 'Admin',
          verifiedAt: new Date().toISOString(),
        },
      ],
      lastUpdated: new Date().toISOString(),
      manualOverride: false,
    },
    {
      id: '3',
      name: 'Shopping District',
      center: { lat: 40.7589, lng: -73.9851 },
      radius: 600,
      riskLevel: 'green',
      riskScore: 0,
      reports: [],
      lastUpdated: new Date().toISOString(),
      manualOverride: false,
    },
  ];
}
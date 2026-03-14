// Safety Zone Types and Interfaces

export type ZoneRiskLevel = 'red' | 'yellow' | 'green';

export interface SafetyReport {
  id: string;
  zoneId: string;
  location: {
    lat: number;
    lng: number;
  };
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'assault' | 'harassment' | 'stalking' | 'robbery' | 'other';
  description: string;
  verified: boolean;
  reportedBy?: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface SafetyZone {
  id: string;
  name: string;
  center: {
    lat: number;
    lng: number;
  };
  radius: number; // in meters
  riskLevel: ZoneRiskLevel;
  riskScore: number;
  reports: SafetyReport[];
  lastUpdated: string;
  manualOverride?: boolean;
  overrideBy?: string;
  overrideReason?: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
  timestamp: string;
}

export interface ZoneAlert {
  id: string;
  zoneId: string;
  zoneName: string;
  riskLevel: ZoneRiskLevel;
  message: string;
  timestamp: string;
  userLocation: {
    lat: number;
    lng: number;
  };
  notified: boolean;
}

export const SEVERITY_WEIGHTS = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 5,
};

export const ZONE_THRESHOLDS = {
  red: 10, // Risk score >= 10
  yellow: 5, // Risk score >= 5
  green: 0, // Risk score < 5
};

export const TIME_DECAY_DAYS = 30; // Reports older than 30 days have reduced impact
// Dummy Safety Zone Data for Visualization

import type { SafetyZone, SafetyReport } from './safety-zone-types';

// Generate dummy reports
const generateDummyReports = (): SafetyReport[] => {
  const reports: SafetyReport[] = [];
  
  // High-risk area: Downtown (Multiple critical reports)
  reports.push({
    id: 'r1',
    zoneId: 'z1',
    location: { lat: 40.7580, lng: -73.9855 },
    severity: 'critical',
    category: 'assault',
    description: 'Reported assault near subway station',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true,
  });
  
  reports.push({
    id: 'r2',
    zoneId: 'z1',
    location: { lat: 40.7585, lng: -73.9850 },
    severity: 'high',
    category: 'harassment',
    description: 'Multiple harassment incidents reported',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true,
  });
  
  reports.push({
    id: 'r3',
    zoneId: 'z1',
    location: { lat: 40.7575, lng: -73.9860 },
    severity: 'high',
    category: 'stalking',
    description: 'Woman reported being followed',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true,
  });

  // Moderate risk area: Park Area
  reports.push({
    id: 'r4',
    zoneId: 'z2',
    location: { lat: 40.7829, lng: -73.9654 },
    severity: 'medium',
    category: 'harassment',
    description: 'Verbal harassment in park',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true,
  });
  
  reports.push({
    id: 'r5',
    zoneId: 'z2',
    location: { lat: 40.7835, lng: -73.9650 },
    severity: 'low',
    category: 'other',
    description: 'Felt uncomfortable, poor lighting',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    verified: false,
  });

  // Another high-risk area: Shopping District
  reports.push({
    id: 'r6',
    zoneId: 'z3',
    location: { lat: 40.7489, lng: -73.9680 },
    severity: 'critical',
    category: 'robbery',
    description: 'Armed robbery reported',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true,
  });
  
  reports.push({
    id: 'r7',
    zoneId: 'z3',
    location: { lat: 40.7495, lng: -73.9675 },
    severity: 'high',
    category: 'assault',
    description: 'Physical assault near shopping mall',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true,
  });

  // Moderate risk area: University District
  reports.push({
    id: 'r8',
    zoneId: 'z4',
    location: { lat: 40.8075, lng: -73.9626 },
    severity: 'medium',
    category: 'harassment',
    description: 'Catcalling reported by students',
    timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    verified: true,
  });

  return reports;
};

// Calculate risk score based on reports
const calculateRiskScore = (reports: SafetyReport[]): number => {
  if (reports.length === 0) return 0;

  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  
  let totalScore = 0;
  
  reports.forEach(report => {
    const reportTime = new Date(report.timestamp).getTime();
    
    // Time decay: older reports have less weight
    const daysSince = (now - reportTime) / (24 * 60 * 60 * 1000);
    const timeDecayFactor = Math.max(0, 1 - (daysSince / 30));
    
    // Severity weight
    const severityWeight = {
      low: 10,
      medium: 25,
      high: 50,
      critical: 100
    }[report.severity];
    
    // Verification bonus
    const verificationMultiplier = report.verified ? 1.5 : 1;
    
    totalScore += severityWeight * timeDecayFactor * verificationMultiplier;
  });
  
  // Normalize to 0-100 scale
  return Math.min(100, Math.round(totalScore));
};

// Determine risk level from score
const getRiskLevel = (score: number): 'green' | 'yellow' | 'red' => {
  if (score >= 60) return 'red';
  if (score >= 30) return 'yellow';
  return 'green';
};

// Generate dummy safety zones
export const generateDummySafetyZones = (): SafetyZone[] => {
  const reports = generateDummyReports();
  
  const zones: SafetyZone[] = [
    {
      id: 'z1',
      name: 'Downtown District',
      center: { lat: 40.7580, lng: -73.9855 },
      radius: 500,
      reports: reports.filter(r => r.zoneId === 'z1'),
      riskScore: 0,
      riskLevel: 'green',
      lastUpdated: new Date().toISOString(),
    },
    {
      id: 'z2',
      name: 'Central Park Area',
      center: { lat: 40.7829, lng: -73.9654 },
      radius: 600,
      reports: reports.filter(r => r.zoneId === 'z2'),
      riskScore: 0,
      riskLevel: 'green',
      lastUpdated: new Date().toISOString(),
    },
    {
      id: 'z3',
      name: 'Shopping District',
      center: { lat: 40.7489, lng: -73.9680 },
      radius: 450,
      reports: reports.filter(r => r.zoneId === 'z3'),
      riskScore: 0,
      riskLevel: 'green',
      lastUpdated: new Date().toISOString(),
    },
    {
      id: 'z4',
      name: 'University District',
      center: { lat: 40.8075, lng: -73.9626 },
      radius: 550,
      reports: reports.filter(r => r.zoneId === 'z4'),
      riskScore: 0,
      riskLevel: 'green',
      lastUpdated: new Date().toISOString(),
    },
    {
      id: 'z5',
      name: 'Residential North',
      center: { lat: 40.7950, lng: -73.9750 },
      radius: 400,
      reports: [],
      riskScore: 0,
      riskLevel: 'green',
      lastUpdated: new Date().toISOString(),
    },
    {
      id: 'z6',
      name: 'Business District',
      center: { lat: 40.7614, lng: -73.9776 },
      radius: 500,
      reports: [],
      riskScore: 0,
      riskLevel: 'green',
      lastUpdated: new Date().toISOString(),
    },
  ];
  
  // Calculate risk scores and levels
  zones.forEach(zone => {
    zone.riskScore = calculateRiskScore(zone.reports);
    zone.riskLevel = getRiskLevel(zone.riskScore);
  });
  
  return zones;
};

// Export for use in other components
export const DUMMY_SAFETY_ZONES = generateDummySafetyZones();

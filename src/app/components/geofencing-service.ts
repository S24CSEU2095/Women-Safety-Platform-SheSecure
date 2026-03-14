// Geofencing Service for Zone Monitoring

import { SafetyZone, ZoneAlert, UserLocation } from './safety-zone-types';
import { getHighestRiskZone } from './safety-zone-utils';

type ZoneAlertCallback = (alert: ZoneAlert) => void;

export class GeofencingService {
  private currentZone: SafetyZone | null = null;
  private alertCallbacks: ZoneAlertCallback[] = [];

  /**
   * Update user location and check for zone changes
   */
  updateLocation(location: UserLocation, zones: SafetyZone[]): void {
    const highestRiskZone = getHighestRiskZone(location.lat, location.lng, zones);

    // Check if zone has changed
    if (this.currentZone?.id !== highestRiskZone?.id) {
      // Update current zone
      const previousZone = this.currentZone;
      this.currentZone = highestRiskZone;

      // Trigger alert for new zone
      if (highestRiskZone) {
        const alert = this.createZoneAlert(highestRiskZone, location);
        this.notifyAlertCallbacks(alert);
      }
    }
  }

  /**
   * Create a zone alert
   */
  private createZoneAlert(zone: SafetyZone, location: UserLocation): ZoneAlert {
    const messages = {
      red: `⚠️ CAUTION: This area has reported serious safety incidents recently. Stay alert!`,
      yellow: `⚠️ Notice: This area has reported some safety concerns. Please be cautious.`,
      green: `✓ This area is currently marked safe with no recent incidents.`,
    };

    return {
      id: Date.now().toString(),
      zoneId: zone.id,
      zoneName: zone.name,
      riskLevel: zone.riskLevel,
      message: messages[zone.riskLevel],
      timestamp: new Date().toISOString(),
      userLocation: {
        lat: location.lat,
        lng: location.lng,
      },
      notified: true,
    };
  }

  /**
   * Subscribe to zone alerts
   */
  onZoneAlert(callback: ZoneAlertCallback): () => void {
    this.alertCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      this.alertCallbacks = this.alertCallbacks.filter(cb => cb !== callback);
    };
  }

  /**
   * Notify all alert callbacks
   */
  private notifyAlertCallbacks(alert: ZoneAlert): void {
    this.alertCallbacks.forEach(callback => callback(alert));
  }

  /**
   * Trigger alert notification (vibration/sound)
   */
  triggerAlertNotification(riskLevel: string): void {
    // Vibration pattern based on risk level
    if ('vibrate' in navigator) {
      const patterns = {
        red: [200, 100, 200, 100, 200], // Strong vibration
        yellow: [100, 50, 100], // Medium vibration
        green: [50], // Gentle vibration
      };
      navigator.vibrate(patterns[riskLevel as keyof typeof patterns] || [50]);
    }

    // Play alert sound (optional - can be added later)
    // For now, we rely on toast notifications
  }

  /**
   * Get current zone
   */
  getCurrentZone(): SafetyZone | null {
    return this.currentZone;
  }
}

// Singleton instance
export const geofencingService = new GeofencingService();
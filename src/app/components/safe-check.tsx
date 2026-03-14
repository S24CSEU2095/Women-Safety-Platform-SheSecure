import { useState } from 'react';
import { Shield, Lock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';

interface SafeCheckProps {
  isOpen: boolean;
  onConfirm: (success: boolean) => void;
  onCancel: () => void;
}

export function SafeCheck({ isOpen, onConfirm, onCancel }: SafeCheckProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [useBiometric, setUseBiometric] = useState(false);

  // For demo purposes, the PIN is "1234"
  const DEMO_PIN = '1234';

  const handlePinSubmit = () => {
    if (pin === DEMO_PIN) {
      setError('');
      onConfirm(true);
      setPin('');
    } else {
      setError('Incorrect PIN. Try again.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleBiometric = async () => {
    setUseBiometric(true);
    
    // Check if Web Authentication API is available
    if (!window.PublicKeyCredential) {
      setError('Biometric authentication not supported on this device');
      setUseBiometric(false);
      return;
    }

    try {
      // Simulate biometric check
      // In production, this would use WebAuthn API
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Simulate success
      onConfirm(true);
      setUseBiometric(false);
    } catch (err) {
      setError('Biometric authentication failed');
      setUseBiometric(false);
    }
  };

  const handleQuickConfirm = () => {
    // Alternative: confirm without PIN (less secure but faster)
    onConfirm(true);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-500" />
            Confirm You're Safe
          </DialogTitle>
          <DialogDescription>
            To stop the SOS alert, please verify your identity
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* PIN Entry */}
          <div className="space-y-3">
            <Label htmlFor="pin">Enter Your Safety PIN</Label>
            <div className="flex gap-2">
              <Input
                id="pin"
                type="password"
                placeholder="Enter PIN (demo: 1234)"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handlePinSubmit()}
                maxLength={4}
                className={error ? 'border-red-500' : ''}
              />
              <Button onClick={handlePinSubmit} disabled={pin.length < 4}>
                <Lock className="h-4 w-4 mr-2" />
                Verify
              </Button>
            </div>
            {error && (
              <p className="text-sm text-red-500 flex items-center gap-2">
                <XCircle className="h-4 w-4" />
                {error}
              </p>
            )}
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-2 text-muted-foreground">
                Or use
              </span>
            </div>
          </div>

          {/* Biometric Option */}
          <Button
            onClick={handleBiometric}
            disabled={useBiometric}
            variant="outline"
            className="w-full"
          >
            {useBiometric ? (
              <>
                <div className="h-4 w-4 mr-2 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                🔐 Use Biometric (Face/Fingerprint)
              </>
            )}
          </Button>

          {/* Quick Confirm */}
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-3">
              In an emergency, you can confirm without verification:
            </p>
            <Button
              onClick={handleQuickConfirm}
              variant="secondary"
              className="w-full"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              I'm Safe - Quick Confirm
            </Button>
          </div>
        </div>

        <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
          <strong>Note:</strong> For demo purposes, the PIN is "1234". In production,
          you would set your own secure PIN during initial setup.
        </div>
      </DialogContent>
    </Dialog>
  );
}

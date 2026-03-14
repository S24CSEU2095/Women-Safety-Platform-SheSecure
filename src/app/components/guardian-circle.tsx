import { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Mail, Phone, MessageSquare } from 'lucide-react';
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
  DialogTrigger,
} from '@/app/components/ui/dialog';
import { Badge } from '@/app/components/ui/badge';

export interface Guardian {
  id: string;
  name: string;
  phone: string;
  email: string;
  relation: string;
}

interface GuardianCircleProps {
  onGuardiansChange?: (guardians: Guardian[]) => void;
}

export function GuardianCircle({ onGuardiansChange }: GuardianCircleProps) {
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newGuardian, setNewGuardian] = useState({
    name: '',
    phone: '',
    email: '',
    relation: '',
  });

  // Load guardians from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('guardians');
    if (stored) {
      const parsed = JSON.parse(stored);
      setGuardians(parsed);
      onGuardiansChange?.(parsed);
    }
  }, []);

  // Save guardians to localStorage
  const saveGuardians = (updatedGuardians: Guardian[]) => {
    localStorage.setItem('guardians', JSON.stringify(updatedGuardians));
    setGuardians(updatedGuardians);
    onGuardiansChange?.(updatedGuardians);
  };

  const addGuardian = () => {
    if (!newGuardian.name || !newGuardian.phone) {
      alert('Please fill in at least name and phone number');
      return;
    }

    if (guardians.length >= 5) {
      alert('Maximum 5 guardians allowed');
      return;
    }

    const guardian: Guardian = {
      id: Date.now().toString(),
      ...newGuardian,
    };

    saveGuardians([...guardians, guardian]);
    setNewGuardian({ name: '', phone: '', email: '', relation: '' });
    setIsDialogOpen(false);
  };

  const removeGuardian = (id: string) => {
    saveGuardians(guardians.filter((g) => g.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          <h2 className="text-xl font-semibold">Guardian Circle</h2>
          <Badge variant="secondary">{guardians.length}/5</Badge>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={guardians.length >= 5}>
              <Plus className="h-4 w-4 mr-2" />
              Add Guardian
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Trusted Guardian</DialogTitle>
              <DialogDescription>
                Add someone who can help you in emergency situations.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={newGuardian.name}
                  onChange={(e) =>
                    setNewGuardian({ ...newGuardian, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  placeholder="+1 234 567 8900"
                  value={newGuardian.phone}
                  onChange={(e) =>
                    setNewGuardian({ ...newGuardian, phone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={newGuardian.email}
                  onChange={(e) =>
                    setNewGuardian({ ...newGuardian, email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="relation">Relation</Label>
                <Input
                  id="relation"
                  placeholder="Parent, Friend, Roommate"
                  value={newGuardian.relation}
                  onChange={(e) =>
                    setNewGuardian({ ...newGuardian, relation: e.target.value })
                  }
                />
              </div>
              <Button onClick={addGuardian} className="w-full">
                Add Guardian
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Guardian List */}
      {guardians.length === 0 ? (
        <Card className="p-8 text-center">
          <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-2">No guardians added yet</p>
          <p className="text-sm text-muted-foreground">
            Add 3-5 trusted contacts who will be notified in emergencies
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {guardians.map((guardian) => (
            <Card key={guardian.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold">{guardian.name}</h3>
                    {guardian.relation && (
                      <Badge variant="outline">{guardian.relation}</Badge>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{guardian.phone}</span>
                    </div>
                    {guardian.email && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{guardian.email}</span>
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeGuardian(guardian.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {guardians.length > 0 && guardians.length < 3 && (
        <Card className="p-4 bg-yellow-50 dark:bg-yellow-950 border-yellow-200">
          <p className="text-sm text-yellow-900 dark:text-yellow-100">
            ⚠️ Add at least 3 guardians for better emergency coverage
          </p>
        </Card>
      )}
    </div>
  );
}

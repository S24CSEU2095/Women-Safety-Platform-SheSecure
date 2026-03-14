import { Shield, Users, AlertTriangle, Mic, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';

interface LandingPageProps {
  onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const features = [
    {
      icon: Shield,
      title: 'Instant SOS',
      description: 'Emergency? One tap is all it takes.',
      color: 'text-red-500',
    },
    {
      icon: Users,
      title: 'Guardian Circle',
      description: 'Instant alerts. Immediate action.',
      color: 'text-blue-500',
    },
    {
      icon: AlertTriangle,
      title: 'Smart Escalation',
      description: 'Escalation that doesn\'t stop until you\'re safe.',
      color: 'text-orange-500',
    },
    {
      icon: Mic,
      title: 'Auto Evidence',
      description: 'Help triggered. Location shared. Support activated.',
      color: 'text-purple-500',
    },
    {
      icon: Clock,
      title: 'Real-time Tracking',
      description: 'Your location. Shared only when it matters.',
      color: 'text-green-500',
    },
    {
      icon: CheckCircle,
      title: 'Safety Companion',
      description: 'Not just an app. A safety companion.',
      color: 'text-teal-500',
    },
  ];

  const howItWorks = [
    {
      step: '1',
      title: 'Trigger SOS',
      description: 'Press the emergency button or keyboard shortcut when you feel unsafe',
    },
    {
      step: '2',
      title: 'Alert Sent',
      description: 'Your guardian circle receives instant notification with your location',
    },
    {
      step: '3',
      title: 'Response Tracked',
      description: 'System tracks who responds and auto-escalates if needed',
    },
    {
      step: '4',
      title: 'Evidence Logged',
      description: 'Audio recording and incident details are automatically saved',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <Badge className="mb-4 bg-red-100 text-red-700 border-red-200 dark:bg-red-900 dark:text-red-100">
          Women Safety Platform
        </Badge>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text text-transparent">
          SheSecure
        </h1>
        <p className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4 max-w-3xl mx-auto leading-tight">
          Alone Never. Protected Always.
        </p>
        <p className="text-xl md:text-2xl text-muted-foreground mb-4 max-w-3xl mx-auto">
          When danger strikes, SheSecure responds.
        </p>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
          Press SOS. We handle the rest.
        </p>
        <Button
          onClick={onGetStarted}
          size="lg"
          className="bg-red-600 hover:bg-red-700 text-white text-lg px-8 py-6 h-auto"
        >
          <Shield className="h-5 w-5 mr-2" />
          Start Protection
        </Button>
      </div>

      {/* Features Grid */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Core Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} className="p-6 hover:shadow-lg transition-shadow">
              <feature.icon className={`h-10 w-10 mb-4 ${feature.color}`} />
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="max-w-6xl mx-auto px-4 py-16 bg-white dark:bg-gray-800 rounded-2xl my-8">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {howItWorks.map((item, index) => (
            <div key={item.step} className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
              {index < howItWorks.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-red-300 to-purple-300 -translate-x-1/2" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Why Different */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Card className="p-8 border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
          <h2 className="text-2xl font-bold mb-6 text-center">SheSecure Stands With You</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">Because Every Second Matters</h3>
                <p className="text-muted-foreground">
                  From alert to action — automatically. Real-time location. Real-time protection.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">Independence with Protection</h3>
                <p className="text-muted-foreground">
                  Freedom feels safer with SheSecure. Designed for her. Built to protect.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">Smart Tracking. Strong Protection.</h3>
                <p className="text-muted-foreground">
                  Escalation that doesn't stop until you're safe. Your safety is our mission.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Stay Safe?</h2>
        <p className="text-lg text-muted-foreground mb-8">
          Independence with protection. Set up in less than 2 minutes.
        </p>
        <Button
          onClick={onGetStarted}
          size="lg"
          className="bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-700 hover:to-purple-700 text-white text-lg px-8 py-6 h-auto"
        >
          Trigger SOS Now
        </Button>
      </div>

      {/* Footer */}
      <div className="border-t py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p className="mb-2">
            <strong>SheSecure</strong> - Women Safety Platform
          </p>
          <p>
            Designed for her. Built to protect. Your security is our priority.
          </p>
        </div>
      </div>
    </div>
  );
}
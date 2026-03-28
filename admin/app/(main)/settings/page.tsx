'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CreditCard, QrCode, Banknote, Smartphone, AlertTriangle, CheckCircle, Loader2, Info } from 'lucide-react';

const API_BASE = 'http://localhost:5000';

export default function SettingsPage() {
  const [settings, setSettings] = useState({ codEnabled: true, onlineEnabled: true });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [error, setError] = useState('');

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/settings/payment`);
      if (res.ok) setSettings(await res.json());
    } catch {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSettings(); }, []);

  const handleToggle = async (key: 'codEnabled' | 'onlineEnabled', value: boolean) => {
    const next = { ...settings, [key]: value };
    if (!next.codEnabled && !next.onlineEnabled) {
      setError('At least one payment method must remain enabled.');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setSettings(next);
    setSaving(true);
    setSaveMsg('');
    setError('');

    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`${API_BASE}/api/settings/payment`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        setSaveMsg('Settings saved successfully');
        setTimeout(() => setSaveMsg(''), 3000);
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save');
        setSettings((prev) => ({ ...prev, [key]: !value }));
      }
    } catch {
      setError('Network error. Please try again.');
      setSettings((prev) => ({ ...prev, [key]: !value }));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-[#2e7d32]" />
      </div>
    );
  }

  const paymentMethods = [
    {
      key: 'codEnabled' as const,
      title: 'Cash on Delivery',
      description: 'Customer pays in cash when the order arrives at their doorstep.',
      icon: Banknote,
      tag: 'COD',
      tagVariant: 'success' as const,
    },
    {
      key: 'onlineEnabled' as const,
      title: 'Online Payment (UPI / QR)',
      description: 'Customer scans the Krushiyuga Farm QR code and pays via PhonePe, GPay, Paytm, or BHIM.',
      icon: Smartphone,
      tag: 'UPI',
      tagVariant: 'default' as const,
    },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage payment methods and store configuration.</p>
      </div>

      {/* Success banner */}
      {saveMsg && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
          <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
          <p className="text-sm font-medium text-green-800">{saveMsg}</p>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
          <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      )}

      {/* Payment Methods Card */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8f5e9]">
              <CreditCard className="h-5 w-5 text-[#2e7d32]" />
            </div>
            <div>
              <CardTitle className="text-base">Payment Methods</CardTitle>
              <CardDescription>Enable or disable payment options shown at checkout</CardDescription>
            </div>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="p-0">
          {paymentMethods.map((method, idx) => {
            const isEnabled = settings[method.key];
            const Icon = method.icon;
            return (
              <div key={method.key}>
                <div className="flex items-center gap-4 px-6 py-5">
                  {/* Icon */}
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl flex-shrink-0 ${isEnabled ? 'bg-[#e8f5e9]' : 'bg-gray-100'}`}>
                    <Icon className={`h-6 w-6 ${isEnabled ? 'text-[#2e7d32]' : 'text-gray-400'}`} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-900">{method.title}</p>
                      <Badge variant={method.tagVariant} className="text-[10px] px-1.5 py-0">
                        {method.tag}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{method.description}</p>
                  </div>

                  {/* Status + Switch */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs font-semibold ${isEnabled ? 'text-green-600' : 'text-gray-400'}`}>
                      {isEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <Switch
                      checked={isEnabled}
                      onCheckedChange={(v) => handleToggle(method.key, v)}
                      disabled={saving}
                      aria-label={`Toggle ${method.title}`}
                    />
                  </div>
                </div>
                {idx < paymentMethods.length - 1 && <Separator />}
              </div>
            );
          })}
        </CardContent>

        <Separator />

        <CardFooter className="py-3 px-6">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Info className="h-3.5 w-3.5" />
            <span>Changes take effect immediately. At least one payment method must stay enabled.</span>
          </div>
        </CardFooter>
      </Card>

      {/* QR Code Card */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8f5e9]">
              <QrCode className="h-5 w-5 text-[#2e7d32]" />
            </div>
            <div>
              <CardTitle className="text-base">UPI QR Code</CardTitle>
              <CardDescription>This QR is shown to customers who choose online payment</CardDescription>
            </div>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="pt-6 flex flex-col items-center gap-4">
          <div className="rounded-2xl p-3 border-2 border-[#2e7d32]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/krushiyuga farm - QR Code image.png"
              alt="Krushiyuga Farm Payment QR Code"
              width={180}
              height={180}
              className="rounded-xl"
            />
          </div>
          <p className="text-sm text-gray-600 font-medium text-center">
            Krushiyuga Farm &bull; UPI Payment QR
          </p>
          <div className="text-xs text-gray-400 text-center leading-relaxed">
            To update the QR code, replace the file{' '}
            <code className="bg-gray-100 px-1.5 py-0.5 rounded text-[11px] font-mono">
              client/public/krushiyuga farm - QR Code image.png
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

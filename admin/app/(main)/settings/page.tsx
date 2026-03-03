'use client';

import { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5000';

function Toggle({ enabled, onChange, disabled }: { enabled: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!enabled)}
      disabled={disabled}
      className="relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none disabled:opacity-50"
      style={{ background: enabled ? '#2e7d32' : '#d1d5db' }}
      aria-checked={enabled}
      role="switch"
    >
      <span
        className="inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform"
        style={{ transform: enabled ? 'translateX(22px)' : 'translateX(2px)' }}
      />
    </button>
  );
}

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
    // Prevent disabling both at once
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
        setSettings((prev) => ({ ...prev, [key]: !value })); // rollback
      }
    } catch {
      setError('Network error. Please try again.');
      setSettings((prev) => ({ ...prev, [key]: !value })); // rollback
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const paymentMethods = [
    {
      key: 'codEnabled' as const,
      title: 'Cash on Delivery',
      description: 'Customer pays in cash when the order arrives at their doorstep.',
      icon: '💵',
      tag: 'COD',
      tagColor: '#16a34a',
      tagBg: '#f0fdf4',
    },
    {
      key: 'onlineEnabled' as const,
      title: 'Online Payment (UPI / QR)',
      description: 'Customer scans the Krushiyuga Farm QR code and pays via PhonePe, GPay, Paytm, or BHIM.',
      icon: '📱',
      tag: 'UPI',
      tagColor: '#1d4ed8',
      tagBg: '#eff6ff',
    },
  ];

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-dark font-heading">Settings</h1>
        <p className="text-gray-500 mt-1">Manage payment methods and store configuration.</p>
      </div>

      {/* Success / error banners */}
      {saveMsg && (
        <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <span className="text-green-600 text-lg">✓</span>
          <p className="text-sm font-semibold text-green-800">{saveMsg}</p>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
          <span className="text-red-500 text-lg">⚠️</span>
          <p className="text-sm font-semibold text-red-700">{error}</p>
        </div>
      )}

      {/* Payment Methods card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100" style={{ background: '#f9fafb' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
              <svg className="w-5 h-5" style={{ color: '#2e7d32' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-dark font-heading">Payment Methods</h2>
              <p className="text-xs text-gray-400">Enable or disable payment options shown at checkout</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-50">
          {paymentMethods.map((method) => {
            const isEnabled = settings[method.key];
            return (
              <div key={method.key} className="flex items-center gap-4 px-6 py-5">
                {/* Icon */}
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: isEnabled ? '#f0fdf4' : '#f3f4f6' }}>
                  {method.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-bold text-dark">{method.title}</p>
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded"
                      style={{ color: method.tagColor, background: method.tagBg }}>
                      {method.tag}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{method.description}</p>
                </div>

                {/* Status badge + toggle */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs font-semibold"
                    style={{ color: isEnabled ? '#16a34a' : '#9ca3af' }}>
                    {isEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                  <Toggle
                    enabled={isEnabled}
                    onChange={(v) => handleToggle(method.key, v)}
                    disabled={saving}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="px-6 py-3 border-t border-gray-100" style={{ background: '#f9fafb' }}>
          <p className="text-xs text-gray-400">
            ⚠️ Changes take effect immediately. At least one payment method must stay enabled.
          </p>
        </div>
      </div>

      {/* QR Code preview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100" style={{ background: '#f9fafb' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
              <svg className="w-5 h-5" style={{ color: '#2e7d32' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-dark font-heading">UPI QR Code</h2>
              <p className="text-xs text-gray-400">This QR is shown to customers who choose online payment</p>
            </div>
          </div>
        </div>
        <div className="p-6 flex flex-col items-center gap-4">
          <div className="rounded-2xl p-3" style={{ border: '2px solid #2e7d32' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/krushiyuga farm - QR Code image.png"
              alt="Krushiyuga Farm Payment QR Code"
              width={180}
              height={180}
              className="rounded-xl"
            />
          </div>
          <p className="text-sm text-gray-500 text-center">
            Krushiyuga Farm • UPI Payment QR
          </p>
          <div className="text-xs text-gray-400 text-center">
            To update the QR code, replace the file{' '}
            <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">
              client/public/krushiyuga farm - QR Code image.png
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}

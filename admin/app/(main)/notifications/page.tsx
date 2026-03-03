'use client';

import { useEffect, useState, useRef } from 'react';
import { FiBell, FiLink, FiSend, FiUsers, FiClock, FiCheckCircle, FiXCircle, FiImage, FiX, FiUpload } from 'react-icons/fi';
import Image from 'next/image';

const API_BASE = 'http://localhost:5000';

interface NotificationLog {
  _id: string;
  title: string;
  message: string;
  image?: string;
  targetAudience: string;
  sentCount: number;
  failedCount: number;
  sentAt: string;
}

export default function NotificationsPage() {
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    targetUrl: '',
    actionButton1: { title: '', url: '' },
    actionButton2: { title: '', url: '' },
  });

  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error'; message: string; sentCount?: number; failedCount?: number } | null>(null);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [history, setHistory] = useState<NotificationLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerUploading, setBannerUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSubscriberCount();
    fetchHistory();
  }, []);

  const fetchSubscriberCount = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notifications/subscribers/count`);
      if (res.ok) {
        const data = await res.json();
        setSubscriberCount(data.count);
      }
    } catch (err) {
      console.error('Error fetching subscriber count', err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notifications/history`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Error fetching history', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleActionButtonChange = (button: 'actionButton1' | 'actionButton2', field: 'title' | 'url', value: string) => {
    setFormData(prev => ({
      ...prev,
      [button]: { ...prev[button], [field]: value }
    }));
  };

  const handleBannerUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setBannerUploading(true);
    try {
      const fd = new FormData();
      fd.append('banner', file);
      const res = await fetch(`${API_BASE}/api/upload/notification-banner`, { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        setBannerUrl(data.url);
      } else {
        console.error('Banner upload error:', data.message);
        setResult({ type: 'error', message: data.message || 'Failed to upload banner' });
        setTimeout(() => setResult(null), 4000);
      }
    } catch (err) {
      console.error('Banner upload failed:', err);
      setResult({ type: 'error', message: 'Banner upload failed. Is the server running?' });
      setTimeout(() => setResult(null), 4000);
    } finally {
      setBannerUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleBannerUpload(file);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setResult(null);

    try {
      const actions = [formData.actionButton1, formData.actionButton2].filter(a => a.title);

      const res = await fetch(`${API_BASE}/api/notifications/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          message: formData.message,
          targetUrl: formData.targetUrl,
          targetAudience: 'All Subscribers',
          actions,
          image: bannerUrl,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setResult({
          type: 'success',
          message: `Notification sent to ${data.sentCount} subscriber${data.sentCount !== 1 ? 's' : ''}`,
          sentCount: data.sentCount,
          failedCount: data.failedCount,
        });
        // Reset form
        setFormData({ title: '', message: '', targetUrl: '', actionButton1: { title: '', url: '' }, actionButton2: { title: '', url: '' } });
        setBannerUrl('');
        // Refresh counts & history
        fetchSubscriberCount();
        fetchHistory();
      } else {
        setResult({ type: 'error', message: data.message || 'Failed to send notification' });
      }
    } catch {
      setResult({ type: 'error', message: 'Network error. Is the server running?' });
    } finally {
      setIsSending(false);
      setTimeout(() => setResult(null), 5000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-10 space-y-6">

      {/* Subscriber Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg flex items-center justify-center text-lg" style={{ background: '#eff6ff' }}>
            <FiUsers className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Subscribers</p>
            <p className="text-2xl font-bold text-gray-800">{subscriberCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg flex items-center justify-center text-lg" style={{ background: '#f0fdf4' }}>
            <FiBell className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Total Sent</p>
            <p className="text-2xl font-bold text-gray-800">{history.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg flex items-center justify-center text-lg" style={{ background: '#fefce8' }}>
            <FiClock className="w-5 h-5 text-yellow-500" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Last Sent</p>
            <p className="text-sm font-bold text-gray-800">
              {history.length > 0
                ? new Date(history[0].sentAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                : 'Never'}
            </p>
          </div>
        </div>
      </div>

      {/* Send Notification Form */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
            <FiSend className="w-4 h-4" style={{ color: '#2e7d32' }} />
            Send Push Notification
          </h2>
        </div>

        <form onSubmit={handleSend} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Notification Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Fresh Stock Available!"
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all placeholder-gray-400"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Message Body <span className="text-red-400">*</span>
            </label>
            <textarea
              placeholder="e.g. We just got fresh country chicken and eggs. Order now before stock runs out!"
              rows={3}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all placeholder-gray-400 resize-none"
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              required
            />
          </div>

          {/* Banner Image */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              <FiImage className="inline w-3 h-3 mr-1" />
              Banner Image <span className="text-gray-400 font-normal normal-case">(shown in the notification)</span>
            </label>

            {bannerUrl ? (
              <div className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <Image
                  src={bannerUrl}
                  alt="Banner preview"
                  width={600}
                  height={300}
                  className="w-full h-48 object-cover"
                  unoptimized
                />
                <button
                  type="button"
                  onClick={() => setBannerUrl('')}
                  className="absolute top-2 right-2 w-7 h-7 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md text-gray-500 hover:text-red-500 transition-colors"
                >
                  <FiX className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md flex items-center gap-1">
                  <FiCheckCircle className="w-3 h-3" /> Uploaded
                </div>
              </div>
            ) : (
              <div
                className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  isDragging ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                } ${bannerUploading ? 'opacity-60 pointer-events-none' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleBannerUpload(file);
                  }}
                />
                {bannerUploading ? (
                  <>
                    <div className="w-8 h-8 border-3 rounded-full animate-spin mb-2" style={{ borderColor: '#e5e7eb', borderTopColor: '#2e7d32' }} />
                    <span className="text-sm text-gray-500">Uploading…</span>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ background: '#f0fdf4' }}>
                      <FiUpload className="w-5 h-5" style={{ color: '#2e7d32' }} />
                    </div>
                    <span className="text-sm font-medium text-gray-600">Click to upload or drag & drop</span>
                    <span className="text-xs text-gray-400 mt-1">PNG, JPG up to 5 MB • Recommended: 1200×600</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Target URL */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              <FiLink className="inline w-3 h-3 mr-1" />
              Target URL <span className="text-gray-400 font-normal normal-case">(opens when notification is clicked)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. /products or https://krushiyugafarm.com/products"
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all placeholder-gray-400"
              value={formData.targetUrl}
              onChange={(e) => handleInputChange('targetUrl', e.target.value)}
            />
          </div>

          {/* Action Buttons */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Action Buttons <span className="text-gray-400 font-normal normal-case">(optional, max 2)</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['actionButton1', 'actionButton2'] as const).map((btn, i) => (
                <div key={btn} className="bg-gray-50 rounded-lg border border-gray-100 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center"
                      style={{ background: '#dcfce7', color: '#166534' }}>{i + 1}</span>
                    <span className="text-xs font-semibold text-gray-600">Button {i + 1}</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Button label"
                    className="w-full p-2 mb-2 bg-white border border-gray-200 rounded-md text-sm focus:outline-none focus:border-green-500"
                    value={formData[btn].title}
                    onChange={(e) => handleActionButtonChange(btn, 'title', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="URL e.g. /products"
                    className="w-full p-2 bg-white border border-gray-200 rounded-md text-sm focus:outline-none focus:border-green-500"
                    value={formData[btn].url}
                    onChange={(e) => handleActionButtonChange(btn, 'url', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-gray-400">
              Will be sent to <span className="font-bold text-gray-600">{subscriberCount}</span> subscriber{subscriberCount !== 1 ? 's' : ''}
            </p>
            <button
              type="submit"
              disabled={isSending || subscriberCount === 0}
              className="flex items-center gap-2 px-6 py-2.5 text-white text-sm font-bold rounded-lg transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: '#2e7d32' }}
            >
              <FiSend className={isSending ? 'animate-pulse' : ''} />
              {isSending ? 'Sending...' : 'Send Notification'}
            </button>
          </div>
        </form>
      </div>

      {/* Result Toast */}
      {result && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 ${
          result.type === 'success'
            ? 'bg-green-50 border-green-200 text-green-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {result.type === 'success' ? <FiCheckCircle className="w-5 h-5 flex-shrink-0" /> : <FiXCircle className="w-5 h-5 flex-shrink-0" />}
          <div>
            <p className="font-semibold text-sm">{result.message}</p>
            {result.failedCount !== undefined && result.failedCount > 0 && (
              <p className="text-xs mt-0.5 opacity-80">{result.failedCount} failed (stale subscriptions cleaned up)</p>
            )}
          </div>
        </div>
      )}

      {/* Notification History */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Notification History</h2>
        </div>

        {loadingHistory ? (
          <div className="p-10 text-center text-gray-400 text-sm">Loading history…</div>
        ) : history.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-3xl mb-2">📭</p>
            <p className="text-sm text-gray-400">No notifications sent yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr style={{ background: '#fafafa' }} className="border-b border-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Message</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">Sent</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">Failed</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {history.map((notif) => (
                  <tr key={notif._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3.5 text-sm font-semibold text-gray-800 max-w-[180px] truncate">
                      <div className="flex items-center gap-2">
                        {notif.image && (
                          <div className="w-8 h-8 rounded overflow-hidden flex-shrink-0 border border-gray-100">
                            <Image src={notif.image} alt="" width={32} height={32} className="w-full h-full object-cover" unoptimized />
                          </div>
                        )}
                        <span className="truncate">{notif.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-sm text-gray-500 max-w-[250px] truncate">{notif.message}</td>
                    <td className="px-6 py-3.5 text-center">
                      <span className="text-xs font-bold px-2 py-1 rounded-md" style={{ background: '#dcfce7', color: '#166534' }}>
                        {notif.sentCount}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      {notif.failedCount > 0 ? (
                        <span className="text-xs font-bold px-2 py-1 rounded-md bg-red-50 text-red-600">{notif.failedCount}</span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-gray-400">
                      {new Date(notif.sentAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

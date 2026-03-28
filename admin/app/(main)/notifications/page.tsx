'use client';

import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import {
  Bell, Send, Users, Clock, CheckCircle2, XCircle,
  Upload, X, Link as LinkIcon, ImageIcon, Loader2,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000';

interface NotificationLog {
  _id: string; title: string; message: string; image?: string;
  targetAudience: string; sentCount: number; failedCount: number; sentAt: string;
}

export default function NotificationsPage() {
  const [formData, setFormData] = useState({
    title: '', message: '', targetUrl: '',
    actionButton1: { title: '', url: '' }, actionButton2: { title: '', url: '' },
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

  useEffect(() => { fetchSubscriberCount(); fetchHistory(); }, []);

  const fetchSubscriberCount = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notifications/subscribers/count`);
      if (res.ok) { const data = await res.json(); setSubscriberCount(data.count); }
    } catch (err) { console.error('Error fetching subscriber count', err); }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notifications/history`);
      if (res.ok) { setHistory(await res.json()); }
    } catch (err) { console.error('Error fetching history', err); }
    finally { setLoadingHistory(false); }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleActionButtonChange = (button: 'actionButton1' | 'actionButton2', field: 'title' | 'url', value: string) => {
    setFormData(prev => ({ ...prev, [button]: { ...prev[button], [field]: value } }));
  };

  const handleBannerUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setBannerUploading(true);
    try {
      const fd = new FormData();
      fd.append('banner', file);
      const res = await fetch(`${API_BASE}/api/upload/notification-banner`, { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) { setBannerUrl(data.url); }
      else { setResult({ type: 'error', message: data.message || 'Failed to upload banner' }); setTimeout(() => setResult(null), 4000); }
    } catch {
      setResult({ type: 'error', message: 'Banner upload failed.' }); setTimeout(() => setResult(null), 4000);
    } finally { setBannerUploading(false); }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleBannerUpload(file);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSending(true); setResult(null);
    try {
      const actions = [formData.actionButton1, formData.actionButton2].filter(a => a.title);
      const res = await fetch(`${API_BASE}/api/notifications/send`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: formData.title, message: formData.message, targetUrl: formData.targetUrl, targetAudience: 'All Subscribers', actions, image: bannerUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult({ type: 'success', message: `Notification sent to ${data.sentCount} subscriber${data.sentCount !== 1 ? 's' : ''}`, sentCount: data.sentCount, failedCount: data.failedCount });
        setFormData({ title: '', message: '', targetUrl: '', actionButton1: { title: '', url: '' }, actionButton2: { title: '', url: '' } });
        setBannerUrl(''); fetchSubscriberCount(); fetchHistory();
      } else { setResult({ type: 'error', message: data.message || 'Failed to send' }); }
    } catch { setResult({ type: 'error', message: 'Network error.' }); }
    finally { setIsSending(false); setTimeout(() => setResult(null), 5000); }
  };

  const statCards = [
    { label: 'Subscribers', value: subscriberCount, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-l-blue-500' },
    { label: 'Total Sent', value: history.length, icon: Bell, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-l-emerald-500' },
    { label: 'Last Sent', value: history.length > 0 ? new Date(history[0].sentAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-l-amber-500', isText: true },
  ];

  return (
    <div className="max-w-5xl mx-auto pb-10 space-y-6 animate-fade-in">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className={`border-l-4 ${stat.border} hover:shadow-md transition-shadow`}>
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{stat.label}</p>
                  <p className={`font-bold text-gray-800 ${stat.isText ? 'text-sm' : 'text-2xl'}`}>{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Send Notification Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Send className="w-4 h-4 text-[#2e7d32]" /> Send Push Notification
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSend} className="space-y-5">
            <div>
              <Label>Notification Title <span className="text-red-400">*</span></Label>
              <Input className="mt-1.5" placeholder="e.g. Fresh Stock Available!" value={formData.title} onChange={(e) => handleInputChange('title', e.target.value)} required />
            </div>
            <div>
              <Label>Message Body <span className="text-red-400">*</span></Label>
              <Textarea className="mt-1.5" rows={3} placeholder="e.g. We just got fresh country chicken and eggs!" value={formData.message} onChange={(e) => handleInputChange('message', e.target.value)} required />
            </div>

            {/* Banner Image */}
            <div>
              <Label className="flex items-center gap-1.5"><ImageIcon className="w-3.5 h-3.5" /> Banner Image <span className="text-gray-400 font-normal text-xs ml-1">(shown in notification)</span></Label>
              {bannerUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-50 mt-1.5">
                  <Image src={bannerUrl} alt="Banner preview" width={600} height={300} className="w-full h-48 object-cover" unoptimized />
                  <Button type="button" variant="secondary" size="icon" className="absolute top-2 right-2 rounded-full shadow-md h-7 w-7" onClick={() => setBannerUrl('')}>
                    <X className="w-4 h-4" />
                  </Button>
                  <Badge variant="success" className="absolute bottom-2 left-2"><CheckCircle2 className="w-3 h-3 mr-1" /> Uploaded</Badge>
                </div>
              ) : (
                <div
                  className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all mt-1.5 ${isDragging ? 'border-[#2e7d32] bg-green-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'} ${bannerUploading ? 'opacity-60 pointer-events-none' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleBannerUpload(file); }} />
                  {bannerUploading ? (
                    <><Loader2 className="w-8 h-8 animate-spin text-[#2e7d32] mb-2" /><span className="text-sm text-gray-500">Uploading…</span></>
                  ) : (
                    <><div className="w-10 h-10 rounded-lg flex items-center justify-center bg-green-50 mb-2"><Upload className="w-5 h-5 text-[#2e7d32]" /></div>
                    <span className="text-sm font-medium text-gray-600">Click to upload or drag & drop</span>
                    <span className="text-xs text-gray-400 mt-1">PNG, JPG up to 5 MB • Recommended: 1200×600</span></>
                  )}
                </div>
              )}
            </div>

            {/* Target URL */}
            <div>
              <Label className="flex items-center gap-1.5"><LinkIcon className="w-3.5 h-3.5" /> Target URL <span className="text-gray-400 font-normal text-xs ml-1">(opens when clicked)</span></Label>
              <Input className="mt-1.5" placeholder="e.g. /products or https://krushiyugafarm.com/products" value={formData.targetUrl} onChange={(e) => handleInputChange('targetUrl', e.target.value)} />
            </div>

            {/* Action Buttons */}
            <div>
              <Label>Action Buttons <span className="text-gray-400 font-normal text-xs ml-1">(optional, max 2)</span></Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {(['actionButton1', 'actionButton2'] as const).map((btn, i) => (
                  <Card key={btn} className="bg-gray-50/50">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="success" className="h-5 w-5 p-0 flex items-center justify-center text-[10px]">{i + 1}</Badge>
                        <span className="text-xs font-semibold text-gray-600">Button {i + 1}</span>
                      </div>
                      <Input placeholder="Button label" value={formData[btn].title} onChange={(e) => handleActionButtonChange(btn, 'title', e.target.value)} className="bg-white" />
                      <Input placeholder="URL e.g. /products" value={formData[btn].url} onChange={(e) => handleActionButtonChange(btn, 'url', e.target.value)} className="bg-white" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-gray-400">
                Will be sent to <span className="font-bold text-gray-600">{subscriberCount}</span> subscriber{subscriberCount !== 1 ? 's' : ''}
              </p>
              <Button type="submit" disabled={isSending || subscriberCount === 0} className="bg-[#2e7d32] hover:bg-[#256b29]">
                <Send className={`w-4 h-4 mr-1.5 ${isSending ? 'animate-pulse' : ''}`} />
                {isSending ? 'Sending…' : 'Send Notification'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Result Toast */}
      {result && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 ${result.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          {result.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <XCircle className="w-5 h-5 flex-shrink-0" />}
          <div>
            <p className="font-semibold text-sm">{result.message}</p>
            {result.failedCount !== undefined && result.failedCount > 0 && (
              <p className="text-xs mt-0.5 opacity-80">{result.failedCount} failed (stale subscriptions cleaned up)</p>
            )}
          </div>
        </div>
      )}

      {/* Notification History */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base font-bold">Notification History</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {loadingHistory ? (
            <div className="p-10 text-center text-gray-400 text-sm">Loading history…</div>
          ) : history.length === 0 ? (
            <div className="p-10 text-center">
              <Bell className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">No notifications sent yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-50/80 border-y border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Message</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Sent</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Failed</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((notif) => (
                    <tr key={notif._id} className="hover:bg-gray-50/80 transition-colors border-b border-gray-50 last:border-0">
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
                        <Badge variant="success">{notif.sentCount}</Badge>
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        {notif.failedCount > 0 ? <Badge variant="destructive">{notif.failedCount}</Badge> : <span className="text-xs text-gray-300">—</span>}
                      </td>
                      <td className="px-6 py-3.5 text-right text-xs text-gray-400">
                        {new Date(notif.sentAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

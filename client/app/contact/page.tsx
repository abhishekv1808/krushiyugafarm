'use client';

import { useState } from 'react';
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock, FaFacebookF, FaInstagram, FaWhatsapp } from 'react-icons/fa';

export default function ContactPage() {
  const [formState, setFormState] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    // Simulate send
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setSubmitted(true);
  };

  const contactItems = [
    {
      icon: <FaMapMarkerAlt className="w-5 h-5" />,
      label: 'Farm Address',
      lines: ['Sy No 28/4, Basavanna Temple,', 'Madhure Main Road, Totagere,', 'Bengaluru 562123, Karnataka, India'],
      href: 'https://maps.google.com/?q=Totagere,Bengaluru',
      linkLabel: 'Get Directions →',
    },
    {
      icon: <FaPhoneAlt className="w-5 h-5" />,
      label: 'Call Us',
      lines: ['+91 99000 77948'],
      href: 'tel:+919900077948',
      linkLabel: 'Call now →',
    },
    {
      icon: <FaEnvelope className="w-5 h-5" />,
      label: 'Email Us',
      lines: ['krusiyugafarm@gmail.com'],
      href: 'mailto:krusiyugafarm@gmail.com',
      linkLabel: 'Send email →',
    },
    {
      icon: <FaClock className="w-5 h-5" />,
      label: 'Working Hours',
      lines: ['Monday – Saturday', '9:00 AM – 6:00 PM IST'],
      href: null,
      linkLabel: null,
    },
  ];

  const subjects = ['General Inquiry', 'Product Question', 'Delivery Issue', 'Bulk Order', 'Other'];

  return (
    <div className="bg-gray-50 min-h-screen font-sans">

      {/* ── Hero Banner ── */}
      <div className="relative py-20 px-4 text-center" style={{ background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #388e3c 100%)' }}>
        {/* decorative blobs */}
        <div className="absolute top-0 left-0 w-48 h-48 rounded-full" style={{ background: 'rgba(255,255,255,0.07)', transform: 'translate(-30%, -30%)' }} />
        <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full" style={{ background: 'rgba(255,255,255,0.07)', transform: 'translate(30%, 30%)' }} />
        <div className="absolute top-8 right-1/4 w-24 h-24 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }} />

        <div className="relative z-10">
          <span className="inline-block text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4"
            style={{ background: 'rgba(255,255,255,0.15)', color: '#a5d6a7' }}>
            🌿 We&apos;re Here to Help
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 font-heading">Get in Touch</h1>
          <p className="text-green-100 max-w-xl mx-auto text-lg leading-relaxed">
            Have questions about our farm-fresh products or delivery?<br className="hidden sm:block" /> We&apos;d love to hear from you.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20">

        {/* ── Contact Cards Row ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {contactItems.map((item) => (
            <div key={item.label}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 text-white transition-transform group-hover:scale-110"
                style={{ background: 'linear-gradient(135deg, #2e7d32, #66bb6a)' }}>
                {item.icon}
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">{item.label}</p>
              {item.lines.map((line, i) => (
                <p key={i} className="text-sm text-gray-700 leading-snug">{line}</p>
              ))}
              {item.href && item.linkLabel && (
                <a href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-xs font-semibold text-primary hover:underline">
                  {item.linkLabel}
                </a>
              )}
            </div>
          ))}
        </div>

        {/* ── Main Grid: Form + Info ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* ── Message Form (wider) ── */}
          <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center gap-3 mb-7">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: '#e8f5e9' }}>
                <FaEnvelope className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-dark font-heading leading-tight">Send us a Message</h2>
                <p className="text-xs text-gray-400">We typically reply within 24 hours</p>
              </div>
            </div>

            {submitted ? (
              <div className="flex flex-col items-center py-14 text-center gap-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl"
                  style={{ background: 'linear-gradient(135deg, #2e7d32, #66bb6a)' }}>
                  ✓
                </div>
                <h3 className="text-lg font-bold text-dark font-heading">Message Sent!</h3>
                <p className="text-gray-500 text-sm max-w-xs">
                  Thank you for reaching out. Our team will get back to you within 24 hours.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setFormState({ name: '', email: '', phone: '', subject: '', message: '' }); }}
                  className="mt-2 text-sm font-semibold text-primary hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name <span className="text-red-400">*</span></label>
                    <input
                      required
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="Abhishek V"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary focus:bg-white transition-colors"
                    />
                  </div>
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address <span className="text-red-400">*</span></label>
                    <input
                      required
                      type="email"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary focus:bg-white transition-colors"
                    />
                  </div>
                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary focus:bg-white transition-colors"
                    />
                  </div>
                  {/* Subject */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject</label>
                    <select
                      value={formState.subject}
                      onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-primary focus:bg-white transition-colors"
                    >
                      <option value="">Select a topic…</option>
                      {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message <span className="text-red-400">*</span></label>
                  <textarea
                    required
                    rows={5}
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    placeholder="Tell us how we can help…"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-primary focus:bg-white transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full flex items-center justify-center gap-2 text-white font-bold py-3 rounded-xl transition-all active:scale-95 disabled:opacity-70"
                  style={{ background: 'linear-gradient(135deg, #2e7d32 0%, #43a047 100%)', boxShadow: '0 4px 14px rgba(46,125,50,0.35)' }}
                >
                  {sending ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Sending…
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* ── Right sidebar ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* WhatsApp CTA */}
            <a
              href="https://wa.me/919900077948"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-5 rounded-2xl border border-green-100 hover:shadow-md transition-all group"
              style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' }}
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform"
                style={{ background: '#25D366' }}>
                <FaWhatsapp className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-dark text-sm">Chat on WhatsApp</p>
                <p className="text-xs text-gray-500 mt-0.5">Quick replies, Mon–Sat 9am–6pm</p>
              </div>
              <svg className="w-4 h-4 text-gray-400 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>

            {/* Social Media */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-sm font-bold text-dark mb-4 uppercase tracking-widest">Follow Us</h3>
              <div className="flex gap-3">
                {[
                  { href: 'https://www.facebook.com/krushiyugafarm/', icon: <FaFacebookF className="w-4 h-4" />, label: 'Facebook', color: '#1877F2' },
                  { href: 'https://www.instagram.com/krushiyugafarm/', icon: <FaInstagram className="w-4 h-4" />, label: 'Instagram', color: '#E1306C' },
                  { href: 'https://wa.me/919900077948', icon: <FaWhatsapp className="w-4 h-4" />, label: 'WhatsApp', color: '#25D366' },
                ].map(({ href, icon, label, color }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                    className="flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border border-gray-100 hover:shadow-sm transition-all"
                    style={{ '--hover-color': color } as React.CSSProperties}
                    onMouseEnter={(e) => (e.currentTarget.style.background = `${color}15`)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                  >
                    <span style={{ color }}>{icon}</span>
                    <span className="text-xs text-gray-500 font-medium">{label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Map embed */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <p className="text-sm font-bold text-dark flex items-center gap-2">
                  <FaMapMarkerAlt className="text-primary" /> Find Us on the Map
                </p>
              </div>
              <iframe
                title="Krushiyuga Farm Location"
                width="100%"
                height="220"
                style={{ border: 0, display: 'block' }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps/embed/v1/place?key=AIzaSyB6EnSxDry51YcDTeeqc0JHTOs_gB9qaXk&q=Totagere,Bengaluru,Karnataka,India&zoom=14"
              />
              <div className="p-3 text-center">
                <a
                  href="https://maps.google.com/?q=Totagere,Bengaluru"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

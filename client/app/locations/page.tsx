'use client';

import { FaMapMarkerAlt, FaPhoneAlt, FaDirections } from 'react-icons/fa';
import { HiOutlineOfficeBuilding } from 'react-icons/hi';
import { GiChicken, GiFarmTractor } from 'react-icons/gi';

const locations = [
  {
    name: 'Krushiyuga Farm Office',
    icon: <HiOutlineOfficeBuilding className="w-7 h-7" />,
    borderColor: '#2e7d32',
    iconBg: '#e8f5e9',
    iconColor: '#2e7d32',
    address: [
      'Sy No 28/4, Basavanna Temple,',
      'Madhure Main Road, Totagere, Dasanapura hobli',
      'Bengaluru, Karnataka 562123',
    ],
    phone: '+91 9900077948',
    mapQuery: 'Sy+No+28/4+Basavanna+Temple+Madhure+Main+Road+Totagere+Bengaluru+562123',
  },
  {
    name: 'Krushiyuga Farm Totagere',
    icon: <GiChicken className="w-7 h-7" />,
    borderColor: '#f9a825',
    iconBg: '#fff8e1',
    iconColor: '#f9a825',
    address: [
      'Sy No 111, Kangovi Road,',
      'Madhure Main Road, Totagere, Dasanapura hobli',
      'Near BGS PU College,',
      'Bengaluru, Karnataka 562123',
    ],
    phone: '+91 9900077948',
    mapQuery: 'Sy+No+111+Kangovi+Road+Totagere+Dasanapura+Bengaluru+562123',
  },
  {
    name: 'Krushiyuga Farm Sira',
    icon: <GiFarmTractor className="w-7 h-7" />,
    borderColor: '#6D4C41',
    iconBg: '#efebe9',
    iconColor: '#6D4C41',
    address: [
      'Sy No.360/3, Boovanahalli,',
      'Sira, Tumakuru,',
      'Karnataka 572137',
    ],
    phone: '+91 9900077948',
    mapQuery: 'Boovanahalli+Sira+Tumakuru+Karnataka+572137',
  },
];

export default function LocationsPage() {
  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      {/* ── Hero Banner ── */}
      <div
        className="relative py-20 px-4 text-center overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #388e3c 100%)',
        }}
      >
        {/* decorative blobs */}
        <div
          className="absolute top-0 left-0 w-48 h-48 rounded-full"
          style={{ background: 'rgba(255,255,255,0.07)', transform: 'translate(-30%, -30%)' }}
        />
        <div
          className="absolute bottom-0 right-0 w-64 h-64 rounded-full"
          style={{ background: 'rgba(255,255,255,0.07)', transform: 'translate(30%, 30%)' }}
        />
        <div
          className="absolute top-8 right-1/4 w-24 h-24 rounded-full"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        />

        <div className="relative z-10">
          <span
            className="inline-block text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4"
            style={{ background: 'rgba(255,255,255,0.15)', color: '#a5d6a7' }}
          >
            📍 Visit Us
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 font-heading">
            Our Locations
          </h1>
          <p className="text-green-100 max-w-xl mx-auto text-lg leading-relaxed">
            Visit us at our office or our farms.
            <br className="hidden sm:block" />
            We are always happy to welcome you!
          </p>
        </div>
      </div>

      {/* ── Location Cards ── */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {locations.map((loc) => (
            <div
              key={loc.name}
              className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group"
              style={{ borderTop: `4px solid ${loc.borderColor}` }}
            >
              <div className="p-7">
                {/* Icon */}
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                  style={{ background: loc.iconBg, color: loc.iconColor }}
                >
                  {loc.icon}
                </div>

                {/* Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-4">{loc.name}</h3>

                {/* Address */}
                <div className="flex gap-3 mb-5">
                  <FaMapMarkerAlt
                    className="w-4 h-4 mt-0.5 flex-shrink-0"
                    style={{ color: loc.borderColor }}
                  />
                  <div>
                    {loc.address.map((line, i) => (
                      <p key={i} className="text-sm text-gray-600 leading-relaxed">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-3 mb-6">
                  <FaPhoneAlt
                    className="w-4 h-4 flex-shrink-0"
                    style={{ color: loc.borderColor }}
                  />
                  <a
                    href={`tel:${loc.phone.replace(/\s/g, '')}`}
                    className="text-sm font-medium text-gray-700 hover:text-primary transition-colors"
                  >
                    {loc.phone}
                  </a>
                </div>

                {/* Get Directions Button */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${loc.mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl border-2 transition-all duration-200 hover:shadow-md"
                  style={{
                    borderColor: loc.borderColor,
                    color: loc.borderColor,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = loc.borderColor;
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = loc.borderColor;
                  }}
                >
                  <FaDirections className="w-4 h-4" />
                  Get Directions
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* ── Embedded Map ── */}
        <div className="mt-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 font-heading">Find Us on the Map</h2>
            <p className="text-gray-500 mt-2">Our main farm is located near Totagere, Bengaluru</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <iframe
              title="Krushiyuga Farm Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.5!2d77.38!3d13.08!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTPCsDA0JzQ4LjAiTiA3N8KwMjInNDguMCJF!5e0!3m2!1sen!2sin!4v1700000000000"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full"
            />
          </div>
        </div>

        {/* ── Quick Contact CTA ── */}
        <div
          className="mt-16 rounded-2xl p-10 text-center"
          style={{
            background: 'linear-gradient(135deg, #1b5e20, #2e7d32)',
          }}
        >
          <h3 className="text-2xl font-bold text-white mb-3 font-heading">
            Want to visit us?
          </h3>
          <p className="text-green-100 max-w-lg mx-auto mb-6">
            Give us a call before visiting so we can prepare a warm welcome for you.
            We&apos;re open Monday to Saturday, 9 AM – 6 PM.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="tel:+919900077948"
              className="inline-flex items-center gap-2 bg-white text-primary font-bold px-6 py-3 rounded-xl hover:bg-green-50 transition-colors shadow-md"
            >
              <FaPhoneAlt className="w-4 h-4" />
              Call +91 9900077948
            </a>
            <a
              href="https://wa.me/919900077948"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-transparent border-2 border-white text-white font-bold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

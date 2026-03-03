"use client";

import { useState } from "react";

export default function SubscribeForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(
    null,
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage({ text: "Please enter a valid email address.", ok: false });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/subscribe`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email }),
        },
      );
      const data = await res.json();
      if (res.ok) {
        setMessage({
          text:
            data.message ||
            "🎉 You're subscribed! Welcome to the Krushiyuga family.",
          ok: true,
        });
        setName("");
        setEmail("");
      } else {
        setMessage({
          text: data.message || "Subscription failed. Please try again.",
          ok: false,
        });
      }
    } catch {
      setMessage({ text: "Network error. Please try again later.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="bg-white rounded-2xl shadow-xl border border-green-100 w-full max-w-2xl mx-auto overflow-hidden"
    >
      {/* Top accent bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-green-400 via-primary to-green-700" />

      <div className="p-8 md:p-10">
        <div className="flex flex-col sm:flex-row gap-4 mb-5">
          {/* Name */}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Your Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ravi Kumar"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-sm text-dark placeholder-gray-400 transition"
            />
          </div>
          {/* Email */}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Email Address <span className="text-red-400">*</span>
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              type="email"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-sm text-dark placeholder-gray-400 transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: loading ? "#4caf50" : "#2E7D32",
            color: "#fff",
          }}
          className="w-full py-3.5 rounded-xl font-bold text-base tracking-wide shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Subscribing…
            </>
          ) : (
            <>📬 Subscribe for Free Updates</>
          )}
        </button>

        {message && (
          <div
            className={`mt-4 px-4 py-3 rounded-xl text-sm font-medium text-center ${
              message.ok
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-600 border border-red-200"
            }`}
          >
            {message.text}
          </div>
        )}

        <p className="mt-4 text-center text-xs text-gray-400">
          🔒 No spam, ever. Unsubscribe anytime.
        </p>
      </div>
    </form>
  );
}

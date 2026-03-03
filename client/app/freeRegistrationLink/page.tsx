"use client";

import { useState, useEffect } from "react";
import Button from "@/components/ui/Button";

export default function FreeDayRegistration() {
  const [formData, setFormData] = useState({
    name: "",
    gender: "",
    email: "",
    mobile: "",
    visitorType: "Family",
    members: 1,
    location: "",
    farmLocation: "Krushiyuga Farm Office",
  });

  const [slots, setSlots] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch available slots
    const fetchSlots = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/freeday/slots`,
        );
        if (res.ok) {
          const data = await res.json();
          setSlots(data.available);
        } else {
          setSlots(25); // fallback if server returned non-OK
        }
      } catch {
        // Server not reachable — silently fall back to default slot count
        setSlots(25);
      }
    };

    fetchSlots();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/freeday/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        },
      );

      if (res.ok) {
        setSubmitted(true);
      } else {
        const data = await res.json();
        setError(data.message || "Something went wrong. Please try again.");
      }
    } catch {
      setError("Failed to submit. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const remainingSlots = slots !== null ? slots : 25;
  const progressPercentage = ((25 - remainingSlots) / 25) * 100;

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-xl border border-gray-100 text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
            <span className="text-3xl">🎉</span>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Registration Successful!
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            We can&apos;t wait to see you this Sunday at Krushiyuga Farm. Check your
            email for details.
          </p>
          <div className="mt-6">
            <Button onClick={() => (window.location.href = "/")}>
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-3 sm:px-6 lg:px-8 sm:py-12">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 lg:text-5xl font-heading mb-3 sm:mb-4">
            <span className="text-primary">Free Day</span> at Krushiyuga Farm
          </h1>
          <p className="mt-2 text-lg sm:text-xl text-gray-600">
            Experience the farm life. Watch our happy hens, see how eggs are
            stored, and enjoy nature.
          </p>
        </div>

        {/* FOMO Section */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg border border-primary/20 overflow-hidden mb-6 sm:mb-8 transform transition-all hover:scale-[1.01]">
          <div className="bg-primary/10 px-4 py-3 sm:px-6 sm:py-4 border-b border-primary/10 flex justify-between items-center gap-2">
            <span className="font-bold text-primary text-sm sm:text-base flex items-center gap-2">
              📅 This Sunday
            </span>
            <span className="text-red-500 font-bold text-sm sm:text-base animate-pulse">
              🔥 Filling Fast!
            </span>
          </div>
          <div className="p-4 sm:p-6 md:p-8">
            <div className="flex justify-between items-end mb-2">
              <span className="text-gray-600 font-medium text-sm sm:text-base">
                Slots Reserved
              </span>
              <span className="text-lg font-bold text-gray-900">
                {25 - remainingSlots} / 25
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 sm:h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-400 to-primary h-3 sm:h-4 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <p className="text-right text-sm text-gray-500 mt-2">
              Only{" "}
              <span className="font-bold text-red-500">{remainingSlots}</span>{" "}
              spots left!
            </p>
          </div>
        </div>

        {/* Form Section */}
        <div className="bg-white py-6 px-4 shadow-lg rounded-xl sm:rounded-2xl sm:px-10 border border-gray-100">
          <form className="mb-0 space-y-5 sm:space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-y-5 sm:gap-y-6 gap-x-4 sm:grid-cols-2">
              {/* Name */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:ring-0 outline-none text-base sm:text-sm"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              {/* Email */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:ring-0 outline-none text-base sm:text-sm"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              {/* Mobile */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="mobile"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Mobile Number
                </label>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:ring-0 outline-none text-base sm:text-sm"
                  placeholder="9876543210"
                  value={formData.mobile}
                  onChange={handleChange}
                />
              </div>

              {/* Gender */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="gender"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 focus:ring-0 outline-none text-base sm:text-sm"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Visitor Type */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="visitorType"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Visiting As
                </label>
                <select
                  id="visitorType"
                  name="visitorType"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 focus:ring-0 outline-none cursor-pointer text-base sm:text-sm"
                  value={formData.visitorType}
                  onChange={handleChange}
                >
                  <option value="Family">Family</option>
                  <option value="Friends">Friends</option>
                </select>
              </div>

              {/* Total Members */}
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="members"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Total Members
                </label>
                <input
                  id="members"
                  name="members"
                  type="number"
                  min="1"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:ring-0 outline-none text-base sm:text-sm"
                  value={formData.members}
                  onChange={handleChange}
                />
              </div>

              {/* Location (City/Area) */}
              <div className="col-span-1 sm:col-span-2 bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="location"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Your Location (City/Area)
                </label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:ring-0 outline-none text-base sm:text-sm"
                  placeholder="e.g. Rajajinagar, Bangalore"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              {/* Farm Selection */}
              <div className="col-span-1 sm:col-span-2 bg-gray-50 p-3 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <label
                  htmlFor="farmLocation"
                  className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1"
                >
                  Select Farm to Visit
                </label>
                <select
                  id="farmLocation"
                  name="farmLocation"
                  required
                  className="block w-full px-1 border-0 bg-transparent text-gray-900 focus:ring-0 outline-none cursor-pointer text-base sm:text-sm"
                  value={formData.farmLocation}
                  onChange={handleChange}
                >
                  <option value="Krushiyuga Farm Office">
                    Krushiyuga Farm Office
                  </option>
                  <option value="Krushiyuga Farm Totagere">
                    Krushiyuga Farm Totagere
                  </option>
                  <option value="Krushiyuga Farm Sira">
                    Krushiyuga Farm Sira
                  </option>
                </select>
              </div>
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <div className="flex">
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      {error}
                    </h3>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl sm:rounded-full shadow-lg text-lg font-bold text-white hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all transform active:scale-95"
                disabled={loading}
              >
                {loading ? "Registering..." : "Confirm My Spot 🎟️"}
              </Button>
            </div>

            <p className="text-center text-xs text-gray-500 mt-4">
              By registering, you agree to our visitor guidelines. We look
              forward to hosting you!
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

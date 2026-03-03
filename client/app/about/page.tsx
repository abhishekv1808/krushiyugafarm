import Image from 'next/image';

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Banner */}
      <div className="bg-earth/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-dark mb-4 font-heading">Our Story</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Bringing the goodness of traditional farming back to your table.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="aspect-video bg-gray-200 rounded-xl overflow-hidden flex items-center justify-center text-6xl">
              🚜
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-dark mb-6">Rooted in Tradition</h2>
            <p className="text-gray-600 mb-4 leading-relaxed">
              Krushiyuga Farm was started with a simple mission: to provide authentic, chemical-free country chicken and eggs to families who care about what they eat.
            </p>
            <p className="text-gray-600 mb-4 leading-relaxed">
              Located in the serene rural landscapes of Karnataka, our farm follows traditional free-range methods. Our hens are not kept in cages; they roam freely, feed on natural grains and greens, and live a stress-free life.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We believe that healthy birds produce healthy food. That's why we say no to antibiotics, growth promoters, and artificial feed. When you buy from Krushiyuga, you are buying 100% natural.
            </p>
          </div>
        </div>

        <div className="mt-20">
          <h2 className="text-3xl font-bold text-dark mb-12 text-center">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="text-4xl mb-4">🌿</div>
              <h3 className="text-xl font-bold mb-2">100% Natural</h3>
              <p className="text-gray-600">No chemicals, no antibiotics, just pure nature.</p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="text-4xl mb-4">❤️</div>
              <h3 className="text-xl font-bold mb-2">Animal Welfare</h3>
              <p className="text-gray-600">Our birds live happy, free-range lives under the sun.</p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="text-4xl mb-4">🤝</div>
              <h3 className="text-xl font-bold mb-2">Trust & Transparency</h3>
              <p className="text-gray-600">Know exactly where your food comes from.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

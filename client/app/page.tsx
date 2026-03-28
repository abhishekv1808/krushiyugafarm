import Link from "next/link";
import Image from "next/image";
import Button from "@/components/ui/Button";
import Icon from "@/components/icons/Icon";
import SubscribeForm from "@/components/SubscribeForm";
import FeaturedProducts from "@/components/FeaturedProducts";

export default function Home() {
  return (
    <div className="flex flex-col pb-0">
      {/* Hero Section — Video Background */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
        {/* Background Video */}
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src="/videos/Chickens_roaming_on_202603231022.mp4"
          autoPlay
          muted
          loop
          playsInline
        />

        {/* Layered overlay: dark top & bottom, lighter in middle so video reads well */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/75" />
        {/* Subtle green tint to tie in brand color */}
        <div className="absolute inset-0 bg-[#1b5e20]/20" />

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white py-32">
          {/* Badge */}
          <span className="inline-flex items-center gap-2 py-1.5 px-5 rounded-full bg-white/10 text-white font-semibold text-sm mb-8 tracking-widest uppercase backdrop-blur-sm border border-white/20">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            100% Free-Range &amp; Organic
          </span>

          {/* Headline */}
          <h1 className="text-5xl md:text-6xl lg:text-[5.5rem] font-extrabold mb-6 leading-[1.06] font-heading drop-shadow-lg">
            Where Happy Hens
            <br />
            <span className="text-yellow-400 relative inline-block">
              Roam Free
              <svg
                className="absolute -bottom-2 left-0 w-full h-3 text-yellow-400/70"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
              >
                <path d="M0 8 Q50 0 100 6 T200 4" stroke="currentColor" strokeWidth="3" fill="none" />
              </svg>
            </span>
          </h1>

          {/* Sub-headline */}
          <p className="text-lg md:text-xl text-white/80 mb-10 leading-relaxed max-w-2xl mx-auto">
            Our chickens graze freely on open pastures — raised naturally, without antibiotics
            or chemicals. Pure farm eggs collected daily and delivered straight to your kitchen.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
            <Link href="/products">
              <Button
                size="lg"
                className="px-10 py-4 text-lg rounded-full shadow-lg shadow-green-900/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                Shop Now
              </Button>
            </Link>
            <Link href="/about">
              <button className="inline-flex items-center justify-center px-10 py-4 text-lg font-semibold rounded-full border-2 border-white text-white hover:bg-white hover:text-green-800 transition-all duration-300">
                Know More
              </button>
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-6 justify-center flex-wrap">
            {["Free Delivery", "No Chemicals", "Farm Fresh", "Daily Collection"].map((badge) => (
              <div key={badge} className="flex items-center gap-2 text-sm text-white/75">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-500/70 backdrop-blur-sm text-white text-xs font-bold border border-green-400/50">
                  ✓
                </span>
                {badge}
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-white/50 animate-bounce">
          <span className="text-[10px] tracking-widest uppercase">Scroll</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* Why Krushiyuga Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-primary text-xs font-bold uppercase tracking-widest mb-3">
              Our Promise
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-4 font-heading">
              Why Choose Krushiyuga?
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">
              We are committed to providing the healthiest and most natural
              poultry products.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Free-Range Hens",
                description: "Our hens roam freely in open pastures, ensuring natural growth and happier birds.",
                icon: "hen",
                color: "from-yellow-100 to-yellow-50",
                border: "border-yellow-200",
              },
              {
                title: "Natural Feed",
                description: "Fed with organic grains and greens. No antibiotics, hormones, or artificial growth promoters.",
                icon: "leaf",
                color: "from-green-100 to-green-50",
                border: "border-green-200",
              },
              {
                title: "Fresh Daily",
                description: "Eggs are collected daily and delivered fresh to ensure maximum nutrition and taste.",
                icon: "egg",
                color: "from-amber-100 to-amber-50",
                border: "border-amber-200",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className={`bg-white p-8 rounded-2xl border ${feature.border} hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center group`}
              >
                <div className="mb-5 flex items-center justify-center">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon name={feature.icon} className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-dark mb-3 font-heading">
                  {feature.title}
                </h3>
                <p className="text-gray-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Preview Section */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-primary text-xs font-bold uppercase tracking-widest mb-3">
                Shop
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-2 font-heading">
                Our Products
              </h2>
              <p className="text-gray-500 text-lg">Fresh from the farm, delivered to your door</p>
            </div>
            <Link
              href="/products"
              className="text-primary font-semibold hover:text-green-800 hidden sm:flex items-center gap-1 group transition-colors"
            >
              View All
              <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
            </Link>
          </div>

          <FeaturedProducts />
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-200 via-primary/20 to-yellow-200" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-primary text-xs font-bold uppercase tracking-widest mb-3">
              Easy Process
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-4 font-heading">
              How It Works
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">
              Simple, transparent steps from farm to your table.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[16.67%] right-[16.67%] h-0.5 bg-gradient-to-r from-green-200 via-green-300 to-green-200 z-0" />

            {[
              { emoji: "🛒", title: "Place Your Order", desc: "Select products and checkout in a few taps.", step: 1 },
              { emoji: "🥚", title: "We Collect Fresh", desc: "Eggs are handpicked from free-range hens each morning.", step: 2 },
              { emoji: "🚚", title: "Delivered to You", desc: "Fast, reliable delivery — straight to your doorstep.", step: 3 },
            ].map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-white border-4 border-green-100 flex items-center justify-center text-4xl mb-6 shadow-md relative">
                  {step.emoji}
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center shadow-sm">
                    {step.step}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6 text-center w-full border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                  <h3 className="text-lg font-bold text-dark mb-2 font-heading">{step.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden bg-gradient-to-br from-green-800 via-primary to-green-700 rounded-3xl p-10 md:p-16 text-center text-white shadow-2xl">
            <div className="absolute -top-16 -left-16 w-56 h-56 bg-white/5 rounded-full" />
            <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-white/5 rounded-full" />
            <div className="absolute top-10 right-12 w-24 h-24 bg-yellow-400/15 rounded-full blur-sm" />
            <div className="absolute bottom-10 left-12 w-16 h-16 bg-green-300/20 rounded-full blur-sm" />
            <div className="relative z-10">
              <span className="inline-block mb-5 px-5 py-2 rounded-full bg-white/15 text-white text-sm font-semibold tracking-wide uppercase backdrop-blur-sm border border-white/10">
                🚚 Free delivery on first order
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold mb-4 leading-tight font-heading">
                Ready to taste the difference?
              </h2>
              <p className="text-green-100 text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
                Order now and get fresh country eggs delivered to your doorstep.
                Healthy, natural, and delicious.
              </p>
              <Link href="/order">
                <button
                  style={{ backgroundColor: "#fff", color: "#2E7D32" }}
                  className="inline-flex items-center gap-2 px-10 py-4 rounded-full text-lg font-bold shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                >
                  🛒 Place Your Order
                  <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Farm-to-Table Story */}
      <section className="py-20 bg-gradient-to-b from-white to-green-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6 order-2 lg:order-1">
            <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-primary text-xs font-bold uppercase tracking-widest">
              🌿 Our Story
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-dark leading-tight font-heading">
              Our Farm-to-Table Promise
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              We raise our hens with care, feed them natural grains, and collect
              eggs daily. No antibiotics, no shortcuts — just pure, nutritious
              eggs that taste like home.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/about">
                <Button size="lg" className="rounded-full px-6 py-3">
                  Learn Our Story
                </Button>
              </Link>
              <Link href="/freeRegistrationLink">
                <Button variant="outline" size="lg" className="rounded-full px-6 py-3">
                  Visit the Farm
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-8 flex-wrap">
              {[
                { value: "25+", label: "Years of Farming" },
                { value: "100%", label: "Natural Feed" },
                { value: "500+", label: "Happy Customers" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl font-extrabold text-primary">{stat.value}</div>
                  <div className="text-sm text-gray-500 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative order-1 lg:order-2">
            <div className="rounded-3xl overflow-hidden shadow-2xl shadow-green-900/10 border border-green-100">
              <Image
                src="/farm.svg"
                alt="Krushiyuga Farm"
                className="w-full h-80 lg:h-96 object-cover"
                width={1200}
                height={800}
              />
            </div>
            <div className="absolute -bottom-5 left-6 bg-white rounded-xl py-3 px-5 shadow-lg border border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Icon name="egg" className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-gray-500">Fresh Eggs</div>
                <div className="font-bold text-sm text-dark">Collected daily</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-primary text-xs font-bold uppercase tracking-widest mb-3">
              Nutrition
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-4 font-heading">
              Why Choose Country Eggs
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Packed with natural goodness for your whole family.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: "muscle", title: "High Protein", desc: "Naturally rich in essential nutrients.", color: "from-red-100 to-red-50", border: "border-red-200" },
              { icon: "brain", title: "Brain Health", desc: "Choline and omega-3 for cognitive support.", color: "from-teal-100 to-teal-50", border: "border-teal-200" },
              { icon: "leaf", title: "Ethically Raised", desc: "Free-range hens with humane care.", color: "from-green-100 to-green-50", border: "border-green-200" },
              { icon: "shield", title: "No Chemicals", desc: "No antibiotics, hormones, or preservatives.", color: "from-blue-100 to-blue-50", border: "border-blue-200" },
            ].map((b, i) => (
              <div
                key={i}
                className={`bg-white p-7 rounded-2xl hover:shadow-lg transition-all duration-300 border ${b.border} text-center group hover:-translate-y-1`}
              >
                <div className="mb-4 flex items-center justify-center">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${b.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon name={b.icon} className="w-7 h-7" />
                  </div>
                </div>
                <h3 className="font-bold mb-2 text-dark">{b.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-[#0f1f0f] relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-green-900/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-yellow-900/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 border bg-yellow-400/10 text-yellow-400 border-yellow-400/20">
              &#9733; Customer Reviews
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4 font-heading">
              What Our Customers Say
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto text-lg">
              Trusted by hundreds of families across Karnataka.
            </p>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Card 1 */}
            <div className="relative rounded-2xl p-7 flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1 border bg-white/5 border-white/10">
              <span className="absolute top-5 right-6 text-7xl leading-none font-serif select-none text-white/5">&ldquo;</span>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, k) => (
                  <svg key={k} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-base leading-relaxed flex-1 text-gray-300">
                &ldquo;The eggs are so fresh and tasty! My kids love them and I feel good knowing they&apos;re chemical-free.&rdquo;
              </p>
              <div className="h-px bg-white/10" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 bg-gradient-to-br from-green-700 to-green-900">AS</div>
                <div>
                  <div className="font-semibold text-sm text-gray-100">Amit S.</div>
                  <div className="text-xs text-gray-500">Parent &amp; Customer</div>
                </div>
              </div>
            </div>

            {/* Card 2 — Featured */}
            <div className="relative rounded-2xl p-7 flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1 bg-[#2e7d32] scale-[1.03] shadow-2xl ring-1 ring-green-400/30">
              <span className="absolute top-5 right-6 text-7xl leading-none font-serif select-none text-white/10">&ldquo;</span>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, k) => (
                  <svg key={k} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-base leading-relaxed flex-1 text-white/90">
                &ldquo;Super fast delivery and amazing quality. I switched from store eggs and will never go back!&rdquo;
              </p>
              <div className="h-px bg-white/20" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 bg-gradient-to-br from-amber-700 to-amber-900">PR</div>
                <div>
                  <div className="font-semibold text-sm text-white">Priya R.</div>
                  <div className="text-xs text-green-100">Regular Customer</div>
                </div>
                <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-white px-2 py-0.5 rounded-full bg-white/20">
                  Top Review
                </span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="relative rounded-2xl p-7 flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1 border bg-white/5 border-white/10">
              <span className="absolute top-5 right-6 text-7xl leading-none font-serif select-none text-white/5">&ldquo;</span>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, k) => (
                  <svg key={k} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-base leading-relaxed flex-1 text-gray-300">
                &ldquo;As a nutritionist, I recommend Krushiyuga eggs to all my clients. The difference is real.&rdquo;
              </p>
              <div className="h-px bg-white/10" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 bg-gradient-to-br from-teal-700 to-teal-900">DM</div>
                <div>
                  <div className="font-semibold text-sm text-gray-100">Dr. Mehta</div>
                  <div className="text-xs text-gray-500">Nutritionist</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom stat bar */}
          <div className="mt-14 grid grid-cols-3 rounded-2xl overflow-hidden border border-white/10">
            <div className="flex flex-col items-center py-6 px-4 text-center border-r border-white/10">
              <span className="text-2xl md:text-3xl font-extrabold text-white">500+</span>
              <span className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Happy Customers</span>
            </div>
            <div className="flex flex-col items-center py-6 px-4 text-center border-r border-white/10">
              <span className="text-2xl md:text-3xl font-extrabold text-white">4.9 / 5</span>
              <span className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Average Rating</span>
            </div>
            <div className="flex flex-col items-center py-6 px-4 text-center">
              <span className="text-2xl md:text-3xl font-extrabold text-white">100%</span>
              <span className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Would Recommend</span>
            </div>
          </div>
        </div>
      </section>

      {/* Subscribe Form Section */}
      <section className="py-20 bg-gradient-to-br from-green-50 via-white to-yellow-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-primary text-xs font-bold uppercase tracking-widest mb-3">
              📬 Newsletter
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-3 font-heading">
              Get Farm-Fresh Updates
            </h2>
            <p className="text-gray-500 text-lg">
              Be the first to know about seasonal offers, new produce &
              early-bird discounts.
            </p>
          </div>
          <SubscribeForm />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-primary text-xs font-bold uppercase tracking-widest mb-3">
              FAQ
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-4 font-heading">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-500">
              Quick answers to common questions about our products.
            </p>
          </div>
          <div className="space-y-4">
            {[
              { q: "Are your eggs really organic?", a: "Our hens are fed natural grains and raised free-range; we do not use antibiotics or hormones." },
              { q: "How soon will I get my order?", a: "Most orders are delivered within 24 hours of collection to preserve freshness." },
              { q: "Do you offer subscriptions?", a: "Yes — we offer recurring deliveries. Contact us to set up a plan that suits you." },
              { q: "Where do you deliver?", a: "We currently deliver across Bangalore, Tumkur, and surrounding areas. Contact us for specific location availability." },
            ].map((faq, i) => (
              <details
                key={i}
                className="group bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden transition-all hover:border-green-200"
              >
                <summary className="cursor-pointer list-none font-semibold text-dark flex justify-between items-center p-5">
                  <span className="pr-4">{faq.q}</span>
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 text-primary flex items-center justify-center text-lg font-bold group-open:rotate-45 transition-transform duration-300">
                    +
                  </span>
                </summary>
                <div className="px-5 pb-5 text-gray-600 leading-relaxed border-t border-gray-100 pt-4">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

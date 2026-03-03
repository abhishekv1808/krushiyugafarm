import Link from 'next/link';
import { FaFacebookF, FaTwitter, FaPinterestP, FaInstagram } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-[#00382B] text-white pt-16 pb-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-6 font-heading tracking-wide">SIGN UP TO NEWSLETTER</h2>
          <div className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-4 mb-4">
            <input 
              type="email" 
              placeholder="Email" 
              className="flex-grow bg-white text-gray-800 px-6 py-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#5c8a3c]"
            />
            <button className="bg-[#5c8a3c] hover:bg-[#4a7030] text-white px-10 py-3 font-semibold rounded-sm transition-colors uppercase tracking-wider text-sm">
              Subscribe
            </button>
          </div>
          <p className="text-gray-400 text-sm">To get the latest news from us please subscribe your email.</p>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {/* Contact Us */}
          <div>
            <h3 className="text-lg font-bold mb-6 font-heading uppercase tracking-wider">Contact Us</h3>
            <ul className="space-y-4 text-sm text-gray-300">
              <li className="flex items-start gap-3">
                <span className="text-[#5c8a3c] mt-1">📍</span>
                <span>
                  Sy No 28/4, Basavanna Temple,<br />
                  Madhure Main Road, Totagere,<br />
                  Bengaluru 562123, Karnataka, India
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-[#5c8a3c]">📞</span>
                <a href="tel:+919900077948" className="hover:text-white transition-colors">+91 99000 77948</a>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-[#5c8a3c]">✉️</span>
                <a href="mailto:krusiyugafarm@gmail.com" className="hover:text-white transition-colors">krusiyugafarm@gmail.com</a>
              </li>
            </ul>
            <div className="flex gap-4 mt-6">
              <a href="https://www.facebook.com/krushiyugafarm/" target="_blank" rel="noopener noreferrer" className="bg-white text-[#00382B] p-2 rounded-full hover:bg-[#5c8a3c] hover:text-white transition-colors"><FaFacebookF /></a>
              <a href="#" className="bg-white text-[#00382B] p-2 rounded-full hover:bg-[#5c8a3c] hover:text-white transition-colors"><FaTwitter /></a>
              <a href="#" className="bg-white text-[#00382B] p-2 rounded-full hover:bg-[#5c8a3c] hover:text-white transition-colors"><FaPinterestP /></a>
              <a href="https://www.instagram.com/krushiyugafarm/" target="_blank" rel="noopener noreferrer" className="bg-white text-[#00382B] p-2 rounded-full hover:bg-[#5c8a3c] hover:text-white transition-colors"><FaInstagram /></a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-lg font-bold mb-6 font-heading uppercase tracking-wider">Products</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li><Link href="/products/chicken" className="hover:text-white transition-colors">Country Chicken</Link></li>
              <li><Link href="/products/eggs" className="hover:text-white transition-colors">Fresh Country Eggs</Link></li>
              <li><Link href="/products/manure" className="hover:text-white transition-colors">Organic Manure</Link></li>
              <li><Link href="/products/vegetables" className="hover:text-white transition-colors">Farm Vegetables</Link></li>
              <li><Link href="/products" className="hover:text-white transition-colors">All Products</Link></li>
            </ul>
          </div>

          {/* Service */}
          <div>
            <h3 className="text-lg font-bold mb-6 font-heading uppercase tracking-wider">Service</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/information" className="hover:text-white transition-colors">Information</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy & Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Extra */}
          <div>
            <h3 className="text-lg font-bold mb-6 font-heading uppercase tracking-wider">Extra</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li><Link href="/search" className="hover:text-white transition-colors">Search</Link></li>
              <li><Link href="/news" className="hover:text-white transition-colors">Farm News</Link></li>
              <li><Link href="/collections" className="hover:text-white transition-colors">All Collections</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Links */}
        <div className="border-t border-white/10 pt-8 pb-8 text-center">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-gray-300 uppercase tracking-wide mb-8">
            <Link href="#" className="hover:text-white">Country Chicken</Link> |
            <Link href="#" className="hover:text-white">Brown Eggs</Link> |
            <Link href="#" className="hover:text-white">White Eggs</Link> |
            <Link href="#" className="hover:text-white">Organic Manure</Link> |
            <Link href="#" className="hover:text-white">Fresh Vegetables</Link> |
            <Link href="#" className="hover:text-white">Farm Stay</Link> |
            <Link href="#" className="hover:text-white">Natural Farming</Link> |
            <Link href="#" className="hover:text-white">Healthy Living</Link> |
            <Link href="#" className="hover:text-white">Sustainable Agriculture</Link>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-400">
            <p>&copy; {new Date().getFullYear()}, freshgo-webibazaar Powered by Shopify</p>
            <div className="flex gap-2">
               {/* Payment Icons Placeholders */}
               <div className="bg-white px-2 py-1 rounded text-black font-bold text-[10px]">VISA</div>
               <div className="bg-white px-2 py-1 rounded text-black font-bold text-[10px]">MC</div>
               <div className="bg-white px-2 py-1 rounded text-black font-bold text-[10px]">AMEX</div>
               <div className="bg-white px-2 py-1 rounded text-black font-bold text-[10px]">PAYPAL</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

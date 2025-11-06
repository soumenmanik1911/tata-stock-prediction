import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-green-200/70 via-blue-200/70 to-purple-200/70 backdrop-blur-sm border-t border-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="text-2xl">🌱</div>
              <span className="text-lg font-semibold text-gray-900">Crop Seeding</span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              AI-powered crop recommendation system using advanced machine learning to help farmers make informed decisions.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Quick Links</h3>
            <div className="space-y-2">
              <Link href="#home" className="block text-gray-600 hover:text-gray-900 text-sm transition-colors">
                Home
              </Link>
              <Link href="#about" className="block text-gray-600 hover:text-gray-900 text-sm transition-colors">
                About
              </Link>
              <Link href="#contact" className="block text-gray-600 hover:text-gray-900 text-sm transition-colors">
                Contact
              </Link>
            </div>
          </div>

          {/* Contact & Legal */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Contact & Legal</h3>
            <div className="space-y-2">
              <p className="text-gray-600 text-sm">
                <span className="block">Email: support@cropseeding.com</span>
                <span className="block">Phone: +1 (555) 123-4567</span>
              </p>
              <div className="space-y-1">
                <Link href="/privacy" className="block text-gray-600 hover:text-gray-900 text-sm transition-colors">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="block text-gray-600 hover:text-gray-900 text-sm transition-colors">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-200 mt-8 pt-8 text-center">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Crop Seeding Recommendation System. All rights reserved.
          </p>
          <p className="text-gray-400 text-xs mt-2">
            Powered by Machine Learning • Built with Next.js & Flask
          </p>
        </div>
      </div>
    </footer>
  );
}
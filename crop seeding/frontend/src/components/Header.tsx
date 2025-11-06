'use client';

import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { getCurrentUser, signOut } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LogOut, User } from 'lucide-react';

export default function Header() {
  const { currentTheme } = useTheme();
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const checkUser = () => {
      setUser(getCurrentUser());
    };

    checkUser();

    // Listen for storage changes (login/logout from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_user') {
        checkUser();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Custom event for same-tab updates
    const handleAuthChange = () => {
      checkUser();
    };

    window.addEventListener('authChange', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    // Dispatch custom event to notify other components
    window.dispatchEvent(new CustomEvent('authChange'));
    router.push('/login');
  };

  return (
    <header className="bg-gradient-to-r from-green-200/90 via-blue-200/90 to-purple-200/90 backdrop-blur-sm shadow-sm border-b border-gray-300" style={{ borderBottomColor: currentTheme.primary + '50' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="text-3xl" style={{ color: currentTheme.primary }}>🌱</div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Crop Seeding</h1>
              <p className="text-sm text-gray-600">Recommendation System</p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden md:flex space-x-8">
            <Link href="/" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              Home
            </Link>
            {user ? (
              <>
                <Link href="/analytics" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
                  Analytics
                </Link>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <User className="h-4 w-4" />
                    <span className="text-sm font-medium">{user.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <Link href="/login" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
                Login
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              className="text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500 p-2"
              aria-label="Open navigation menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
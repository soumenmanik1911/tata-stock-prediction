// Simple authentication utilities for demo purposes
// In a real application, this would integrate with a proper authentication service

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Mock user database
const MOCK_USERS: Record<string, User & { password: string }> = {
  'admin@cropseeding.com': {
    id: '1',
    email: 'admin@cropseeding.com',
    name: 'Admin User',
    role: 'admin',
    password: 'admin123',
    avatar: '👨‍💼'
  },
  'user@cropseeding.com': {
    id: '2',
    email: 'user@cropseeding.com',
    name: 'Regular User',
    role: 'user',
    password: 'user123',
    avatar: '👤'
  }
};

// Demo authentication - accepts any email/password combination
export async function signIn(email: string, password: string): Promise<User> {
  // Simulate API delay for realistic UX
  await new Promise(resolve => setTimeout(resolve, 800));

  // Accept any email/password combination for demo purposes
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error('Please enter a valid email address');
  }

  // Create demo user from email
  const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  const user: User = {
    id: Date.now().toString(),
    email: email.toLowerCase(),
    name: name || 'Demo User',
    role: 'admin', // Give all demo users admin access
    avatar: '👤'
  };

  // Store in localStorage for persistence
  localStorage.setItem('auth_user', JSON.stringify(user));

  // Dispatch custom event to notify components of auth change
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('authChange'));
  }

  return user;
}

export async function signOut(): Promise<void> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  localStorage.removeItem('auth_user');

  // Dispatch custom event to notify components of auth change
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('authChange'));
  }
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem('auth_user');
  return stored ? JSON.parse(stored) : null;
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}

export function hasRole(role: 'admin' | 'user'): boolean {
  const user = getCurrentUser();
  return user?.role === role;
}

export function requireAuth(): User {
  const user = getCurrentUser();
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}

export function requireAdmin(): User {
  const user = requireAuth();
  if (user.role !== 'admin') {
    throw new Error('Admin access required');
  }
  return user;
}
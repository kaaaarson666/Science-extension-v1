import React, { useState, useEffect } from 'react';
import { Translation } from '../types';
import { Zap, UserCircle2, Mail, Lock, User } from 'lucide-react';

import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

interface LoginProps {
  t: Translation;
  onLogin: (method: 'guest' | 'google' | 'email', userData?: any) => void;
}

const Login: React.FC<LoginProps> = ({ t, onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Google SVG Icon
  const GoogleIcon = () => (
    <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );

  const handleGoogleLogin = async () => {
    if (isLoading) return;
    try {
      setIsLoading(true);
      setError('');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      onLogin('google', {
        email: result.user.email,
        name: result.user.displayName,
        picture: result.user.photoURL,
        uid: result.user.uid
      });
    } catch (error: any) {
      console.error('Firebase Auth error:', error);
      if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
        setError(error.message || 'Failed to sign in with Google');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (isRegistering) {
      if (!name) {
        setError('Please enter your name');
        return;
      }
      // Simulate registration
      const users = JSON.parse(localStorage.getItem('science_ext_users') || '{}');
      if (users[email]) {
        setError('User already exists');
        return;
      }
      users[email] = { email, password, name };
      localStorage.setItem('science_ext_users', JSON.stringify(users));
      onLogin('email', { email, name });
    } else {
      // Simulate login
      const users = JSON.parse(localStorage.getItem('science_ext_users') || '{}');
      const user = users[email];
      if (!user || user.password !== password) {
        setError('Invalid email or password');
        return;
      }
      onLogin('email', { email: user.email, name: user.name });
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        onLogin('google', event.data.user);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onLogin]);

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4 font-sans text-[#f0fdf4]">
      <div className="w-full max-w-md">
        <div className="bg-[#111827] border border-white/10 rounded-2xl shadow-xl p-8 md:p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-[#0a1a0f] border border-[#4ade80]/20 mb-6">
              <Zap className="text-[#4ade80] w-8 h-8" fill="currentColor" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight mb-2">Energy Analyzer</h1>
            <p className="text-[#9ca3af] text-sm">{isRegistering ? 'Create an account to continue' : 'Sign in to your account'}</p>
          </div>

          <div className="space-y-6">
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {error && (
                <div className="bg-[#f59e0b]/10 border border-[#f59e0b]/30 text-[#f59e0b] px-4 py-3 rounded-lg text-sm text-center">
                  {error}
                </div>
              )}
              
              {isRegistering && (
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af] w-5 h-5" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#0d1117] border border-white/10 text-[#f0fdf4] px-12 py-3.5 rounded-xl outline-none focus:border-[#4ade80]/50 transition-colors text-sm"
                    placeholder="Full Name"
                  />
                </div>
              )}
              
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af] w-5 h-5" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0d1117] border border-white/10 text-[#f0fdf4] px-12 py-3.5 rounded-xl outline-none focus:border-[#4ade80]/50 transition-colors text-sm"
                  placeholder="Email Address"
                />
              </div>
              
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af] w-5 h-5" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0d1117] border border-white/10 text-[#f0fdf4] px-12 py-3.5 rounded-xl outline-none focus:border-[#4ade80]/50 transition-colors text-sm"
                  placeholder="Password"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#4ade80] hover:bg-[#22c55e] text-[#0a1a0f] font-medium py-3.5 rounded-xl transition-colors text-sm"
              >
                {isRegistering ? 'Register' : 'Sign In'}
              </button>
            </form>

            <div className="text-center">
              <button 
                onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                className="text-[#9ca3af] hover:text-[#f0fdf4] text-sm transition-colors"
              >
                {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Register"}
              </button>
            </div>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-[#9ca3af] text-xs font-medium uppercase tracking-wider">Or continue with</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            {/* Google Login Button */}
            <button 
              onClick={handleGoogleLogin}
              className="w-full bg-[#0d1117] hover:bg-[#1f2937] border border-white/10 text-[#f0fdf4] font-medium py-3.5 rounded-xl transition-colors flex items-center justify-center text-sm"
            >
              <GoogleIcon />
              <span>{t.googleLogin}</span>
            </button>
          </div>

          <div className="mt-8 text-center border-t border-white/10 pt-6">
            <button 
              onClick={() => onLogin('guest')}
              className="group text-[#9ca3af] hover:text-[#4ade80] transition-colors flex items-center justify-center w-full gap-2 text-sm font-medium"
            >
              <UserCircle2 size={18} className="group-hover:scale-110 transition-transform" />
              {t.guestLogin}
            </button>
          </div>
        </div>
        
        <p className="mt-8 text-center text-[#9ca3af] text-xs">
          Secure • Data-Driven • Efficient
        </p>
      </div>
    </div>
  );
};

export default Login;
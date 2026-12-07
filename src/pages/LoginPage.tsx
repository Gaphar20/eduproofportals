import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/common/Header';
import { Footer } from '../components/common/Footer';
import {
  GraduationCap,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  User,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, registerWithEmail, navigateTo } = useApp();
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [email, setEmail] = useState('credentials@web3bridge.com');
  const [password, setPassword] = useState('Web3BridgeDemo2026!');
  const [displayName, setDisplayName] = useState('Web3Bridge Administrator');
  const [rememberMe, setRememberMe] = useState(true);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      if (isSignUpMode) {
        await registerWithEmail(email, password, displayName);
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication error. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setErrorMessage(err.message || 'Google sign-in was not completed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      await login();
    } catch (err: any) {
      setErrorMessage(err.message || 'Demo login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff]">
      <Header />

      <main className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6">
        <div className="max-w-md w-full">
          {/* Card Container */}
          <div className="bg-white border border-[#c3c6d7] rounded-2xl shadow-xl overflow-hidden">
            {/* Top Accent bar */}
            <div className="h-2 bg-[#004ac6] w-full"></div>

            <div className="p-8 sm:p-10">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#004ac6] text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight">
                  {isSignUpMode ? 'Register Institution' : 'Institution Portal Login'}
                </h2>
                <p className="text-xs text-[#434655] mt-1.5">
                  {isSignUpMode
                    ? 'Create a verified institution account to issue certificates'
                    : 'Sign in to issue and manage cryptographic student certificates'}
                </p>
              </div>

              {/* Error Message Box */}
              {errorMessage && (
                <div className="mb-5 p-3.5 bg-[#fef2f2] border border-[#fecaca] rounded-xl flex items-start gap-2.5 text-xs text-[#b91c1c] animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Google Sign-In Button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full bg-white hover:bg-[#f8f9ff] text-[#0b1c30] border border-[#c3c6d7] py-2.5 px-4 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2.5 shadow-sm disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-[#004ac6]" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="my-5 flex items-center">
                <div className="flex-1 border-t border-[#c3c6d7]"></div>
                <span className="px-3 text-[11px] text-[#737686] uppercase font-semibold">Or with Email</span>
                <div className="flex-1 border-t border-[#c3c6d7]"></div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUpMode && (
                  <div>
                    <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                      Administrator / Institution Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Web3Bridge Academy"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Institution Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@institution.edu"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider">
                      Password
                    </label>
                    {!isSignUpMode && (
                      <span className="text-[11px] text-[#737686]">
                        Min 6 characters
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                {!isSignUpMode && (
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="remember"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-[#004ac6] border-[#c3c6d7] rounded focus:ring-[#004ac6]"
                    />
                    <label htmlFor="remember" className="ml-2 block text-xs text-[#434655]">
                      Remember this device for 30 days
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#004ac6] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-md flex items-center justify-center gap-2 group mt-2 disabled:opacity-75"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>{isSignUpMode ? 'Create Institution Account' : 'Sign In to Dashboard'}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              {/* Mode switch */}
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUpMode(!isSignUpMode);
                    setErrorMessage(null);
                  }}
                  className="text-xs text-[#004ac6] hover:underline font-semibold"
                >
                  {isSignUpMode
                    ? 'Already have an account? Sign in here'
                    : "Don't have an institution account? Register here"}
                </button>
              </div>

              {/* Divider */}
              <div className="my-5 flex items-center">
                <div className="flex-1 border-t border-[#c3c6d7]"></div>
                <span className="px-3 text-[11px] text-[#737686] uppercase font-semibold">Fast Demo</span>
                <div className="flex-1 border-t border-[#c3c6d7]"></div>
              </div>

              {/* 1-Click Demo Login */}
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={isLoading}
                className="w-full bg-[#eff4ff] border border-[#004ac6]/40 text-[#004ac6] hover:bg-[#dbe1ff] py-2.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <UserCheck className="w-4 h-4" />
                <span>1-Click Instant Demo Sign-In (Web3Bridge)</span>
              </button>

              <div className="mt-6 pt-4 border-t border-[#c3c6d7]/50 text-center">
                <button
                  onClick={() => navigateTo('verify')}
                  className="text-xs text-[#004ac6] hover:underline font-semibold"
                >
                  Looking to verify a student certificate instead? →
                </button>
              </div>
            </div>
          </div>

          {/* Security Note */}
          <div className="mt-4 text-center flex items-center justify-center gap-2 text-xs text-[#434655]">
            <ShieldCheck className="w-4 h-4 text-[#16a34a]" />
            <span>Firebase Auth Protected • Secure Institutional Key Management</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

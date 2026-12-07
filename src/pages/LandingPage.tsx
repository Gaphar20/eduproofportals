import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/common/Header';
import { Footer } from '../components/common/Footer';
import {
  ShieldCheck,
  Lock,
  Zap,
  Share2,
  Search,
  ArrowRight,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Award,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { navigateTo, openVerifyWithQuery, isLoggedIn } = useApp();
  const [quickVerifyInput, setQuickVerifyInput] = useState('');

  const handleQuickVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickVerifyInput.trim()) {
      openVerifyWithQuery(quickVerifyInput.trim());
    } else {
      openVerifyWithQuery('EDU-2026-001');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff]">
      <Header />

      <main className="flex-grow">
        {/* HERO SECTION */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Col */}
            <div className="lg:col-span-7 z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#dbe1ff] text-[#003ea8] text-xs font-semibold uppercase tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen Academic Verification</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0b1c30] tracking-tight leading-[1.1] mb-6">
                Verify Education. <br />
                <span className="text-[#004ac6]">Trust Achievement.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#434655] mb-10 max-w-xl leading-relaxed">
                EduProof helps educational institutions issue tamper-resistant digital certificates and lets employers, universities, and students verify authenticity instantly using the Ethereum blockchain.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigateTo(isLoggedIn ? 'dashboard' : 'login')}
                  className="bg-[#004ac6] text-white px-8 py-4 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#003ea8] transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group"
                >
                  <span>Issue a Certificate</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => openVerifyWithQuery('EDU-2026-001')}
                  className="bg-white text-[#004ac6] border-2 border-[#004ac6] px-8 py-4 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#dce9ff]/40 transition-colors text-center shadow-sm"
                >
                  Verify a Certificate
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="mt-12 pt-8 border-t border-[#c3c6d7]/60 grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="text-2xl font-bold text-[#0b1c30]">100%</p>
                  <p className="text-xs text-[#434655]">Tamper-Proof</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#004ac6]">&lt; 1s</p>
                  <p className="text-xs text-[#434655]">Verification</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#166534]">Ethereum</p>
                  <p className="text-xs text-[#434655]">Testnet Anchored</p>
                </div>
              </div>
            </div>

            {/* Right Col: Hero Interactive Certificate Representation */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end relative">
              <div 
                onClick={() => navigateTo('certificate-details', 'CERT-2023-GIT-8942A')}
                className="bg-white border-2 border-[#c3c6d7] rounded-2xl p-8 max-w-md w-full relative shadow-xl transform lg:rotate-2 hover:rotate-0 transition-transform duration-300 cursor-pointer group"
              >
                {/* Decorative background circle blur */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-[#dbe1ff] rounded-full blur-[80px] opacity-40 -z-10"></div>

                <div className="flex justify-between items-start mb-8">
                  <div className="w-14 h-14 bg-[#eff4ff] border border-[#c3c6d7] rounded-2xl flex items-center justify-center text-[#004ac6] shadow-sm">
                    <GraduationCap className="w-7 h-7" />
                  </div>

                  <div className="bg-[#004ac6] text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Blockchain Verified</span>
                  </div>
                </div>

                <div className="text-center mb-10">
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737686] mb-1">
                    Certificate of Completion
                  </p>
                  <h3 className="text-2xl font-bold text-[#0b1c30] tracking-tight font-serif">
                    Master of Science
                  </h3>
                  <p className="text-sm text-[#434655] mt-1 font-medium">
                    Computer Science &amp; Cryptography
                  </p>
                  <p className="text-xs text-[#737686] mt-0.5 italic">
                    Awarded to Alex Mercer
                  </p>
                </div>

                <div className="border-t border-[#c3c6d7]/60 pt-5 flex justify-between items-center text-xs">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#737686]">Issue Date</p>
                    <p className="font-mono text-[#0b1c30] font-semibold mt-0.5">Oct 24, 2024</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase text-[#737686]">Tx Hash</p>
                    <p className="font-mono text-[#004ac6] font-semibold mt-0.5">0x7a...4b9</p>
                  </div>
                </div>

                {/* Click hint */}
                <div className="mt-4 pt-3 border-t border-[#c3c6d7]/30 text-center">
                  <span className="text-[11px] font-semibold text-[#004ac6] group-hover:underline flex items-center justify-center gap-1">
                    Click to view full certificate details <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* WHY EDUPROOF? (3 FEATURE CARDS) */}
        <section className="py-20 bg-[#eff4ff] border-y border-[#c3c6d7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0b1c30] mb-4">
                Why EduProof?
              </h2>
              <p className="text-base text-[#434655] max-w-2xl mx-auto">
                A secure, transparent, and immutable standard for issuing and verifying academic and professional achievements.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1: Tamper-Resistant */}
              <div className="bg-white rounded-2xl p-8 border border-[#c3c6d7] hover:border-[#004ac6] hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-[#dbe1ff] text-[#003ea8] rounded-xl flex items-center justify-center mb-6">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0b1c30] mb-3">
                  Tamper-Resistant
                </h3>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Cryptographic proofs ensure that once issued, a certificate can never be altered, forged, or backdated.
                </p>
              </div>

              {/* Feature 2: Instant Verification */}
              <div className="bg-white rounded-2xl p-8 border border-[#c3c6d7] hover:border-[#004ac6] hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-[#dbe1ff] text-[#003ea8] rounded-xl flex items-center justify-center mb-6">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0b1c30] mb-3">
                  Instant Verification
                </h3>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Employers and institutions can verify credentials in milliseconds without waiting days or contacting the issuing registrar.
                </p>
              </div>

              {/* Feature 3: Easy to Share */}
              <div className="bg-white rounded-2xl p-8 border border-[#c3c6d7] hover:border-[#004ac6] hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-[#dbe1ff] text-[#003ea8] rounded-xl flex items-center justify-center mb-6">
                  <Share2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0b1c30] mb-3">
                  Easy to Share
                </h3>
                <p className="text-sm text-[#434655] leading-relaxed">
                  Students can share their verified credentials globally via a simple link, downloadable PDF, or scannable QR code.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS (3-STEP SECTION) */}
        <section className="py-24 px-4 sm:px-8 max-w-[1280px] mx-auto" id="how-it-works">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#004ac6] bg-[#dbe1ff] px-3 py-1 rounded-full">
              Seamless Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0b1c30] mt-3">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Horizontal connecting line on desktop */}
            <div className="hidden md:block absolute top-12 left-[18%] right-[18%] h-0.5 bg-[#c3c6d7] -z-0"></div>

            {/* Step 1: Issue */}
            <div className="flex flex-col items-center text-center relative z-10 group">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center border-2 border-[#004ac6] mb-6 shadow-sm group-hover:bg-[#004ac6] group-hover:text-white transition-colors duration-300">
                <span className="text-3xl font-bold text-[#004ac6] group-hover:text-white font-mono">1</span>
              </div>
              <h3 className="text-xl font-bold text-[#0b1c30] mb-3">Issue</h3>
              <p className="text-sm text-[#434655] max-w-xs leading-relaxed">
                The educational institution creates a digital certificate containing the student's achievement data.
              </p>
            </div>

            {/* Step 2: Register */}
            <div className="flex flex-col items-center text-center relative z-10 group">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center border-2 border-[#004ac6] mb-6 shadow-sm group-hover:bg-[#004ac6] group-hover:text-white transition-colors duration-300">
                <span className="text-3xl font-bold text-[#004ac6] group-hover:text-white font-mono">2</span>
              </div>
              <h3 className="text-xl font-bold text-[#0b1c30] mb-3">Register</h3>
              <p className="text-sm text-[#434655] max-w-xs leading-relaxed">
                A unique cryptographic hash of the record is anchored immutably on the Ethereum blockchain.
              </p>
            </div>

            {/* Step 3: Verify */}
            <div className="flex flex-col items-center text-center relative z-10 group">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center border-2 border-[#004ac6] mb-6 shadow-sm group-hover:bg-[#004ac6] group-hover:text-white transition-colors duration-300">
                <span className="text-3xl font-bold text-[#004ac6] group-hover:text-white font-mono">3</span>
              </div>
              <h3 className="text-xl font-bold text-[#0b1c30] mb-3">Verify</h3>
              <p className="text-sm text-[#434655] max-w-xs leading-relaxed">
                Anyone can verify the certificate's authenticity instantly using the unique ID or scanning a QR code.
              </p>
            </div>
          </div>
        </section>

        {/* READY TO SECURE / QUICK VERIFY CTA */}
        <section className="py-20 bg-[#dce9ff]/50 border-t border-[#c3c6d7] relative overflow-hidden" id="verify">
          <div className="max-w-3xl mx-auto px-4 sm:px-8 text-center relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0b1c30] mb-4">
              Ready to secure your credentials?
            </h2>
            <p className="text-base text-[#434655] mb-10">
              Join leading institutions in providing immutable, instantly verifiable digital certificates.
            </p>

            {/* Quick Verify Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-md border border-[#c3c6d7] mb-10 text-left">
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-2">
                Quick Verify
              </label>
              <form onSubmit={handleQuickVerify} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={quickVerifyInput}
                  onChange={(e) => setQuickVerifyInput(e.target.value)}
                  placeholder="Enter Certificate ID (e.g. EDU-2026-001)"
                  className="flex-grow px-4 py-3 border border-[#c3c6d7] rounded-xl font-mono text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                />
                <button
                  type="submit"
                  className="bg-[#004ac6] text-white px-7 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-sm"
                >
                  <Search className="w-4 h-4" />
                  <span>Verify</span>
                </button>
              </form>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#737686]">
                <span>Sample IDs:</span>
                <button 
                  type="button" 
                  onClick={() => openVerifyWithQuery('EDU-2026-001')} 
                  className="font-mono text-[#004ac6] bg-[#eff4ff] hover:bg-[#dbe1ff] px-2 py-0.5 rounded transition-colors"
                >
                  EDU-2026-001
                </button>
                <button 
                  type="button" 
                  onClick={() => openVerifyWithQuery('EDU-2026-002')} 
                  className="font-mono text-[#004ac6] bg-[#eff4ff] hover:bg-[#dbe1ff] px-2 py-0.5 rounded transition-colors"
                >
                  EDU-2026-002
                </button>
              </div>
            </div>

            <button
              onClick={() => navigateTo(isLoggedIn ? 'dashboard' : 'login')}
              className="bg-[#0b1c30] text-white px-8 py-4 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#213145] transition-colors shadow-lg"
            >
              Start Issuing Certificates
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

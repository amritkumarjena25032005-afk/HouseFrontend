'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
const NAV_LINKS = ['Features', 'How It Works', 'Pricing', 'FAQ'];

const STATS = [
  { value: '98.4%', label: 'Prediction Accuracy' },
  { value: '2.3M+', label: 'Properties Analyzed' },
  { value: '<1s', label: 'Average Response Time' },
  { value: '50+', label: 'ML Features Used' },
];

const FEATURES = [
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    title: 'ML-Powered Engine',
    desc: 'Our gradient boosting model is trained on millions of real estate transactions, capturing hidden patterns humans miss.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'Instant Results',
    desc: 'Get a detailed property valuation in under a second. No waiting, no forms to submit — just instant intelligence.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    ),
    title: 'Location Intelligence',
    desc: 'Deep neighborhood-level analysis covering downtown, suburban, urban, and rural market dynamics.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'Price Breakdown',
    desc: 'Understand exactly what drives value — from square footage and condition to age and structural features.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: 'Private & Secure',
    desc: 'Your property data never leaves our encrypted pipeline. No third-party sharing, ever.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    title: 'Always Improving',
    desc: 'Our model retrains on fresh market data weekly, so your estimates reflect today\'s actual conditions.',
  },
];

const STEPS = [
  { num: '01', title: 'Enter Property Details', desc: 'Fill in area, bedrooms, bathrooms, floors, and the year built.' },
  { num: '02', title: 'Select Location & Condition', desc: 'Choose the neighborhood type and current condition of the property.' },
  { num: '03', title: 'Get Your Estimate', desc: 'Our ML model instantly returns a price, per-sqft breakdown, and full summary.' },
];

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    desc: 'Perfect for occasional lookups',
    features: ['5 predictions / month', 'Basic property details', 'Instant results', 'Email support'],
    cta: 'Get Started Free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    desc: 'For agents and serious buyers',
    features: ['Unlimited predictions', 'Full price breakdown', 'Price history trends', 'CSV export', 'Priority support'],
    cta: 'Start Pro Trial',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For teams and organizations',
    features: ['Everything in Pro', 'API access', 'Custom integrations', 'Dedicated account manager', 'SLA guarantee'],
    cta: 'Contact Sales',
    highlight: false,
  },
];

const FAQS = [
  { q: 'How accurate are the predictions?', a: 'Our model achieves 98.4% accuracy measured against actual sale prices on a held-out test set of 200,000+ transactions.' },
  { q: 'What data does the model use?', a: 'We use 50+ features including area, location type, condition, structural details, and historical market trends to generate each estimate.' },
  { q: 'How often is the model updated?', a: 'The model retrains every week on fresh transaction data to keep valuations aligned with current market conditions.' },
  { q: 'Is my data stored or shared?', a: 'No. Property inputs are processed ephemerally and never stored or shared with third parties. Privacy is a core principle.' },
  { q: 'Can I use this for commercial real estate?', a: 'Currently HousePredict is optimized for residential properties. Commercial support is on our 2025 roadmap.' },
];

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef(null);
    const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  if(Cookies.get("token")) router.push('/predict');
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Inter', sans-serif; }

        :root {
          --bg: #0a0a0c;
          --surface: rgba(255,255,255,0.03);
          --border: rgba(255,255,255,0.08);
          --border-solid: #2e2839;
          --accent: #5b13ec;
          --accent-hover: #4e0fd4;
          --text: #f1f5f9;
          --muted: #64748b;
          --subtle: #94a3b8;
        }

        html { scroll-behavior: smooth; }
        body { background: var(--bg); color: var(--text); overflow-x: hidden; }

        /* ── Nav ── */
        .nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          transition: background 0.3s, border-color 0.3s;
          border-bottom: 1px solid transparent;
        }
        .nav.scrolled {
          background: rgba(10,10,12,0.85);
          backdrop-filter: blur(14px);
          border-color: var(--border-solid);
        }
        .nav-inner {
          max-width: 1280px; margin: 0 auto;
          padding: 0 24px; height: 68px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .nav-logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .nav-logo-icon {
          background: var(--accent); border-radius: 10px;
          width: 36px; height: 36px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .nav-logo-icon svg { width: 20px; height: 20px; color: #fff; }
        .nav-wordmark { font-size: 17px; font-weight: 800; color: var(--text); letter-spacing: -0.4px; }
        .nav-wordmark span { color: var(--accent); }
        .nav-sub { font-size: 9px; text-transform: uppercase; letter-spacing: 0.14em; color: var(--muted); font-weight: 600; }

        .nav-links { display: flex; align-items: center; gap: 32px; }
        .nav-link {
          background: none; border: none; color: var(--subtle);
          font-size: 14px; font-weight: 500; cursor: pointer;
          transition: color 0.2s; padding: 0;
        }
        .nav-link:hover { color: var(--text); }

        .nav-actions { display: flex; align-items: center; gap: 12px; }
        .btn-ghost {
          background: none; border: 1px solid var(--border-solid);
          color: var(--subtle); border-radius: 8px;
          padding: 9px 18px; font-size: 13px; font-weight: 600;
          cursor: pointer; transition: all 0.2s;
        }
        .btn-ghost:hover { color: var(--text); border-color: rgba(255,255,255,0.2); background: rgba(255,255,255,0.04); }
        .btn-primary {
          background: var(--accent); border: none; border-radius: 8px;
          color: #fff; padding: 9px 18px; font-size: 13px; font-weight: 700;
          cursor: pointer; transition: all 0.2s;
          box-shadow: 0 4px 16px rgba(91,19,236,0.3);
        }
        .btn-primary:hover { background: var(--accent-hover); box-shadow: 0 6px 20px rgba(91,19,236,0.4); }

        .hamburger {
          display: none; background: none; border: none;
          color: var(--subtle); cursor: pointer; padding: 4px;
        }

        @media (max-width: 768px) {
          .nav-links, .nav-actions { display: none; }
          .hamburger { display: flex; align-items: center; }
        }

        /* Mobile menu */
        .mobile-menu {
          position: fixed; top: 68px; left: 0; right: 0; z-index: 99;
          background: #0d0b14; border-bottom: 1px solid var(--border-solid);
          padding: 20px 24px 28px;
          display: flex; flex-direction: column; gap: 4px;
          transform: translateY(-110%); transition: transform 0.3s ease;
        }
        .mobile-menu.open { transform: translateY(0); }
        .mobile-nav-link {
          background: none; border: none; color: var(--subtle);
          font-size: 15px; font-weight: 500; cursor: pointer;
          text-align: left; padding: 12px 0;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          transition: color 0.2s;
        }
        .mobile-nav-link:hover { color: var(--text); }
        .mobile-nav-actions { display: flex; gap: 10px; margin-top: 16px; }
        .mobile-nav-actions .btn-ghost,
        .mobile-nav-actions .btn-primary { flex: 1; text-align: center; padding: 12px; font-size: 14px; }

        /* ── Sections ── */
        section { padding: 96px 24px; max-width: 1280px; margin: 0 auto; }

        /* ── Hero ── */
        .hero-wrap {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden;
          padding-top: 68px;
        }
        .hero-glow-1 {
          position: absolute; top: -200px; left: 50%; transform: translateX(-50%);
          width: 800px; height: 600px;
          background: radial-gradient(ellipse, rgba(91,19,236,0.22) 0%, transparent 65%);
          pointer-events: none;
        }
        .hero-glow-2 {
          position: absolute; bottom: 0; right: -100px;
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%);
          pointer-events: none;
        }
        /* Grid pattern */
        .hero-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%);
        }
        .hero-content {
          position: relative; z-index: 1;
          text-align: center; max-width: 760px;
          margin: 0 auto; padding: 0 24px;
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(91,19,236,0.15); border: 1px solid rgba(91,19,236,0.3);
          border-radius: 99px; padding: 6px 14px;
          font-size: 12px; font-weight: 600; color: #a78bfa;
          margin-bottom: 28px; letter-spacing: 0.04em;
        }
        .hero-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #5b13ec; }
        .hero-h1 {
          font-size: clamp(40px, 6vw, 72px);
          font-weight: 900; letter-spacing: -2px; line-height: 1.05;
          color: var(--text); margin-bottom: 24px;
        }
        .hero-h1 .grad {
          background: linear-gradient(135deg, #60a5fa 0%, #a855f7 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .hero-p {
          font-size: 18px; color: var(--subtle); line-height: 1.7;
          max-width: 560px; margin: 0 auto 40px;
        }
        .hero-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-bottom: 64px; }
        .btn-hero-primary {
          background: var(--accent); color: #fff;
          border: none; border-radius: 12px;
          padding: 15px 32px; font-size: 15px; font-weight: 700;
          cursor: pointer; transition: all 0.2s;
          box-shadow: 0 8px 32px rgba(91,19,236,0.35);
          display: flex; align-items: center; gap: 8px;
        }
        .btn-hero-primary:hover { background: var(--accent-hover); transform: translateY(-1px); box-shadow: 0 12px 40px rgba(91,19,236,0.45); }
        .btn-hero-secondary {
          background: rgba(255,255,255,0.05); color: var(--subtle);
          border: 1px solid rgba(255,255,255,0.1); border-radius: 12px;
          padding: 15px 32px; font-size: 15px; font-weight: 600;
          cursor: pointer; transition: all 0.2s;
          display: flex; align-items: center; gap: 8px;
        }
        .btn-hero-secondary:hover { background: rgba(255,255,255,0.09); color: var(--text); border-color: rgba(255,255,255,0.18); }
        .btn-hero-primary svg, .btn-hero-secondary svg { width: 18px; height: 18px; }

        /* Hero stats strip */
        .hero-stats {
          display: flex; justify-content: center; gap: 0;
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 16px; overflow: hidden;
          max-width: 640px; margin: 0 auto;
        }
        .hero-stat {
          flex: 1; padding: 20px 16px; text-align: center;
          border-right: 1px solid var(--border);
        }
        .hero-stat:last-child { border-right: none; }
        .hero-stat-val { font-size: 22px; font-weight: 900; color: var(--text); letter-spacing: -0.5px; }
        .hero-stat-lbl { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; margin-top: 4px; font-weight: 600; }

        /* ── Glass card ── */
        .glass {
          background: var(--surface);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border);
          border-radius: 16px;
        }

        /* ── Section header ── */
        .section-label {
          font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em;
          font-weight: 700; color: var(--accent);
          margin-bottom: 12px;
        }
        .section-h2 {
          font-size: clamp(28px, 4vw, 44px); font-weight: 900;
          letter-spacing: -1px; color: var(--text); margin-bottom: 16px;
        }
        .section-p { font-size: 16px; color: var(--subtle); line-height: 1.7; max-width: 540px; }
        .section-header { margin-bottom: 56px; }

        /* ── Features ── */
        #features { border-top: 1px solid var(--border-solid); }
        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }
        .feature-card {
          padding: 28px; border-radius: 16px;
          background: var(--surface); border: 1px solid var(--border);
          transition: border-color 0.25s, transform 0.25s;
        }
        .feature-card:hover { border-color: rgba(91,19,236,0.4); transform: translateY(-3px); }
        .feature-icon {
          width: 48px; height: 48px; border-radius: 12px;
          background: rgba(91,19,236,0.12); border: 1px solid rgba(91,19,236,0.2);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px; color: #a78bfa;
        }
        .feature-icon svg { width: 24px; height: 24px; }
        .feature-title { font-size: 16px; font-weight: 700; color: var(--text); margin-bottom: 10px; }
        .feature-desc { font-size: 14px; color: var(--subtle); line-height: 1.65; }

        /* ── How it works ── */
        #how-it-works { border-top: 1px solid var(--border-solid); }
        .steps-wrap { display: flex; flex-direction: column; gap: 0; max-width: 640px; }
        .step {
          display: flex; gap: 24px; padding: 36px 0;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          position: relative;
        }
        .step:last-child { border-bottom: none; }
        .step-num {
          font-size: 48px; font-weight: 900; letter-spacing: -2px;
          color: rgba(91,19,236,0.2); flex-shrink: 0; line-height: 1;
          width: 70px;
        }
        .step-body {}
        .step-title { font-size: 20px; font-weight: 800; color: var(--text); margin-bottom: 10px; }
        .step-desc { font-size: 14px; color: var(--subtle); line-height: 1.7; }

        .steps-visual {
          flex: 1; position: relative;
          display: flex; align-items: center; justify-content: center;
        }
        .mock-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 20px; padding: 28px;
          width: 100%; max-width: 340px;
          box-shadow: 0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(91,19,236,0.1);
        }
        .mock-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.12em; color: var(--muted); font-weight: 700; margin-bottom: 16px; }
        .mock-price {
          font-size: 36px; font-weight: 900; letter-spacing: -1px;
          background: linear-gradient(135deg, #60a5fa 0%, #a855f7 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          margin-bottom: 6px;
        }
        .mock-badge {
          display: inline-flex; align-items: center; gap: 5px;
          background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.2);
          border-radius: 6px; padding: 3px 8px;
          font-size: 10px; font-weight: 700; color: #10b981; margin-bottom: 20px;
        }
        .mock-rows { display: flex; flex-direction: column; gap: 12px; }
        .mock-row { display: flex; justify-content: space-between; align-items: center; }
        .mock-row-l { font-size: 12px; color: var(--muted); }
        .mock-row-r { font-size: 12px; font-weight: 700; color: var(--text); }
        .mock-divider { height: 1px; background: rgba(255,255,255,0.05); margin: 8px 0; }
        .mock-sqft { color: var(--accent) !important; }
        .how-inner {
          display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start;
        }
        @media (max-width: 900px) { .how-inner { grid-template-columns: 1fr; } .steps-visual { display: none; } }

        /* ── Pricing ── */
        #pricing { border-top: 1px solid var(--border-solid); }
        .pricing-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;
        }
        .plan-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 20px; padding: 32px; position: relative; overflow: hidden;
          transition: border-color 0.25s;
        }
        .plan-card.highlighted {
          border-color: rgba(91,19,236,0.5);
          background: rgba(91,19,236,0.07);
        }
        .plan-card.highlighted::before {
          content: 'Most Popular';
          position: absolute; top: 16px; right: 16px;
          background: var(--accent); color: #fff;
          font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
          padding: 4px 10px; border-radius: 99px;
        }
        .plan-name { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); margin-bottom: 12px; }
        .plan-price-row { display: flex; align-items: baseline; gap: 4px; margin-bottom: 6px; }
        .plan-price { font-size: 40px; font-weight: 900; letter-spacing: -1.5px; color: var(--text); }
        .plan-period { font-size: 14px; color: var(--muted); font-weight: 500; }
        .plan-desc { font-size: 13px; color: var(--subtle); margin-bottom: 24px; }
        .plan-features { display: flex; flex-direction: column; gap: 10px; margin-bottom: 28px; }
        .plan-feature { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--subtle); }
        .plan-feature svg { width: 16px; height: 16px; color: #10b981; flex-shrink: 0; }
        .plan-cta {
          width: 100%; padding: 12px; border-radius: 10px;
          font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.2s;
          border: none;
        }
        .plan-cta-primary { background: var(--accent); color: #fff; box-shadow: 0 6px 20px rgba(91,19,236,0.3); }
        .plan-cta-primary:hover { background: var(--accent-hover); }
        .plan-cta-ghost { background: rgba(255,255,255,0.05); color: var(--subtle); border: 1px solid var(--border); }
        .plan-cta-ghost:hover { background: rgba(255,255,255,0.09); color: var(--text); }

        /* ── FAQ ── */
        #faq { border-top: 1px solid var(--border-solid); }
        .faq-list { max-width: 720px; display: flex; flex-direction: column; gap: 0; }
        .faq-item { border-bottom: 1px solid rgba(255,255,255,0.06); }
        .faq-q {
          width: 100%; background: none; border: none;
          text-align: left; padding: 22px 0;
          font-size: 15px; font-weight: 600; color: var(--text);
          cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px;
          transition: color 0.2s;
        }
        .faq-q:hover { color: #a78bfa; }
        .faq-chevron { width: 18px; height: 18px; flex-shrink: 0; color: var(--muted); transition: transform 0.25s; }
        .faq-chevron.open { transform: rotate(180deg); }
        .faq-a {
          overflow: hidden; max-height: 0; transition: max-height 0.3s ease, padding 0.3s ease;
        }
        .faq-a.open { max-height: 200px; }
        .faq-a-inner { padding-bottom: 20px; font-size: 14px; color: var(--subtle); line-height: 1.75; }

        /* ── CTA Banner ── */
        .cta-banner {
          margin: 0 24px 96px; max-width: 1232px; margin-left: auto; margin-right: auto;
          border-top: 1px solid var(--border-solid); padding-top: 96px;
        }
        .cta-inner {
          position: relative; overflow: hidden;
          background: rgba(91,19,236,0.1); border: 1px solid rgba(91,19,236,0.25);
          border-radius: 24px; padding: 64px 48px; text-align: center;
        }
        .cta-glow {
          position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
          width: 600px; height: 300px;
          background: radial-gradient(ellipse, rgba(91,19,236,0.25) 0%, transparent 70%);
          pointer-events: none;
        }
        .cta-inner h2 {
          font-size: clamp(28px, 4vw, 44px); font-weight: 900; letter-spacing: -1px;
          color: var(--text); margin-bottom: 16px; position: relative;
        }
        .cta-inner p {
          font-size: 16px; color: var(--subtle); max-width: 460px;
          margin: 0 auto 36px; line-height: 1.7; position: relative;
        }
        .cta-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; position: relative; }

        /* ── Footer ── */
        footer {
          border-top: 1px solid var(--border-solid);
          padding: 40px 24px;
        }
        .footer-inner {
          max-width: 1280px; margin: 0 auto;
          display: flex; flex-direction: row; justify-content: space-between; align-items: center; gap: 20px;
          flex-wrap: wrap;
        }
        .footer-logo { display: flex; align-items: center; gap: 10px; opacity: 0.5; }
        .footer-logo svg { width: 18px; height: 18px; }
        .footer-logo-text { font-size: 14px; font-weight: 800; }
        .footer-copy { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; }

        /* Responsive tweaks */
        @media (max-width: 640px) {
          section { padding: 72px 20px; }
          .hero-stats { flex-direction: column; }
          .hero-stat { border-right: none; border-bottom: 1px solid var(--border); }
          .hero-stat:last-child { border-bottom: none; }
          .cta-inner { padding: 40px 24px; }
        }
      `}</style>

      {/* ── NAV ── */}
      <nav className={`nav${scrolled ? ' scrolled' : ''}`}>
        <div className="nav-inner">
          <a className="nav-logo" href="#">
            <div className="nav-logo-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <div>
              <div className="nav-wordmark">House<span>Predict</span></div>
              <div className="nav-sub">ML Price Estimator</div>
            </div>
          </a>

          <div className="nav-links">
            {NAV_LINKS.map(l => (
              <button key={l} className="nav-link" onClick={() => scrollTo(l.toLowerCase().replace(/ /g, '-'))}>
                {l}
              </button>
            ))}
          </div>

          <div className="nav-actions">
            <button className="btn-ghost" onClick={()=>{router.push("/auth")}}>Log In</button>
            <button className="btn-primary" onClick={() => scrollTo('how-it-works')}>Try for Free</button>
          </div>

          <button className="hamburger" onClick={() => setMobileOpen(v => !v)}>
            <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-menu${mobileOpen ? ' open' : ''}`}>
        {NAV_LINKS.map(l => (
          <button key={l} className="mobile-nav-link" onClick={() => scrollTo(l.toLowerCase().replace(/ /g, '-'))}>
            {l}
          </button>
        ))}
        <div className="mobile-nav-actions">
          <button className="btn-ghost" onClick={()=>{router.push("/auth")}}>Log In</button>
          <button className="btn-primary">Get Started</button>
        </div>
      </div>

      {/* ── HERO ── */}
      <div className="hero-wrap" ref={heroRef}>
        <div className="hero-grid" />
        <div className="hero-glow-1" />
        <div className="hero-glow-2" />
        <div className="hero-content">
          <div className="hero-badge">
            <div className="hero-badge-dot" />
            Powered by Gradient Boosting ML
          </div>
          <h1 className="hero-h1">
            Know the <span className="grad">true value</span> of any home — instantly
          </h1>
          <p className="hero-p">
            HousePredict uses 50+ features and millions of real transactions to give you accurate, real-time property valuations. No guesswork. No agents. Just data.
          </p>
          <div className="hero-actions">
            <button className="btn-hero-primary" onClick={() => scrollTo('how-it-works')}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Predict a Price
            </button>
            <button className="btn-hero-secondary" onClick={() => scrollTo('features')}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Learn More
            </button>
          </div>
          <div className="hero-stats">
            {STATS.map(s => (
              <div className="hero-stat" key={s.label}>
                <div className="hero-stat-val">{s.value}</div>
                <div className="hero-stat-lbl">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── FEATURES ── */}
      <section id="features">
        <div className="section-header">
          <div className="section-label">Features</div>
          <h2 className="section-h2">Everything you need to price with confidence</h2>
          <p className="section-p">From raw square footage to nuanced neighborhood dynamics, our model captures it all.</p>
        </div>
        <div className="features-grid">
          {FEATURES.map(f => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works">
        <div className="how-inner">
          <div>
            <div className="section-label">How It Works</div>
            <h2 className="section-h2">Three steps to your valuation</h2>
            <div className="steps-wrap">
              {STEPS.map(s => (
                <div className="step" key={s.num}>
                  <div className="step-num">{s.num}</div>
                  <div className="step-body">
                    <div className="step-title">{s.title}</div>
                    <div className="step-desc">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="steps-visual">
            <div className="mock-card">
              <div className="mock-label">Estimated Market Value</div>
              <div className="mock-price">$487,250</div>
              <div className="mock-badge">
                <svg width="10" height="10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
                Predicted by GradientBoost
              </div>
              <div className="mock-rows">
                <div className="mock-row"><span className="mock-row-l">Property Size</span><span className="mock-row-r">2,400 sq.ft</span></div>
                <div className="mock-row"><span className="mock-row-l">Bedrooms</span><span className="mock-row-r">4</span></div>
                <div className="mock-row"><span className="mock-row-l">Bathrooms</span><span className="mock-row-r">3</span></div>
                <div className="mock-row"><span className="mock-row-l">Location</span><span className="mock-row-r" style={{color:'#60a5fa'}}>Suburban</span></div>
                <div className="mock-row"><span className="mock-row-l">Condition</span><span className="mock-row-r">Good</span></div>
                <div className="mock-row"><span className="mock-row-l">House Age</span><span className="mock-row-r">12 years</span></div>
                <div className="mock-divider" />
                <div className="mock-row"><span className="mock-row-l">Price / sq.ft</span><span className="mock-row-r mock-sqft">$203.02</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing">
        <div className="section-header">
          <div className="section-label">Pricing</div>
          <h2 className="section-h2">Simple, transparent pricing</h2>
          <p className="section-p">Start free. Scale as you grow. No hidden fees, no lock-in.</p>
        </div>
        <div className="pricing-grid">
          {PLANS.map(p => (
            <div className={`plan-card${p.highlight ? ' highlighted' : ''}`} key={p.name}>
              <div className="plan-name">{p.name}</div>
              <div className="plan-price-row">
                <div className="plan-price">{p.price}</div>
                {p.period && <div className="plan-period">{p.period}</div>}
              </div>
              <div className="plan-desc">{p.desc}</div>
              <div className="plan-features">
                {p.features.map(f => (
                  <div className="plan-feature" key={f}>
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </div>
                ))}
              </div>
              <button className={`plan-cta ${p.highlight ? 'plan-cta-primary' : 'plan-cta-ghost'}`}>{p.cta}</button>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq">
        <div className="section-header">
          <div className="section-label">FAQ</div>
          <h2 className="section-h2">Common questions</h2>
        </div>
        <div className="faq-list">
          {FAQS.map((faq, i) => (
            <div className="faq-item" key={i}>
              <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                {faq.q}
                <svg className={`faq-chevron${openFaq === i ? ' open' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`faq-a${openFaq === i ? ' open' : ''}`}>
                <div className="faq-a-inner">{faq.a}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <div className="cta-banner">
        <div className="cta-inner">
          <div className="cta-glow" />
          <h2>Ready to know what your home is really worth?</h2>
          <p>Join thousands of buyers, sellers, and agents who trust HousePredict for accurate, instant valuations.</p>
          <div className="cta-actions">
            <button className="btn-hero-primary">
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Get Started Free
            </button>
            <button className="btn-hero-secondary">Log In</button>
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer>
        <div className="footer-inner">
          <div className="footer-logo">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="footer-logo-text">HousePredict ML Platform</span>
          </div>
          <div className="footer-copy">© 2024 HousePredict. Powered by Machine Learning.</div>
        </div>
      </footer>
    </>
  );
}
'use client';

import { useState, useRef, useEffect } from 'react';

import Cookies from "js-cookie";
import { useRouter } from 'next/navigation';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import api from '@/src/services/apiService/api';


// ── Eye icons (inline SVG, no extra deps) ──
const EyeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOffIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
    <line x1="2" x2="22" y1="2" y2="22"/>
  </svg>
);
const ArrowLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
  </svg>
);
const ArrowRightIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
  </svg>
);
const MailIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);
const LockIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const HomeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5"/>
  </svg>
);
const AlertCircleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
  </svg>
);
const CheckCircleIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
);

// ── Spinner ──
const Spinner = () => (
  <svg className="animate-spin" width="16" height="16" fill="none" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.2 }}/>
    <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: 0.8 }}/>
  </svg>
);

// ── Shared OTP input grid ─────────────────────────────────────────────────────
function OTPInputGrid({ otp, setOtp, error, inputsRef }) {
  const handleChange = (idx, val) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (digit && idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) inputsRef.current[idx - 1]?.focus();
    if (e.key === 'ArrowLeft' && idx > 0) inputsRef.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = [...otp];
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setOtp(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  };

  return (
    <div className="flex gap-2.5 mb-6">
      {otp.map((digit, idx) => (
        <input
          key={idx}
          ref={el => inputsRef.current[idx] = el}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={e => handleChange(idx, e.target.value)}
          onKeyDown={e => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          autoFocus={idx === 0}
          className={cn(
            "w-12 h-14 rounded-xl border text-center text-xl font-bold font-mono text-white outline-none transition-all duration-150 bg-white/3",
            digit
              ? "border-violet-500/60 bg-violet-500/10"
              : "border-white/10 focus:border-violet-500 focus:bg-violet-500/8",
            error && "border-red-500/50 bg-red-500/5",
            "focus:ring-2 focus:ring-violet-500/20 focus:ring-offset-0",
            "selection:bg-violet-500/30"
          )}
        />
      ))}
    </div>
  );
}

// ── OTP Step (email verification on signup) ───────────────────────────────────
function OTPStep({ email, onSuccess, onBack }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef([]);
  const router = useRouter();

  useEffect(() => {
    if (countdown === 0) { setCanResend(true); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) { setError('Please enter all 6 digits.'); return; }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/auth/verify-otp`, { email, otp: code });
      Cookies.set("token", data.access_token, { expires: 7, secure: true, sameSite: "Strict" });
      Cookies.set("email", email, { expires: 7 });
      setSuccess('Verified! Taking you in…');
      setTimeout(() => router.push('/predict'), 1000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid or expired code.');
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    setSuccess('');
    try {
      await api.post(`/auth/resend-otp`, { email });
      setSuccess('New code sent.');
      setCountdown(60);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not resend. Try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex flex-col">
      <button onClick={onBack} type="button" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-violet-400 hover:text-violet-300 transition-colors mb-8 w-fit">
        <ArrowLeftIcon /> Back
      </button>

      <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-6 text-violet-400">
        <MailIcon />
      </div>

      <h2 className="text-[1.625rem] font-bold tracking-tight text-white mb-1">Check your inbox</h2>
      <p className="text-sm text-violet-300/70 mb-5">We sent a 6-digit code to</p>

      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-[13px] text-violet-300 font-medium mb-7 w-fit max-w-full overflow-hidden">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        <span className="truncate">{email}</span>
      </div>

      {error && (
        <Alert className="mb-5 border-red-500/20 bg-red-500/8 text-red-400 py-3 px-4">
          <AlertCircleIcon />
          <AlertDescription className="text-[13px] ml-2">{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="mb-5 border-emerald-500/20 bg-emerald-500/8 text-emerald-400 py-3 px-4">
          <CheckIcon />
          <AlertDescription className="text-[13px] ml-2">{success}</AlertDescription>
        </Alert>
      )}

      <OTPInputGrid otp={otp} setOtp={(v) => { setOtp(v); setError(''); }} error={!!error} inputsRef={inputs} />

      <div className="text-center mb-6">
        {!canResend ? (
          <p className="text-[13px] text-violet-400/50">Resend in <span className="text-violet-400 font-semibold tabular-nums">{countdown}s</span></p>
        ) : (
          <p className="text-[13px] text-violet-400/60">
            Didn't get it?{' '}
            <button onClick={handleResend} disabled={!canResend || resending} type="button" className="text-violet-400 font-semibold hover:text-violet-300 underline underline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              {resending ? 'Sending…' : 'Resend code'}
            </button>
          </p>
        )}
      </div>

      <Button
        onClick={handleVerify}
        disabled={loading || otp.join('').length < 6}
        className="w-full h-11 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-[15px] rounded-xl border-0 transition-all duration-150 disabled:opacity-50 gap-2 shadow-lg shadow-violet-900/30"
      >
        {loading ? <><Spinner /> Verifying…</> : 'Verify Email'}
      </Button>

      <div className="flex items-center gap-2 mt-5 text-[12px] text-violet-400/40">
        <ClockIcon />
        <span>Code expires in 10 minutes</span>
      </div>
    </div>
  );
}

// ── Forgot Password Flow ──────────────────────────────────────────────────────
// Step 1: Enter email → request OTP
// Step 2: Enter OTP  → verify OTP
// Step 3: Enter new password → reset

function ForgotPasswordFlow({ onBack }) {
  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'newpw' | 'done'
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwErrors, setPwErrors] = useState({});
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef([]);
  const router = useRouter();

  // Countdown for OTP resend
  useEffect(() => {
    if (step !== 'otp') return;
    if (countdown === 0) { setCanResend(true); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, step]);

  // Step 1 — send reset OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setStep('otp');
      setCountdown(60);
      setCanResend(false);
    } catch (err) {
      setEmailError(err.response?.data?.detail || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — verify OTP
  const handleVerifyOTP = async () => {
    const code = otp.join('');
    if (code.length < 6) { setOtpError('Please enter all 6 digits.'); return; }
    setLoading(true);
    setOtpError('');
    try {
      await api.post('/auth/verify-reset-otp', { email, otp: code });
      setStep('newpw');
    } catch (err) {
      setOtpError(err.response?.data?.detail || 'Invalid or expired code.');
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  // Resend reset OTP
  const handleResend = async () => {
    setResending(true);
    setOtpError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSuccess('New code sent.');
      setCountdown(60);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setOtpError(err.response?.data?.detail || 'Could not resend. Try again.');
    } finally {
      setResending(false);
    }
  };

  // Step 3 — set new password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (newPw.length < 8) errs.newPw = 'Minimum 8 characters.';
    if (newPw !== confirmPw) errs.confirmPw = 'Passwords do not match.';
    setPwErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email,
        otp: otp.join(''),
        new_password: newPw,
      });
      setStep('done');
    } catch (err) {
      setPwErrors({ general: err.response?.data?.detail || 'Failed to reset password. Try again.' });
    } finally {
      setLoading(false);
    }
  };

  // ── Step: email ──
  if (step === 'email') {
    return (
      <div className="flex flex-col">
        <button onClick={onBack} type="button" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-violet-400 hover:text-violet-300 transition-colors mb-8 w-fit">
          <ArrowLeftIcon /> Back to sign in
        </button>

        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-6 text-violet-400">
          <LockIcon />
        </div>

        <h2 className="text-[1.625rem] font-bold tracking-tight text-white mb-1">Forgot password?</h2>
        <p className="text-sm text-violet-300/70 mb-7">No worries — enter your email and we'll send a reset code.</p>

        <form onSubmit={handleSendOTP} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <FieldWrapper label="Email" error={emailError}>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setEmailError(''); }}
              autoComplete="email"
              style={inputStyle(!!emailError)}
            />
          </FieldWrapper>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', height: '44px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: loading ? 'rgba(124,58,237,0.5)' : 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
              border: '1px solid rgba(139,92,246,0.4)',
              borderRadius: '11px', color: '#fff',
              fontSize: '14.5px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
              boxShadow: '0 4px 16px rgba(109,40,217,0.35)',
              marginTop: '4px',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)'; }}
          >
            {loading ? <><Spinner /> Sending code…</> : <>Send Reset Code <ArrowRightIcon /></>}
          </button>
        </form>
      </div>
    );
  }

  // ── Step: otp ──
  if (step === 'otp') {
    return (
      <div className="flex flex-col">
        <button onClick={() => setStep('email')} type="button" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-violet-400 hover:text-violet-300 transition-colors mb-8 w-fit">
          <ArrowLeftIcon /> Back
        </button>

        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-6 text-violet-400">
          <MailIcon />
        </div>

        <h2 className="text-[1.625rem] font-bold tracking-tight text-white mb-1">Check your inbox</h2>
        <p className="text-sm text-violet-300/70 mb-5">We sent a reset code to</p>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-[13px] text-violet-300 font-medium mb-7 w-fit max-w-full overflow-hidden">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          <span className="truncate">{email}</span>
        </div>

        {otpError && (
          <Alert className="mb-5 border-red-500/20 bg-red-500/8 text-red-400 py-3 px-4">
            <AlertCircleIcon />
            <AlertDescription className="text-[13px] ml-2">{otpError}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="mb-5 border-emerald-500/20 bg-emerald-500/8 text-emerald-400 py-3 px-4">
            <CheckIcon />
            <AlertDescription className="text-[13px] ml-2">{success}</AlertDescription>
          </Alert>
        )}

        <OTPInputGrid otp={otp} setOtp={(v) => { setOtp(v); setOtpError(''); }} error={!!otpError} inputsRef={inputs} />

        <div className="text-center mb-6">
          {!canResend ? (
            <p className="text-[13px] text-violet-400/50">Resend in <span className="text-violet-400 font-semibold tabular-nums">{countdown}s</span></p>
          ) : (
            <p className="text-[13px] text-violet-400/60">
              Didn't get it?{' '}
              <button onClick={handleResend} disabled={resending} type="button" className="text-violet-400 font-semibold hover:text-violet-300 underline underline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {resending ? 'Sending…' : 'Resend code'}
              </button>
            </p>
          )}
        </div>

        <Button
          onClick={handleVerifyOTP}
          disabled={loading || otp.join('').length < 6}
          className="w-full h-11 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-[15px] rounded-xl border-0 transition-all duration-150 disabled:opacity-50 gap-2 shadow-lg shadow-violet-900/30"
        >
          {loading ? <><Spinner /> Verifying…</> : 'Verify Code'}
        </Button>

        <div className="flex items-center gap-2 mt-5 text-[12px] text-violet-400/40">
          <ClockIcon />
          <span>Code expires in 10 minutes</span>
        </div>
      </div>
    );
  }

  // ── Step: newpw ──
  if (step === 'newpw') {
    return (
      <div className="flex flex-col">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-6 text-violet-400">
          <LockIcon />
        </div>

        <h2 className="text-[1.625rem] font-bold tracking-tight text-white mb-1">Set new password</h2>
        <p className="text-sm text-violet-300/70 mb-7">Choose a strong password for your account.</p>

        {pwErrors.general && (
          <Alert className="mb-5 border-red-500/20 bg-red-500/8 text-red-400 py-3 px-4">
            <AlertCircleIcon />
            <AlertDescription className="text-[13px] ml-2">{pwErrors.general}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <FieldWrapper label="New Password" error={pwErrors.newPw}>
            <div style={{ position: 'relative' }}>
              <Input
                type={showNewPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={newPw}
                onChange={e => { setNewPw(e.target.value); if (pwErrors.newPw) setPwErrors(p => ({ ...p, newPw: null })); }}
                autoComplete="new-password"
                style={{ ...inputStyle(!!pwErrors.newPw), paddingRight: '2.75rem' }}
              />
              <button type="button" onClick={() => setShowNewPw(v => !v)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(139,92,246,0.5)', display: 'flex', padding: 0 }}>
                {showNewPw ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </FieldWrapper>

          <FieldWrapper label="Confirm New Password" error={pwErrors.confirmPw}>
            <div style={{ position: 'relative' }}>
              <Input
                type={showConfirmPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={confirmPw}
                onChange={e => { setConfirmPw(e.target.value); if (pwErrors.confirmPw) setPwErrors(p => ({ ...p, confirmPw: null })); }}
                autoComplete="new-password"
                style={{ ...inputStyle(!!pwErrors.confirmPw), paddingRight: '2.75rem' }}
              />
              <button type="button" onClick={() => setShowConfirmPw(v => !v)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(139,92,246,0.5)', display: 'flex', padding: 0 }}>
                {showConfirmPw ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </FieldWrapper>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', height: '44px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: loading ? 'rgba(124,58,237,0.5)' : 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
              border: '1px solid rgba(139,92,246,0.4)',
              borderRadius: '11px', color: '#fff',
              fontSize: '14.5px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
              boxShadow: '0 4px 16px rgba(109,40,217,0.35)',
              marginTop: '4px',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)'; }}
          >
            {loading ? <><Spinner /> Updating password…</> : <>Update Password <ArrowRightIcon /></>}
          </button>
        </form>
      </div>
    );
  }

  // ── Step: done ──
  if (step === 'done') {
    return (
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6 text-emerald-400">
          <CheckCircleIcon />
        </div>

        <h2 className="text-[1.625rem] font-bold tracking-tight text-white mb-2">Password updated!</h2>
        <p className="text-sm text-violet-300/70 mb-8 max-w-xs">Your password has been reset successfully. You can now sign in with your new credentials.</p>

        <button
          onClick={onBack}
          style={{
            width: '100%', height: '44px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
            border: '1px solid rgba(139,92,246,0.4)',
            borderRadius: '11px', color: '#fff',
            fontSize: '14.5px', fontWeight: 700, cursor: 'pointer',
            transition: 'all 0.15s',
            boxShadow: '0 4px 16px rgba(109,40,217,0.35)',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'}
          onMouseLeave={e => e.currentTarget.style.background = 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)'}
        >
          Back to Sign In <ArrowRightIcon />
        </button>
      </div>
    );
  }

  return null;
}

// ── Main Auth Component ───────────────────────────────────────────────────────
export default function AuthComponent({ onAuth }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'otp' | 'forgot'
  const [pendingEmail, setPendingEmail] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showCf, setShowCf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiErr] = useState('');
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  const change = (field, val) => {
    setForm(p => ({ ...p, [field]: val }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: null }));
    if (apiError) setApiErr('');
  };

  const validate = () => {
    const e = {};
    if (mode === 'signup' && !form.name.trim()) e.name = 'Full name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 8) e.password = 'Minimum 8 characters';
    if (mode === 'signup' && form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiErr('');
    try {
      if (mode === 'signup') {
        await api.post(`/auth/signup`, { name: form.name, email: form.email, password: form.password });
        setPendingEmail(form.email);
        setMode('otp');
      } else {
        const { data } = await api.post(`/auth/signin`, { email: form.email, password: form.password });
        const expires = rememberMe ? 30 : 7;
        Cookies.set("token", data.access_token, { expires, secure: true, sameSite: "Strict" });
        Cookies.set("email", form.email, { expires });
        console.log(data);
        router.push('/predict');
      }
    } catch (err) {
      const detail = err.response?.data?.detail || '';
      if (err.response?.status === 403 && detail.toLowerCase().includes('not verified')) {
        setPendingEmail(form.email);
        setMode('otp');
        return;
      }
      setApiErr(detail || err.response?.data?.message || 'Something went wrong. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setApiErr('');
    setForm({ name: '', email: '', password: '', confirm: '' });
  };

  if (Cookies.get("token")) router.push('/predict');

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap');
        
        .auth-root * { font-family: 'DM Sans', sans-serif; box-sizing: border-box; }
        .auth-root .mono { font-family: 'DM Mono', monospace; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 0.8s linear infinite; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.4s ease forwards; }

        @keyframes subtlePulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50%       { opacity: 0.8; transform: scale(1.04); }
        }
        .orb { animation: subtlePulse 7s ease-in-out infinite; }
        .orb-2 { animation: subtlePulse 10s ease-in-out infinite reverse; animation-delay: -3s; }

        .noise-overlay {
          position: absolute; inset: 0; pointer-events: none;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
          opacity: 0.035; mix-blend-mode: overlay;
        }
      `}</style>

      <div className="auth-root" style={{ minHeight: '100vh', display: 'flex', background: '#080614' }}>
        
        {/* ── Left Panel ── */}
        <div
          className="hidden lg:flex"
          style={{
            width: '54%',
            position: 'relative',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '2.5rem',
            background: 'linear-gradient(150deg, #0d0822 0%, #130d2e 40%, #1c1042 100%)',
            overflow: 'hidden',
          }}
        >
          <div className="noise-overlay" />

          <div className="orb" style={{ position: 'absolute', top: '-120px', left: '-80px', width: '500px', height: '500px', borderRadius: '9999px', background: 'radial-gradient(circle, rgba(109,40,217,0.35) 0%, transparent 65%)', filter: 'blur(60px)' }} />
          <div className="orb-2" style={{ position: 'absolute', bottom: '-100px', right: '-60px', width: '420px', height: '420px', borderRadius: '9999px', background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 65%)', filter: 'blur(80px)' }} />
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(139,92,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.04) 1px, transparent 1px)', backgroundSize: '44px 44px' }} />

          {/* Branding */}
          <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 12px rgba(124,58,237,0.5)' }}>
              <HomeIcon />
            </div>
            <span style={{ fontSize: '1.0625rem', fontWeight: 700, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff 0%, #c4b5fd 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              WashingtonHomes AI
            </span>
          </div>

          {/* Hero */}
          <div style={{ position: 'relative', zIndex: 10, maxWidth: '400px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '9999px', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#c4b5fd', marginBottom: '1.5rem' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '9999px', background: '#8b5cf6', boxShadow: '0 0 6px rgba(139,92,246,0.8)' }} />
              ML-Powered
            </div>

            <h2 style={{ fontSize: '2.75rem', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', color: '#fff', marginBottom: '1.25rem' }}>
              Predict property<br />
              <span style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #c4b5fd 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>values precisely</span>
            </h2>

            <p style={{ fontSize: '0.9375rem', color: 'rgba(196,181,253,0.65)', lineHeight: 1.75, marginBottom: '2.5rem', fontWeight: 400 }}>
              Institutional-grade real estate insights powered by ML. 
              Trained on 4000+ Washington State properties.
            </p>
          </div>

          {/* Footer */}
          <div style={{ position: 'relative', zIndex: 10, fontSize: '12px', color: 'rgba(139,92,246,0.4)', fontWeight: 500 }}>
            © 2026 WashingtonHomes AI. All rights reserved.
          </div>
        </div>

        {/* ── Right Panel ── */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: '#0b0918' }}>
          <div className="fade-up" style={{ width: '100%', maxWidth: '26rem' }}>

            {/* Mobile logo */}
            <div className="lg:hidden" style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><HomeIcon /></div>
                <span style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff 0%, #c4b5fd 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>WashingtonHomes AI</span>
              </div>
            </div>

            {/* Forgot password flow */}
            {mode === 'forgot' ? (
              <ForgotPasswordFlow onBack={() => switchMode('login')} />
            ) : mode === 'otp' ? (
              <OTPStep
                email={pendingEmail}
                onSuccess={() => router.push('/predict')}
                onBack={() => switchMode('signup')}
              />
            ) : (
              <>
                {/* Header */}
                <div style={{ marginBottom: '1.75rem' }}>
                  {/* Tab switcher */}
                  <div style={{ display: 'flex', gap: '4px', padding: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.07)', marginBottom: '1.75rem' }}>
                    {['login', 'signup'].map(m => (
                      <button
                        key={m}
                        onClick={() => switchMode(m)}
                        type="button"
                        style={{
                          flex: 1, padding: '8px', borderRadius: '9px', border: 'none',
                          fontSize: '13.5px', fontWeight: 600, cursor: 'pointer',
                          transition: 'all 0.15s',
                          background: mode === m ? 'rgba(139,92,246,0.2)' : 'transparent',
                          color: mode === m ? '#c4b5fd' : 'rgba(255,255,255,0.35)',
                          boxShadow: mode === m ? 'inset 0 0 0 1px rgba(139,92,246,0.3)' : 'none',
                        }}
                      >
                        {m === 'login' ? 'Sign In' : 'Sign Up'}
                      </button>
                    ))}
                  </div>

                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em', color: '#f1f0ff', marginBottom: '4px' }}>
                    {mode === 'login' ? 'Welcome back' : 'Create an account'}
                  </h2>
                  <p style={{ fontSize: '13.5px', color: 'rgba(196,181,253,0.5)', fontWeight: 400 }}>
                    {mode === 'login' ? 'Sign in to your prediction dashboard' : 'Start predicting property values with AI'}
                  </p>
                </div>

                {/* API error */}
                {apiError && (
                  <Alert className="mb-5 border-red-500/20 bg-red-500/8 rounded-xl py-3 px-4">
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#f87171' }}>
                      <AlertCircleIcon />
                      <AlertDescription style={{ fontSize: '13px', color: '#f87171', marginTop: '1px' }}>
                        {apiError}
                      </AlertDescription>
                    </div>
                  </Alert>
                )}

                <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {mode === 'signup' && (
                    <FieldWrapper label="Full Name" error={errors.name}>
                      <Input
                        id="name" type="text" placeholder="Alex Johnson"
                        value={form.name} onChange={e => change('name', e.target.value)}
                        autoComplete="name"
                        style={inputStyle(!!errors.name)}
                      />
                    </FieldWrapper>
                  )}

                  <FieldWrapper label="Email" error={errors.email}>
                    <Input
                      id="email" type="email" placeholder="you@example.com"
                      value={form.email} onChange={e => change('email', e.target.value)}
                      autoComplete="email"
                      style={inputStyle(!!errors.email)}
                    />
                  </FieldWrapper>

                  <FieldWrapper
                    label="Password"
                    error={errors.password}
                    rightLabel={mode === 'login' && (
                      <a
                        href="#"
                        onClick={e => { e.preventDefault(); switchMode('forgot'); }}
                        style={{ fontSize: '12.5px', fontWeight: 600, color: '#8b5cf6', textDecoration: 'none' }}
                        onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                      >
                        Forgot?
                      </a>
                    )}
                  >
                    <div style={{ position: 'relative' }}>
                      <Input
                        id="password"
                        type={showPw ? 'text' : 'password'}
                        placeholder={showPw ? 'your password' : '••••••••'}
                        value={form.password} onChange={e => change('password', e.target.value)}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        style={{ ...inputStyle(!!errors.password), paddingRight: '2.75rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(v => !v)}
                        style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(139,92,246,0.5)', display: 'flex', padding: 0, transition: 'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'rgba(196,181,253,0.8)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(139,92,246,0.5)'}
                      >
                        {showPw ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </div>
                  </FieldWrapper>

                  {mode === 'signup' && (
                    <FieldWrapper label="Confirm Password" error={errors.confirm}>
                      <div style={{ position: 'relative' }}>
                        <Input
                          id="confirm"
                          type={showCf ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={form.confirm} onChange={e => change('confirm', e.target.value)}
                          autoComplete="new-password"
                          style={{ ...inputStyle(!!errors.confirm), paddingRight: '2.75rem' }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCf(v => !v)}
                          style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(139,92,246,0.5)', display: 'flex', padding: 0, transition: 'color 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.color = 'rgba(196,181,253,0.8)'}
                          onMouseLeave={e => e.currentTarget.style.color = 'rgba(139,92,246,0.5)'}
                        >
                          {showCf ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                      </div>
                    </FieldWrapper>
                  )}

                  {mode === 'login' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-4px' }}>
                      <Checkbox
                        id="remember-me"
                        checked={rememberMe}
                        onCheckedChange={setRememberMe}
                        style={{ width: '16px', height: '16px', borderColor: 'rgba(139,92,246,0.3)', background: rememberMe ? '#7c3aed' : 'transparent' }}
                      />
                      <label htmlFor="remember-me" style={{ fontSize: '13px', color: 'rgba(196,181,253,0.55)', cursor: 'pointer', fontWeight: 500 }}>
                        Keep me signed in for 30 days
                      </label>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%', height: '44px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      background: loading ? 'rgba(124,58,237,0.5)' : 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                      border: '1px solid rgba(139,92,246,0.4)',
                      borderRadius: '11px', color: '#fff',
                      fontSize: '14.5px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.15s',
                      boxShadow: '0 4px 16px rgba(109,40,217,0.35)',
                      marginTop: '4px',
                    }}
                    onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'; }}
                    onMouseLeave={e => { if (!loading) e.currentTarget.style.background = 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)'; }}
                  >
                    {loading ? (
                      <><Spinner />{mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
                    ) : (
                      <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRightIcon /></>
                    )}
                  </button>
                </form>

                {/* Footer link */}
                <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '13px', color: 'rgba(196,181,253,0.45)' }}>
                  {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <a
                    href="#"
                    onClick={e => { e.preventDefault(); switchMode(mode === 'login' ? 'signup' : 'login'); }}
                    style={{ color: '#a78bfa', fontWeight: 700, textDecoration: 'none' }}
                    onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                    onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                  >
                    {mode === 'login' ? 'Create one free' : 'Sign in'}
                  </a>
                </p>

                <Separator style={{ margin: '1.25rem 0', background: 'rgba(139,92,246,0.1)' }} />

                {/* Security notice */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '11.5px', color: 'rgba(139,92,246,0.4)', fontWeight: 500 }}>
                  <ShieldIcon />
                  <span>Argon2 encrypted · JWT auth · TLS 1.3</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ── Field wrapper helper ──────────────────────────────────────────────────────
function FieldWrapper({ label, error, rightLabel, children }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <Label style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(224,215,255,0.8)', letterSpacing: '-0.01em' }}>
          {label}
        </Label>
        {rightLabel}
      </div>
      {children}
      {error && (
        <p style={{ fontSize: '12px', color: '#f87171', marginTop: '5px', fontWeight: 500 }}>{error}</p>
      )}
    </div>
  );
}

// ── Shared input style ────────────────────────────────────────────────────────
function inputStyle(hasError) {
  return {
    height: '42px',
    background: 'rgba(255,255,255,0.03)',
    border: `1.5px solid ${hasError ? 'rgba(239,68,68,0.5)' : 'rgba(139,92,246,0.18)'}`,
    borderRadius: '10px',
    color: '#f1f0ff',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    caretColor: '#8b5cf6',
  };
}
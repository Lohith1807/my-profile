import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const AdminModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [isVerifiedAnim, setIsVerifiedAnim] = useState(false);
  const [authError, setAuthError] = useState('');
  const otpInputRefs = useRef([]);

  useEffect(() => {
    if (!isOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!otpSent || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpSent, secondsLeft]);

  if (!isOpen) return null;

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setAuthError('');
    setSendingOtp(true);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid credentials or failed to send OTP');
        return;
      }
      setOtpSent(true);
      setMaskedEmail(data.maskedEmail || 'your email');
      setSecondsLeft(data.expiresInSeconds || 60);
      setOtpDigits(['', '', '', '', '', '']);
      setIsVerifiedAnim(false);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 80);
    } catch {
      setAuthError('Could not reach backend server. Make sure `npm run server` is running.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleOtpChange = (idx, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);
    if (digit && idx < 5) {
      otpInputRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpInputRefs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpInputRefs.current[focusIdx]?.focus();
  };

  const otpCode = otpDigits.join('');

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (secondsLeft <= 0) {
      setAuthError('OTP expired. Please request a new 6-digit OTP.');
      return;
    }
    setVerifyingOtp(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp: otpCode })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'OTP verification failed');
        return;
      }
      setIsVerifiedAnim(true);
      setTimeout(() => {
        setOtpDigits(['', '', '', '', '', '']);
        setPassword('');
        setOtpSent(false);
        setSecondsLeft(0);
        setIsVerifiedAnim(false);
        onLoginSuccess(data.token);
        onClose();
      }, 1150);
    } catch {
      setAuthError('Could not reach backend server. Make sure `npm run server` is running.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  return createPortal(
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="ck-login-card" onClick={(e) => e.stopPropagation()}>
        <button className="close-modal-btn" onClick={onClose} aria-label="Close modal">
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div className="ck-login-header">
          <h2 className="ck-login-title">
            {isVerifiedAnim ? (
              'Verified Successfully'
            ) : (
              <>
                &lt;K.<span style={{ color: 'var(--rh-red)' }}>LOHITH</span>/&gt; Login
              </>
            )}
          </h2>
        </div>

        {authError && (
          <div className="ck-alert ck-alert-error">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>{authError}</span>
          </div>
        )}

        {!otpSent ? (
          <form onSubmit={handleRequestOtp} className="ck-login-form">
            <div className="ck-form-group">
              <label className="ck-label">Email</label>
              <div className="ck-input-wrapper">
                <i className="fa-solid fa-envelope ck-input-icon"></i>
                <input
                  type="email"
                  className="ck-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Email"
                  required
                />
              </div>
            </div>
            <div className="ck-form-group">
              <label className="ck-label">Password</label>
              <div className="ck-input-wrapper">
                <i className="fa-solid fa-lock ck-input-icon"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="ck-input"
                  style={{ paddingRight: '2.5rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  required
                />
                <button
                  type="button"
                  className="ck-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="hero-btn btn-primary ck-submit-btn"
              disabled={sendingOtp}
            >
              {sendingOtp ? 'Sending OTP...' : 'Login'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="ck-login-form">
            <div className="ck-form-group">
              {!isVerifiedAnim && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
                  <label className="ck-label">6-Digit OTP ({maskedEmail})</label>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: secondsLeft > 0 ? '#10b981' : 'var(--rh-red)'
                    }}
                  >
                    {secondsLeft > 0 ? `Expires in ${secondsLeft}s` : 'OTP Expired'}
                  </span>
                </div>
              )}

              <div className="ck-otp-row" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpInputRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    disabled={isVerifiedAnim}
                    style={{ '--idx': idx }}
                    className={`ck-otp-box ${digit ? 'filled' : ''} ${isVerifiedAnim ? 'converging' : ''}`}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    aria-label={`OTP digit ${idx + 1}`}
                  />
                ))}

                {isVerifiedAnim && (
                  <div className="ck-otp-verified-box">
                    <svg viewBox="0 0 36 36" className="ck-otp-check-svg">
                      <polyline
                        className="ck-otp-check-path"
                        points="9 19 15.5 25 27 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {!isVerifiedAnim && (
              <>
                <button
                  type="submit"
                  className="hero-btn btn-primary ck-submit-btn"
                  disabled={verifyingOtp || secondsLeft <= 0 || otpCode.length !== 6}
                >
                  {verifyingOtp ? 'Verifying...' : 'Verify OTP & Login'}
                </button>
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <button
                    type="button"
                    className="hero-btn btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setOtpSent(false);
                      setAuthError('');
                    }}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="hero-btn btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => handleRequestOtp()}
                    disabled={sendingOtp}
                  >
                    {sendingOtp ? 'Sending...' : 'Resend OTP'}
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </div>,
    document.body
  );
};

export default AdminModal;

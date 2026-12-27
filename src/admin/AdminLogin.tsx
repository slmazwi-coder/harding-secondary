import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import {
  completeStaffPasswordReset,
  getAllowedStaffEmails,
  getSupabaseClient,
  isSupabaseConfigured,
  isAllowedStaffEmail,
  startStaffPasswordReset,
} from './utils/auth';

type LoginMode = 'sign-in' | 'reset';

export const AdminLogin = () => {
  const [mode, setMode] = useState<LoginMode>('sign-in');
  const [email, setEmail] = useState(() => getAllowedStaffEmails()[0] || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleBackToHome = () => navigate('/');

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!isSupabaseConfigured() || !email || !isAllowedStaffEmail(email)) {
      setError('Staff authentication is not configured. Please contact the school office.');
      return;
    }

    setBusy(true);
    try {
      const { error: signInError } = await getSupabaseClient().auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError('Sign-in failed. Check your password or contact the school office.');
        return;
      }

      navigate('/admin');
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleSendCode = async () => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const result = await startStaffPasswordReset();
      setResetToken(result.resetToken);
      setMaskedPhone(result.maskedPhone);
      setMessage(`A verification code was sent to the principal’s phone ending in ${result.maskedPhone}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to send a verification code.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (newPassword.length < 12) {
      setError('Use a new password with at least 12 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await completeStaffPasswordReset(resetToken, code.trim(), newPassword);
      setMode('sign-in');
      setPassword('');
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
      setResetToken('');
      setMaskedPhone('');
      setMessage('Password updated. Sign in with your new password.');
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Unable to update the password.');
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (nextMode: LoginMode) => {
    setMode(nextMode);
    setError('');
    setMessage('');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setResetToken('');
    setMaskedPhone('');
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md border border-gray-700">
        <button
          type="button"
          onClick={handleBackToHome}
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="text-center mb-8">
          <img
            src="/Logo/logo.png"
            alt="Harding Secondary School crest"
            className="w-20 h-20 rounded-2xl object-cover shadow-lg bg-white mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-white">Staff Portal</h1>
          <p className="text-gray-400 text-sm mt-1">Harding Secondary School Administration</p>
        </div>

        {mode === 'sign-in' ? (
          <form onSubmit={handleSignIn} className="space-y-6">
            <div>
              <label htmlFor="staff-email" className="block text-sm font-medium text-gray-300 mb-2">
                Staff email
              </label>
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(event) => { setEmail(event.target.value); setError(''); }}
                autoComplete="username"
                required
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-school-primary focus:border-transparent"
                placeholder="Enter your staff email"
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="staff-password" className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setError(''); }}
                  autoComplete="current-password"
                  required
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-school-primary focus:border-transparent"
                  placeholder="Enter staff password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <p role="alert" className="text-red-400 text-sm text-center">{error}</p>}
            {message && <p role="status" className="text-green-300 text-sm text-center">{message}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-school-primary text-white py-3 rounded-xl font-bold hover:bg-green-800 transition-colors disabled:opacity-60"
            >
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => switchMode('reset')}
              className="w-full text-sm text-gray-300 hover:text-white transition-colors"
            >
              Forgot or change your password?
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            <p className="text-gray-300 text-sm text-center">
              Verify with the principal’s phone before setting a new staff password.
            </p>

            {!resetToken ? (
              <button
                type="button"
                onClick={handleSendCode}
                disabled={busy}
                className="w-full bg-school-primary text-white py-3 rounded-xl font-bold hover:bg-green-800 transition-colors disabled:opacity-60"
              >
                {busy ? 'Sending code…' : 'Send OTP'}
              </button>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-5">
                <p className="text-gray-400 text-sm text-center">
                  Enter the code sent to the phone ending in {maskedPhone}.
                </p>
                <div>
                  <label htmlFor="staff-otp" className="block text-sm font-medium text-gray-300 mb-2">
                    Verification code
                  </label>
                  <input
                    id="staff-otp"
                    value={code}
                    onChange={(event) => { setCode(event.target.value); setError(''); }}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={10}
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-school-primary"
                    placeholder="Enter OTP"
                  />
                </div>
                <div>
                  <label htmlFor="new-staff-password" className="block text-sm font-medium text-gray-300 mb-2">
                    New password
                  </label>
                  <input
                    id="new-staff-password"
                    type="password"
                    value={newPassword}
                    onChange={(event) => { setNewPassword(event.target.value); setError(''); }}
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-school-primary"
                    placeholder="At least 12 characters"
                  />
                </div>
                <div>
                  <label htmlFor="confirm-staff-password" className="block text-sm font-medium text-gray-300 mb-2">
                    Confirm new password
                  </label>
                  <input
                    id="confirm-staff-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => { setConfirmPassword(event.target.value); setError(''); }}
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-school-primary"
                    placeholder="Re-enter new password"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-school-primary text-white py-3 rounded-xl font-bold hover:bg-green-800 transition-colors disabled:opacity-60"
                >
                  {busy ? 'Updating password…' : 'Verify OTP and update password'}
                </button>
              </form>
            )}

            {error && <p role="alert" className="text-red-400 text-sm text-center">{error}</p>}
            {message && <p role="status" className="text-green-300 text-sm text-center">{message}</p>}
            <button
              type="button"
              onClick={() => switchMode('sign-in')}
              className="w-full text-sm text-gray-300 hover:text-white transition-colors"
            >
              Back to sign in
            </button>
          </div>
        )}

        <p className="text-center text-gray-500 text-xs mt-8">
          Authorized personnel only
        </p>
      </div>
    </div>
  );
};

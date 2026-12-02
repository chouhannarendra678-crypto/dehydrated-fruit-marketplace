import React from 'react';
import { ShieldCheck, ArrowLeft, RefreshCw, KeyRound } from 'lucide-react';
import Button from '../common/Button';

/**
 * Reusable Step-2 Email OTP Verification form used by Customer & Seller registration
 */
const OtpVerificationStep = ({
  email,
  otp,
  onOtpChange,
  onSubmit,
  onResend,
  onBack,
  cooldownSeconds = 0,
  isVerifying = false,
  isResending = false,
  submitLabel = 'Verify OTP & Complete Registration',
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="p-3.5 rounded-lg bg-forest/5 border border-forest/15 text-xs text-ink space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-forest">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Verify your email address</span>
        </div>
        <p className="text-ink-muted leading-relaxed">
          We sent a 6-digit verification OTP to{' '}
          <strong className="text-forest break-all">{email}</strong>. Check your inbox or spam folder.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-forest mb-1.5">
          6-Digit Email OTP <span className="text-tomato">*</span>
        </label>
        <div className="relative rounded-md shadow-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-muted">
            <KeyRound className="h-4 w-4" />
          </div>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={otp}
            onChange={(e) => onOtpChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            autoFocus
            required
            className="block w-full rounded-md border border-forest/25 bg-oat-light/80 focus:bg-white pl-9 pr-3 py-2.5 text-center font-mono text-lg font-bold tracking-[0.4em] text-forest placeholder:text-ink-subtle/40 placeholder:tracking-[0.4em] focus:outline-none focus:ring-1 focus:ring-forest focus:border-forest transition-all"
          />
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        loading={isVerifying}
        disabled={otp.length !== 6 || isResending}
        className="w-full"
      >
        {submitLabel}
      </Button>

      <div className="flex items-center justify-between gap-2 pt-1 text-xs">
        <button
          type="button"
          onClick={onBack}
          disabled={isVerifying || isResending}
          className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-forest transition-colors cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Edit email / details</span>
        </button>

        <button
          type="button"
          onClick={onResend}
          disabled={cooldownSeconds > 0 || isResending || isVerifying}
          className="inline-flex items-center gap-1 font-semibold text-forest hover:underline disabled:text-ink-subtle disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
          <span>
            {isResending
              ? 'Sending...'
              : cooldownSeconds > 0
              ? `Resend in ${cooldownSeconds}s`
              : 'Resend OTP'}
          </span>
        </button>
      </div>
    </form>
  );
};

export default OtpVerificationStep;

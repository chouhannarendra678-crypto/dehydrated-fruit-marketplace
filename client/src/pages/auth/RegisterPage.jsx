import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, AlertCircle, Phone, CheckCircle2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import OtpVerificationStep from '../../components/auth/OtpVerificationStep';
import {
  useSendRegisterOtpMutation,
  useRegisterCustomerMutation,
} from '../../services/authApi';
import { setCredentials } from '../../redux/slices/authSlice';

const RegisterPage = () => {
  const [step, setStep] = useState('DETAILS'); // 'DETAILS' | 'OTP'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const [sendRegisterOtp, { isLoading: isSendingOtp }] = useSendRegisterOtpMutation();
  const [registerCustomer, { isLoading: isRegistering }] = useRegisterCustomerMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    try {
      await sendRegisterOtp({
        email: email.trim(),
        name: name.trim(),
        roleType: 'CUSTOMER',
      }).unwrap();

      setStep('OTP');
      setOtp('');
      setCooldownSeconds(45);
      setInfoMessage('Verification OTP sent! Please check your email.');
    } catch (err) {
      setErrorMessage(
        err?.data?.message || 'Failed to send verification OTP. Please check your email.'
      );
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    try {
      // Normal customer registration automatically assigns role CUSTOMER after OTP verification
      const response = await registerCustomer({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        otp: otp.trim(),
      }).unwrap();

      const { user, token } = response.data;
      dispatch(setCredentials({ user, token }));
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMessage(
        err?.data?.message || 'OTP verification failed. Please try again.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold text-forest">Create your customer account</h2>
        <p className="mt-1 text-xs text-ink/70">
          {step === 'DETAILS'
            ? 'Order premium dehydrated fruits with a single multi-vendor checkout.'
            : 'Complete email OTP verification to activate your account.'}
        </p>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-lg bg-tomato/10 border border-tomato/20 text-xs text-tomato flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {infoMessage && !errorMessage && (
        <div className="p-3 rounded-lg bg-forest/10 border border-forest/20 text-xs text-forest flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{infoMessage}</span>
        </div>
      )}

      {step === 'DETAILS' ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            icon={User}
            placeholder="Jane Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Email address"
            type="email"
            icon={Mail}
            placeholder="jane@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Phone Number (Optional)"
            type="tel"
            icon={Phone}
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            icon={Lock}
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" variant="primary" loading={isSendingOtp} className="w-full">
            Send Verification OTP
          </Button>
        </form>
      ) : (
        <OtpVerificationStep
          email={email}
          otp={otp}
          onOtpChange={setOtp}
          onSubmit={handleVerifyAndRegister}
          onResend={() => handleSendOtp()}
          onBack={() => {
            setStep('DETAILS');
            setErrorMessage('');
            setInfoMessage('');
          }}
          cooldownSeconds={cooldownSeconds}
          isVerifying={isRegistering}
          isResending={isSendingOtp}
          submitLabel="Verify OTP & Create Account"
        />
      )}

      <div className="text-center text-xs text-ink/70 pt-3 border-t border-forest/15">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-forest hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;

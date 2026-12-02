import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, Mail, Lock, User, AlertCircle, Phone, CheckCircle2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import OtpVerificationStep from '../../components/auth/OtpVerificationStep';
import {
  useSendRegisterOtpMutation,
  useRegisterSellerMutation,
} from '../../services/authApi';
import { setCredentials } from '../../redux/slices/authSlice';

const SellerRegisterPage = () => {
  const [step, setStep] = useState('DETAILS'); // 'DETAILS' | 'OTP'
  const [storeName, setStoreName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const [sendRegisterOtp, { isLoading: isSendingOtp }] = useSendRegisterOtpMutation();
  const [registerSeller, { isLoading: isRegistering }] = useRegisterSellerMutation();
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
        roleType: 'SELLER',
      }).unwrap();

      setStep('OTP');
      setOtp('');
      setCooldownSeconds(45);
      setInfoMessage('Verification OTP sent! Please check your business email.');
    } catch (err) {
      setErrorMessage(
        err?.data?.message || 'Failed to send verification OTP. Please check your business email.'
      );
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    try {
      const response = await registerSeller({
        name: name.trim(),
        storeName: storeName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        otp: otp.trim(),
      }).unwrap();

      const { user, token } = response.data;
      dispatch(setCredentials({ user, token }));
      navigate('/seller/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(
        err?.data?.message || 'OTP verification failed. Please verify the code and try again.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl bg-forest/10 text-forest flex items-center justify-center mx-auto mb-2 border border-forest/15">
          <Store className="w-6 h-6 text-forest" />
        </div>
        <h2 className="font-display text-2xl font-bold text-forest">Seller Partner Registration</h2>
        <p className="mt-1 text-xs text-ink/70">
          {step === 'DETAILS'
            ? 'Turn your dehydrated fruit orchard or facility into an online storefront.'
            : 'Complete business email OTP verification to submit your seller account.'}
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
            label="Store / Brand Name"
            type="text"
            icon={Store}
            placeholder="e.g. Himalayan Dried Fruits Co."
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            required
          />

          <Input
            label="Authorized Representative Name"
            type="text"
            icon={User}
            placeholder="Primary Contact Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Business Email"
            type="email"
            icon={Mail}
            placeholder="vendor@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Contact Phone"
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

          <div className="p-3 rounded-lg bg-amber-100/70 border border-amber-200 text-[11px] text-amber-900">
            <p className="font-bold mb-0.5">Verification Required</p>
            New seller accounts receive <span className="font-bold">PENDING</span> status. FSSAI compliance, purity verification, and payout bank details will be confirmed upon onboarding.
          </div>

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
          submitLabel="Verify OTP & Submit Seller Registration"
        />
      )}

      <div className="text-center text-xs text-ink/70 pt-3 border-t border-forest/15">
        Already registered as a seller?{' '}
        <Link to="/login" className="font-semibold text-forest hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default SellerRegisterPage;

import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

const getTimeLeft = (endAt) => {
  if (!endAt) return null;
  const diff = new Date(endAt).getTime() - Date.now();
  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds };
};

const pad = (n) => String(n).padStart(2, '0');

const OfferCountdown = ({ endAt, compact = false, className = '', onExpire }) => {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(endAt));

  useEffect(() => {
    setTimeLeft(getTimeLeft(endAt));
    if (!endAt) return undefined;

    const timer = setInterval(() => {
      const next = getTimeLeft(endAt);
      setTimeLeft(next);
      if (!next) {
        clearInterval(timer);
        if (onExpire) onExpire();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endAt, onExpire]);

  if (!timeLeft) return null;

  const formatted =
    timeLeft.days > 0
      ? `${timeLeft.days}d : ${pad(timeLeft.hours)}h : ${pad(timeLeft.minutes)}m : ${pad(timeLeft.seconds)}s`
      : `${pad(timeLeft.hours)}h : ${pad(timeLeft.minutes)}m : ${pad(timeLeft.seconds)}s`;

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 text-[11px] font-bold tracking-wide text-tomato bg-tomato/10 border border-tomato/20 px-2 py-0.5 rounded-full ${className}`}
      >
        <Clock className="w-3 h-3 shrink-0" />
        <span>{formatted}</span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 text-xs font-bold tracking-wide text-tomato bg-tomato/10 border border-tomato/20 px-3 py-1.5 rounded-xl ${className}`}
    >
      <Clock className="w-3.5 h-3.5 shrink-0 text-tomato" />
      <span>Ends in {formatted}</span>
    </div>
  );
};

export default OfferCountdown;

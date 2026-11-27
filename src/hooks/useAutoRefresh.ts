import { useEffect, useRef, useState } from 'react';

interface UseAutoRefreshOptions {
  enabled: boolean;
  intervalSeconds: number;
  isFetching: boolean;
  rateLimitRetryAfter?: number | null;
  onRefresh: () => void;
}

export function useAutoRefresh({
  enabled,
  intervalSeconds,
  isFetching,
  rateLimitRetryAfter,
  onRefresh,
}: UseAutoRefreshOptions) {
  const [secondsLeft, setSecondsLeft] = useState(intervalSeconds);
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;

  useEffect(() => {
    setSecondsLeft(rateLimitRetryAfter ? Math.max(rateLimitRetryAfter, intervalSeconds) : intervalSeconds);
  }, [intervalSeconds, rateLimitRetryAfter, enabled]);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    if (!enabled || !isTabVisible || isFetching) {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          onRefreshRef.current();
          return intervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [enabled, isTabVisible, isFetching, intervalSeconds]);

  return {
    secondsLeft,
    isTabVisible,
    isPaused: enabled && !isTabVisible,
  };
}

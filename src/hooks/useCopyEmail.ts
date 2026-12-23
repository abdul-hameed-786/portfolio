import { useCallback, useEffect, useRef, useState } from 'react';

export function useCopyEmail(email: string) {
  const [copiedMessage, setCopiedMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCopiedMessage(null);
  }, []);

  const copyEmail = useCallback(async () => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(email);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const area = document.createElement('textarea');
        area.value = email;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        area.style.pointerEvents = 'none';
        document.body.appendChild(area);
        area.select();
        copied = document.execCommand('copy');
        document.body.removeChild(area);
      } catch {
        copied = false;
      }
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    setCopiedMessage(
      copied
        ? `Copied ${email}`
        : `Email: ${email}`,
    );

    timerRef.current = window.setTimeout(() => {
      setCopiedMessage(null);
      timerRef.current = null;
    }, 3200);
  }, [email]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { copiedMessage, copyEmail, dismissToast };
}

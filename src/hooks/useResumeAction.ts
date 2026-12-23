import { useCallback, useRef } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { isPdfContentType } from '../utils/portfolioLogic';

/**
 * Checks whether `/resume.pdf` is actually served as a PDF before opening a new tab.
 * On SPA hosts, missing static files often return HTTP 200 with `text/html`, which would
 * otherwise open a confusing duplicate copy of the portfolio.
 */
export function useResumeAction(resumeUrl: string, onMissing: (message: string) => void) {
  const statusRef = useRef<'unknown' | 'ready' | 'missing'>('unknown');

  const checkAvailability = useCallback(async (): Promise<'ready' | 'missing'> => {
    if (statusRef.current !== 'unknown') return statusRef.current;

    try {
      const response = await fetch(resumeUrl, { method: 'HEAD', cache: 'no-store' });
      const contentType = response.headers.get('content-type');
      if (response.status === 404 || (response.ok && !isPdfContentType(contentType))) {
        statusRef.current = 'missing';
        return 'missing';
      }
      statusRef.current = 'ready';
      return 'ready';
    } catch {
      // Network/CORS error: let the browser attempt normal navigation rather than blocking it
      return 'ready';
    }
  }, [resumeUrl]);

  const handleResumeClick = useCallback(
    async (event?: ReactMouseEvent<HTMLAnchorElement>) => {
      if (statusRef.current === 'ready') return;
      if (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
          return;
        }
        event.preventDefault();
      }

      const result = await checkAvailability();
      if (result === 'missing') {
        onMissing('Résumé PDF not uploaded yet — copy my email for the latest copy.');
        return;
      }

      const link = document.createElement('a');
      link.href = resumeUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    [checkAvailability, onMissing, resumeUrl],
  );

  return { handleResumeClick };
}

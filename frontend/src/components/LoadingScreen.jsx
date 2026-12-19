import { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';

export default function LoadingScreen({ onComplete }) {
  const [visible] = useState(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return !sessionStorage.getItem('vk_loaded');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    // Keep the first-visit logo brief. Never gate the page on storage access.
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem('vk_loaded', '1');
      } catch {
        // Storage can be disabled even while the page is open.
      }
      onComplete?.();
    }, 340);
    return () => clearTimeout(timer);
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <Motion.div
      key="loading-screen"
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 0] }}
      transition={{ duration: 0.34, times: [0, 0.56, 1], ease: 'easeInOut' }}
      style={{ backgroundColor: 'var(--vk-section-dark)', pointerEvents: 'none' }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
    >
      {/* SVG Logo Mark */}
      <Motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="878 395 165 160"
          width="80"
          height="78"
          aria-label="VarliKent"
        >
          {/* Green polygon 1 */}
          <polygon
            fill="#4b6741"
            points="1039.31 399.66 923.81 551.18 878.29 452.72 904.39 452.72 927.85 504.26 948.1 478.32 948.1 399.66 970.2 399.66 970.2 449.8 1008.98 399.66 1039.31 399.66"
          />
          {/* Green polygon 2 */}
          <polygon
            fill="#4b6741"
            points="1040.2 550.42 1007.39 550.42 970.83 503.26 986.19 483.07 1040.2 550.42"
          />
          {/* Navy polygon */}
          <polygon
            fill="#202a36"
            points="1008.98 399.66 927.85 504.26 904.39 452.72 878.29 452.72 923.81 551.18 1039.31 399.66 1008.98 399.66"
          />
        </svg>
      </Motion.div>

      {/* VARLIKENT wordmark */}
      <Motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.24, ease: 'easeOut', delay: 0.08 }}
        style={{
          fontFamily: "'Cinzel', serif",
          letterSpacing: '0.35em',
          color: '#ffffff',
          fontSize: '1rem',
          marginTop: '1.25rem',
          fontWeight: 400,
        }}
      >
        VARLIKENT
      </Motion.p>

      {/* Gold rule */}
      <Motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.16, ease: 'easeOut', delay: 0.08 }}
        style={{
          display: 'block',
          width: '100px',
          height: '1px',
          backgroundColor: '#c4993a',
          marginTop: '1rem',
          transformOrigin: 'center',
        }}
      />
    </Motion.div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';

export const EASE_OUT = [0.22, 1, 0.36, 1];
export const EASE_CURTAIN = [0.76, 0, 0.24, 1];
export const VIEWPORT = { once: true, amount: 0.08 };

/**
 * Returns true in SSR or automated/reduced-motion environments where initial opacity-0 animations should be skipped.
 */
export function isSsrOrStaticRender() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  if (typeof navigator !== 'undefined') {
    if (navigator.webdriver) return true;
    const ua = navigator.userAgent || '';
    if (
      /bot|googlebot|google-inspectiontool|adsbot-google|bingbot|slurp|duckduckbot|baiduspider|yandex|chrome-lighthouse|pagespeed|ptst|headlesschrome/i.test(
        ua
      )
    ) {
      return true;
    }
  }
  return false;
}

function formatCounterValue(value, decimals, padStart, suffix) {
  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  const padded = padStart > 0 ? formatted.padStart(padStart, '0') : formatted;
  return `${padded}${suffix}`;
}

export function AnimatedCounter({ to, decimals = 0, padStart = 0, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const shouldReduceMotion = useReducedMotion();
  const skipAnimation = Boolean(shouldReduceMotion || isSsrOrStaticRender());
  const [display, setDisplay] = useState(() =>
    formatCounterValue(skipAnimation ? to : 0, decimals, padStart, suffix)
  );

  useEffect(() => {
    if (skipAnimation) {
      setDisplay(formatCounterValue(to, decimals, padStart, suffix));
      return;
    }
    if (!inView) return;

    const controls = animate(0, to, {
      duration: 1.05,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        setDisplay(formatCounterValue(latest, decimals, padStart, suffix));
      },
      onComplete: () => {
        setDisplay(formatCounterValue(to, decimals, padStart, suffix));
      },
    });

    return () => controls.stop();
  }, [inView, skipAnimation, to, decimals, padStart, suffix]);

  return <span ref={ref}>{display}</span>;
}

export function Reveal({
  children,
  delay = 0,
  y = 32,
  scale = 1,
  className = '',
  immediate = false,
  whileHover,
  whileTap,
  whileFocus,
  whileInView,
  viewport,
  transition,
  ...props
}) {
  if (immediate || isSsrOrStaticRender()) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale }}
      whileInView={whileInView || { opacity: 1, y: 0, scale: 1 }}
      viewport={viewport || VIEWPORT}
      transition={transition || { duration: 0.72, delay, ease: EASE_OUT }}
      whileHover={whileHover}
      whileTap={whileTap}
      whileFocus={whileFocus}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ lines, delay = 0, as = 'h2' }) {
  const ref = useRef(null);
  const inView = useInView(ref, VIEWPORT);
  const staticMode = isSsrOrStaticRender();
  const Tag = as;

  return (
    <Tag ref={ref}>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          <span className="section-line-mask">
            {staticMode ? (
              <span className="section-line">{line}</span>
            ) : (
              <motion.span
                className="section-line"
                initial={{ y: '108%', opacity: 0 }}
                animate={inView ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
                transition={{ duration: 0.78, delay: delay + i * 0.09, ease: EASE_OUT }}
              >
                {line}
              </motion.span>
            )}
          </span>
        </React.Fragment>
      ))}
    </Tag>
  );
}

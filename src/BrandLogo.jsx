import React from 'react';

/**
 * Renders the SHREYCRAFT circular brand mark from the static transparent PNG.
 */
export function BrandMark({ size = 32 }) {
  return (
    <img
      src="/logo.png"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className="mark-img"
      draggable={false}
    />
  );
}

/**
 * Renders the clickable SHREYCRAFT brand mark and wordmark lockup.
 */
export function BrandWordmark({ href = '#home', onClick }) {
  return (
    <a href={href} className="wordmark" onClick={onClick}>
      <span className="mark">
        <BrandMark size={32} />
      </span>
      SHREYCRAFT<span className="wordmark-dot">.</span>
    </a>
  );
}

import React from 'react';

/** "uUH QUINA EXPERIENCE" wordmark, in the style of the event poster. */
export const Logo: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`wordmark ${className}`} aria-label="uUH QUINA EXPERIENCE">
      <span className="wordmark__uuh">uUH</span>
      <span className="wordmark__quina">QUINA</span>
      <span className="wordmark__exp">EXPERIENCE</span>
    </div>
  );
};

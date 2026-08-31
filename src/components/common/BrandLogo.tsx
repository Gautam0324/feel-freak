import React from 'react';

export type LogoVariant = 'full' | 'icon' | 'wordmark' | 'badge';
export type LogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface BrandLogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  color?: string;
  className?: string;
  showTagline?: boolean;
}

export const LOGO_SRC = '/5e1c137b-101c-4614-ac4c-f3879c6fe059.png';

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  size = 'md',
  className = '',
  showTagline = false,
}) => {
  // Proportions: Balanced icon height and text size
  const config = {
    xs: { height: 32, textSize: 'text-2xl', gap: 'gap-2' },
    sm: { height: 40, textSize: 'text-3xl', gap: 'gap-2.5' },
    md: { height: 50, textSize: 'text-3xl sm:text-4xl', gap: 'gap-3' },
    lg: { height: 64, textSize: 'text-4xl sm:text-5xl', gap: 'gap-3.5' },
    xl: { height: 80, textSize: 'text-5xl sm:text-6xl', gap: 'gap-4' },
  }[size];

  // Image Logo Element
  const LogoImage = (
    <img
      src={LOGO_SRC}
      alt="Feel Freak"
      style={{ height: `${config.height}px`, width: 'auto' }}
      className="object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
    />
  );

  // Cursive Stylized Wordmark (feel freak) with generous vertical line-height and padding so descenders/loops are not clipped
  const CursiveWordmark = (
    <div className="flex items-center tracking-normal select-none overflow-visible">
      <span
        style={{
          fontFamily: "'Pacifico', 'Caveat', 'Great Vibes', cursive",
          background: 'linear-gradient(135deg, #00ADA5 0%, #028AC4 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1.45,
          paddingTop: '0.12em',
          paddingBottom: '0.4em',
          paddingRight: '0.15em',
          paddingLeft: '0.05em',
          filter: 'drop-shadow(0 2px 8px rgba(0, 173, 165, 0.2))',
          letterSpacing: '0.5px',
          display: 'inline-block',
        }}
        className={`font-normal overflow-visible transition-transform group-hover:scale-105 duration-200 ${config.textSize}`}
      >
        feel freak
      </span>
    </div>
  );

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        {LogoImage}
      </div>
    );
  }

  if (variant === 'wordmark') {
    return (
      <div className={`inline-flex items-center select-none overflow-visible ${className}`}>
        {CursiveWordmark}
      </div>
    );
  }

  // Full Variant: Logo Image + Cursive Wordmark
  return (
    <div className={`group inline-flex items-center select-none overflow-visible ${config.gap} ${className}`}>
      {LogoImage}
      <div className="flex items-center overflow-visible">
        {CursiveWordmark}
      </div>
    </div>
  );
};

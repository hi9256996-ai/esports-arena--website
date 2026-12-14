import React from 'react';
import { BRAND_ASSETS } from '../../data/brandAssets';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({ size = 'md', showWordmark = true, className = '' }: BrandLogoProps) {
  const iconSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-9 h-9 rounded-lg',
    lg: 'w-14 h-14 rounded-xl',
    xl: 'w-20 h-20 sm:w-24 sm:h-24 rounded-2xl',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`relative inline-flex items-center justify-center overflow-hidden bg-[#050811] border border-cyan-400/35 shadow-[0_0_20px_rgba(59,130,246,0.28)] shrink-0 ${iconSizes[size]}`}
      >
        <img
          src={BRAND_ASSETS.logo}
          alt="Esports Arena Logo"
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover scale-[1.35]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-purple-400/25"
        />
      </span>
      {showWordmark && (
        <span className={`font-display font-bold tracking-[0.06em] text-white uppercase ${textSizes[size]}`}>
          Esports <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">Arena</span>
        </span>
      )}
    </span>
  );
}

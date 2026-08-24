import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showSubtitle = false }) => {
  const { palette } = useTheme();

  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-7 h-7',
    xl: 'w-9 h-9',
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-2">
        <div
          className={`relative flex items-center justify-center p-2 rounded-xl bg-gradient-to-tr ${palette.classes.gradient} text-white shadow-lg ${palette.classes.glow} ring-1 ${palette.classes.ring} transition-all duration-300`}
        >
          <CheckCircle2 className={`${iconSizes[size]} text-white`} />
          <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
        </div>
        <div className={`font-black tracking-tight ${sizeClasses[size]}`}>
          <span className="text-white">görev</span>
          <span
            className={`bg-gradient-to-r ${palette.classes.logoGradient} bg-clip-text text-transparent ml-0.5 transition-all duration-300`}
          >
            Kazan
          </span>
        </div>
      </div>
      {showSubtitle && (
        <span className="text-xs font-medium text-slate-400 tracking-wider uppercase mt-1">
          Görev Yap, Kazanç Elde Et
        </span>
      )}
    </div>
  );
};


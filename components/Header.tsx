
import React from 'react';
import { StarIcon } from './icons/StarIcon';
import { MenuIcon } from './icons/MenuIcon';
import { soundService } from '../services/soundService';

interface HeaderProps {
    onOpenProfile?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenProfile }) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 w-full px-4 flex items-center justify-between backdrop-blur-xl bg-black/30 border-b border-white/10 z-20">
      {/* Left Spacer for balance */}
      <div className="w-8"></div>

      {/* Center Logo */}
      <div className="flex items-center space-x-2">
        <StarIcon className="w-5 h-5 text-purple-400 animate-twinkle" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
          NUMEROLOGY X
        </h1>
        <StarIcon className="w-5 h-5 text-cyan-400 animate-twinkle" style={{animationDelay: '1s'}} />
      </div>

      {/* Right Profile Toggle */}
      <button 
        onClick={() => {
            soundService.playClick();
            if (onOpenProfile) onOpenProfile();
        }}
        className="w-10 h-10 rounded-full flex items-center justify-center text-gray-300 hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
        aria-label="Open Profile"
      >
        <MenuIcon className="w-6 h-6" />
      </button>
    </header>
  );
};

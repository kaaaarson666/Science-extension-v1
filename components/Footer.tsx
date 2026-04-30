import React from 'react';
import { Translation } from '../types';
import { Phone, MapPin } from 'lucide-react';

interface FooterProps {
  t: Translation;
}

const Footer: React.FC<FooterProps> = ({ t }) => {
  return (
    <footer className="bg-[#0a1a0f] text-[#9ca3af] py-10 mt-12 border-t border-white/10 font-sans">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
        
        {/* About Us */}
        <div>
          <h3 className="font-semibold text-[#f0fdf4] mb-3 text-lg tracking-tight">{t.aboutUs}</h3>
          <p className="text-sm text-[#9ca3af] leading-relaxed">
            {t.missionText}
          </p>
        </div>

        {/* Contact Us */}
        <div>
          <h3 className="font-semibold text-[#f0fdf4] mb-3 text-lg tracking-tight">{t.contactUs}</h3>
          <div className="flex flex-col items-center md:items-start gap-2 text-sm text-[#9ca3af]">
             <div className="flex items-start gap-2">
               <MapPin size={16} className="mt-1 flex-shrink-0 text-[#4ade80]" />
               <span>{t.address}</span>
             </div>
             <div className="flex items-center gap-2">
               <Phone size={16} className="text-[#4ade80]" />
               <span>2448 0622</span>
             </div>
          </div>
        </div>

        {/* Credits */}
        <div>
           <h3 className="font-semibold text-[#f0fdf4] mb-3 text-lg tracking-tight">Credits</h3>
           <p className="text-xs text-[#9ca3af]/70 leading-relaxed">{t.credits}</p>
        </div>

      </div>

      {/* Copyright */}
      <div className="mt-8 pt-6 border-t border-white/10 text-center text-xs text-[#9ca3af]/70 font-medium">
        {t.copyright}
      </div>
    </footer>
  );
};

export default Footer;
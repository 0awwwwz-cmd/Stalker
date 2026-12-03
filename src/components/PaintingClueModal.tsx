import React from 'react';
import { getTranslations } from '../data/i18n';
import { GameLanguage } from '../types/game';
import { Eye, X } from 'lucide-react';

interface PaintingClueModalProps {
  language: GameLanguage;
  imageUrl: string;
  onClose: () => void;
}

export const PaintingClueModal: React.FC<PaintingClueModalProps> = ({
  language,
  imageUrl,
  onClose,
}) => {
  const t = getTranslations(language);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 p-3 sm:p-6">
      <div className="w-full max-w-2xl bg-[#151814] border border-[#4a3e2c] rounded overflow-hidden text-[#e5e2d9] shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 bg-[#1c1f19] border-b border-white/10">
          <div className="flex items-center gap-2 text-[#d4a348]">
            <Eye className="w-4 h-4 shrink-0" />
            <h2 className="font-display text-lg tracking-wide">{t.paintingTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#252923] hover:bg-[#31362e] border border-white/10 rounded text-xs cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{t.closeEsc}</span>
          </button>
        </div>

        <div className="p-4 sm:p-6 flex flex-col items-center bg-[#0f110e]">
          <div className="p-2.5 sm:p-3 bg-[#3c2a1a] border-2 border-[#62472d] rounded-sm shadow-[0_12px_32px_rgba(0,0,0,0.8)] w-full">
            <img
              src={imageUrl}
              alt={t.paintingTitle}
              className="w-full h-auto rounded-xs block select-none"
            />
          </div>
          <p className="mt-4 text-xs sm:text-sm text-[#b7bbb0] text-center max-w-lg leading-relaxed">
            {t.paintingDesc}
          </p>
        </div>
      </div>
    </div>
  );
};

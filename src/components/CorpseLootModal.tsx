import React from 'react';
import { ITEM_CATALOG } from '../data/catalog';
import { getTranslations } from '../data/i18n';
import { CorpseLootData, GameLanguage } from '../types/game';
import { Check, PackageOpen, Skull, X } from 'lucide-react';

interface CorpseLootModalProps {
  language: GameLanguage;
  corpse: CorpseLootData;
  onTakeItem: (corpseId: string, itemId: string) => void;
  onTakeAll: (corpseId: string) => void;
  onClose: () => void;
}

const CATEGORY_LABEL_BY_LANG: Record<GameLanguage, Record<string, string>> = {
  ru: {
    weapon: 'Оружие',
    suit: 'Броня',
    food: 'Еда',
    medkit: 'Аптечка',
    bandage: 'Бинт',
    grenade: 'Граната',
    ammo: 'Патроны',
    artifact: 'Артефакт',
    document: 'Документ',
  },
  uk: {
    weapon: 'Зброя',
    suit: 'Броня',
    food: 'Їжа',
    medkit: 'Аптечка',
    bandage: 'Бинт',
    grenade: 'Граната',
    ammo: 'Набої',
    artifact: 'Артефакт',
    document: 'Документ',
  },
  en: {
    weapon: 'Weapon',
    suit: 'Armor',
    food: 'Food',
    medkit: 'Medkit',
    bandage: 'Bandage',
    grenade: 'Grenade',
    ammo: 'Ammo',
    artifact: 'Artifact',
    document: 'Document',
  },
};

export const CorpseLootModal: React.FC<CorpseLootModalProps> = ({
  language,
  corpse,
  onTakeItem,
  onTakeAll,
  onClose,
}) => {
  const t = getTranslations(language);
  const catMap = CATEGORY_LABEL_BY_LANG[language] || CATEGORY_LABEL_BY_LANG.ru;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/82 p-2 sm:p-4 md:p-8">
      <div className="w-full max-w-2xl max-h-[90vh] bg-[#141714] border border-[#3a4038] rounded flex flex-col overflow-hidden text-[#e5e2d9]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 bg-[#1b1f1b] border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <Skull className="w-5 h-5 text-red-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl tracking-wide text-[#d4a348] truncate">
                {t.corpseTitle} {corpse.corpseName}
              </h2>
              <p className="text-xs text-[#9ca396] truncate">{corpse.corpseRole}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#262b26] hover:bg-[#323832] border border-white/10 rounded text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{t.close}</span>
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-2.5">
          {corpse.items.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#8e9488]">{t.corpseEmpty}</div>
          ) : (
            corpse.items.map((entry) => {
              const def = ITEM_CATALOG[entry.itemId];
              if (!def) return null;
              return (
                <div
                  key={entry.itemId}
                  className="flex items-center justify-between gap-3 p-3 bg-[#1a1e1a] border border-white/10 rounded"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-[#f0ede4]">{def.name}</span>
                      {entry.quantity > 1 && (
                        <span className="text-xs font-mono-num text-[#d4a348] font-semibold">
                          ×{entry.quantity}
                        </span>
                      )}
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#252b25] text-[#9ca396]">
                        {catMap[def.category] || '—'}
                      </span>
                    </div>
                    <div className="text-xs text-[#8e9488] mt-0.5 line-clamp-2">
                      {def.description}
                    </div>
                  </div>

                  <button
                    onClick={() => onTakeItem(corpse.corpseId, entry.itemId)}
                    className="px-4 py-2.5 bg-[#c28b2c] hover:bg-[#d49d3b] active:bg-[#e5ae4d] text-[#0d0f0d] font-semibold text-xs rounded cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.takeBtn}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 bg-[#181c18] border-t border-white/10">
          <span className="text-xs text-[#9ca396]">{t.corpseFooterHint}</span>
          <div className="flex items-center gap-2">
            {corpse.items.length > 0 && (
              <button
                onClick={() => onTakeAll(corpse.corpseId)}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-400 text-black font-semibold text-xs rounded cursor-pointer whitespace-nowrap"
              >
                <PackageOpen className="w-4 h-4" />
                <span>{t.takeAllBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

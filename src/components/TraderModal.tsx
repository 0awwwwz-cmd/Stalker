import React, { useState } from 'react';
import { ITEM_CATALOG } from '../data/catalog';
import { getTranslations } from '../data/i18n';
import {
  GameLanguage,
  GameSeason,
  InventoryEntry,
  QuestDef,
  WinterQuestStatus,
} from '../types/game';
import { CheckCircle2, ChevronDown, ChevronUp, Coins, FileText, Flame, ShoppingBag, X } from 'lucide-react';

interface TraderModalProps {
  language: GameLanguage;
  season: GameSeason;
  winterQuestStatus: WinterQuestStatus;
  fireplaceLogs: number;
  fireplaceHeat: number;
  fireplaceExtinguished: boolean;
  traderDiscount: number;
  rubles: number;
  traderTier: number;
  inventory: InventoryEntry[];
  equippedWeapons: { pistol: string; primary: string; axe?: string };
  equippedSuitId: string;
  quests: QuestDef[];
  onBuy: (itemId: string) => void;
  onSell: (itemId: string) => void;
  onTurnInQuest: (questId: string) => void;
  onAcceptWinterQuest: () => void;
  onClose: () => void;
}

type TraderCategory = 'all' | 'weapon' | 'suit' | 'food' | 'medical' | 'grenade' | 'ammo' | 'artifact';
type MobileTradeTab = 'buy' | 'sell';

export const TraderModal: React.FC<TraderModalProps> = ({
  language,
  season,
  winterQuestStatus,
  fireplaceLogs,
  fireplaceHeat,
  fireplaceExtinguished,
  traderDiscount,
  rubles,
  traderTier,
  inventory,
  equippedWeapons,
  equippedSuitId,
  quests,
  onBuy,
  onSell,
  onTurnInQuest,
  onAcceptWinterQuest,
  onClose,
}) => {
  const t = getTranslations(language);
  const localeStr = language === 'uk' ? 'uk-UA' : language === 'en' ? 'en-US' : 'ru-RU';
  const [filter, setFilter] = useState<TraderCategory>('all');
  const [mobileTab, setMobileTab] = useState<MobileTradeTab>('buy');
  const [winterDetailsOpen, setWinterDetailsOpen] = useState(false);

  const allStoryQuestsCompleted = quests
    .filter((q) => !q.faction)
    .every((q) => q.status === 'completed');

  const traderItems = Object.values(ITEM_CATALOG).filter((item) => {
    if (item.id === 'chainsaw' && season !== 'winter') return false;
    if (item.requiresAllStoryQuests) {
      if (filter !== 'all' && filter !== item.category) return false;
      return true;
    }
    if (!item.traderTier || item.traderTier > traderTier) return false;
    if (filter === 'all') return true;
    if (filter === 'medical') return item.category === 'medkit' || item.category === 'bandage';
    return item.category === filter;
  });

  const readyQuests = quests.filter((q) => {
    if (q.status === 'completed') return false;
    return inventory.some((e) => e.itemId === q.targetId && e.quantity >= q.requiredCount);
  });

  const sidGreeting = readyQuests.length > 0 ? t.traderGreetQuest : t.traderGreetDefault;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/82 p-1.5 sm:p-4 md:p-8">
      <div className="w-full max-w-6xl h-[94vh] lg:h-[86vh] bg-[#141714] border border-[#3a4038] rounded flex flex-col overflow-y-auto lg:overflow-hidden text-[#e5e2d9]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 lg:px-6 lg:py-4 bg-[#1b1f1b] border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-2xl tracking-wide text-[#d4a348] truncate">
              {t.traderTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-[#a6aba0] mt-0.5 hidden lg:block">
              {sidGreeting}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            {traderDiscount > 0 && (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-[11px] sm:text-xs font-mono-num font-semibold whitespace-nowrap">
                <span className="hidden lg:inline">{t.winterDiscountBadge} </span>-{Math.round(traderDiscount * 100)}%
              </span>
            )}
            <div className="flex items-center gap-1.5 text-sm sm:text-base font-mono-num font-bold text-[#e6c465] whitespace-nowrap">
              <Coins className="w-4 h-4 shrink-0" />
              <span>{rubles.toLocaleString(localeStr)} RU</span>
            </div>
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1.5 lg:py-2 sm:px-3.5 bg-[#262b26] hover:bg-[#323832] border border-white/10 rounded text-xs cursor-pointer whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">{t.closeEsc}</span>
              <span className="sm:hidden">{t.exitShort}</span>
            </button>
          </div>
        </div>

        {/* Winter Firewood Contract Banner (compact collapsible on mobile/tablet, full on desktop) */}
        {season === 'winter' && (
          <div className="px-3 py-1.5 lg:px-6 lg:py-2.5 bg-[#241b13] border-b border-amber-500/35 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
                <Flame className="w-4 h-4 lg:w-5 lg:h-5 text-amber-400 shrink-0" />
                <span className="hidden lg:inline text-sm font-semibold text-amber-200">
                  {t.winterFireplaceQuestTitle}
                </span>
                <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded bg-black/40 border border-amber-500/30 text-amber-300 whitespace-nowrap">
                  {t.winterQuestActiveLabel}: {fireplaceLogs}/12
                </span>
                <span
                  className={`font-mono-num text-[11px] px-1.5 py-0.5 rounded border whitespace-nowrap ${
                    fireplaceExtinguished
                      ? 'bg-red-950/85 border-red-500/50 text-red-300'
                      : 'bg-black/40 border-amber-500/30 text-amber-200'
                  }`}
                >
                  {fireplaceExtinguished
                    ? `${t.fireplaceHeatLabel}: 0%`
                    : `${t.fireplaceHeatLabel}: ${Math.round(fireplaceHeat)}%`}
                </span>
                {traderDiscount > 0 && (
                  <span className="lg:hidden font-mono-num text-[11px] px-1.5 py-0.5 rounded bg-emerald-950/85 border border-emerald-500/40 text-emerald-300 whitespace-nowrap">
                    -{Math.round(traderDiscount * 100)}%
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {winterQuestStatus === 'available' ? (
                  <button
                    onClick={onAcceptWinterQuest}
                    className="px-2.5 py-1 lg:px-3.5 lg:py-1.5 bg-[#c28b2c] hover:bg-[#d49d3b] text-[#0d0f0d] font-semibold text-[11px] lg:text-xs rounded cursor-pointer whitespace-nowrap"
                  >
                    {t.winterQuestAcceptBtn}
                  </button>
                ) : winterQuestStatus === 'active' ? (
                  <span className="hidden sm:inline-block px-2.5 py-1 rounded bg-amber-950/70 border border-amber-500/40 text-amber-200 text-[11px] lg:text-xs font-medium whitespace-nowrap">
                    {t.winterQuestActiveLabel} ({Math.min(6, fireplaceLogs)}/6)
                  </span>
                ) : (
                  <span className="hidden lg:inline-block px-3 py-1 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-medium whitespace-nowrap">
                    {t.winterDiscountBadge} (-{Math.round(traderDiscount * 100)}%)
                  </span>
                )}
                <button
                  onClick={() => setWinterDetailsOpen((v) => !v)}
                  aria-label={t.winterFireplaceQuestTitle}
                  className="lg:hidden p-1 rounded bg-black/35 hover:bg-black/55 border border-amber-500/30 text-amber-200 cursor-pointer"
                >
                  {winterDetailsOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <p
              className={`${
                winterDetailsOpen ? 'block' : 'hidden lg:block'
              } text-[11px] lg:text-xs text-[#d6c9b4] mt-1.5 leading-snug`}
            >
              {t.winterFireplaceQuestDesc}
            </p>
          </div>
        )}

        {/* Ready Quests Banner */}
        {readyQuests.length > 0 && (
          <div className="px-3 py-2 sm:px-6 sm:py-3 bg-[#1e291d] border-b border-emerald-500/30 flex flex-col gap-2">
            {readyQuests.map((q) => (
              <div key={q.id} className="flex flex-wrap items-center justify-between w-full gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">
                    <strong className="text-emerald-300">{t.questPrefix}</strong> {q.title} ·{' '}
                    <span className="font-mono-num text-[#e6c465]">
                      {q.rewardRubles.toLocaleString(localeStr)} RU
                    </span>
                  </span>
                </div>
                <button
                  onClick={() => onTurnInQuest(q.id)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs rounded cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.turnInDocsBtn}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Mobile Buy / Sell Tabs */}
        <div className="grid grid-cols-2 lg:hidden bg-[#101310] border-b border-white/10 p-1.5 gap-1.5 shrink-0">
          <button
            onClick={() => setMobileTab('buy')}
            className={`py-2 px-3 rounded text-xs font-semibold cursor-pointer ${
              mobileTab === 'buy'
                ? 'bg-[#c28b2c] text-[#0d0f0d]'
                : 'bg-[#1a1f1a] text-[#a6aba0]'
            }`}
          >
            {t.buyFromSid}
          </button>
          <button
            onClick={() => setMobileTab('sell')}
            className={`py-2 px-3 rounded text-xs font-semibold cursor-pointer ${
              mobileTab === 'sell'
                ? 'bg-[#c28b2c] text-[#0d0f0d]'
                : 'bg-[#1a1f1a] text-[#a6aba0]'
            }`}
          >
            {t.sellFromPack} ({inventory.length})
          </button>
        </div>

        {/* Trade Grid */}
        <div className="flex-1 flex flex-col lg:grid lg:grid-cols-2 min-h-[240px] lg:min-h-0">
          {/* LEFT: Player Backpack (SELL) */}
          <div
            className={`${
              mobileTab === 'sell' ? 'flex flex-1' : 'hidden lg:flex'
            } flex-col lg:border-r border-white/10 min-h-0`}
          >
            <div className="hidden lg:flex px-5 py-3 bg-[#181c18] border-b border-white/10 items-center justify-between">
              <span className="text-sm font-semibold text-[#e5e2d9]">{t.yourPack}</span>
              <span className="text-xs text-[#8e9488] font-mono-num">
                {t.itemsCount} {inventory.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
              {inventory.length === 0 && (
                <div className="text-sm text-[#7c8278] py-10 text-center">{t.packEmpty}</div>
              )}
              {inventory.map((entry) => {
                const def = ITEM_CATALOG[entry.itemId];
                if (!def) return null;
                const isEquipped =
                  entry.itemId === equippedWeapons.pistol ||
                  entry.itemId === equippedWeapons.primary ||
                  entry.itemId === equippedWeapons.axe ||
                  entry.itemId === equippedSuitId;
                const isDoc = def.category === 'document';
                const isKey = def.category === 'key';
                const isResource = def.category === 'resource';
                return (
                  <div
                    key={entry.itemId}
                    className="flex items-center justify-between gap-2.5 p-2.5 sm:p-3 bg-[#1a1e1a] border border-white/8 rounded"
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-medium text-[#f0ede4] truncate">
                        {def.name}{' '}
                        {entry.quantity > 1 && (
                          <span className="text-xs font-mono-num text-[#d4a348]">
                            ×{entry.quantity}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] sm:text-xs text-[#8e9488] line-clamp-1 sm:truncate mt-0.5">
                        {def.description}
                      </div>
                      {isEquipped && (
                        <div className="text-[11px] text-sky-400 mt-0.5">{t.equippedNow}</div>
                      )}
                    </div>

                    {isDoc ? (
                      <span className="text-xs text-emerald-400 shrink-0 font-medium">
                        {t.forQuest}
                      </span>
                    ) : isKey ? (
                      <span className="text-xs text-amber-400 shrink-0 font-medium">
                        {t.secretKey}
                      </span>
                    ) : isResource ? (
                      <span className="text-xs text-amber-300 shrink-0 font-medium">
                        {t.forFireplace}
                      </span>
                    ) : (
                      <button
                        onClick={() => onSell(entry.itemId)}
                        disabled={isEquipped && entry.quantity <= 1}
                        className="px-3 py-2.5 sm:py-1.5 bg-[#2a2f2a] hover:bg-[#3a423a] active:bg-[#495249] disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 rounded text-xs font-mono-num text-[#e6c465] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        +{def.sellPrice} RU
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Sidorovich Stock (BUY) */}
          <div
            className={`${
              mobileTab === 'buy' ? 'flex flex-1' : 'hidden lg:flex'
            } flex-col min-h-0`}
          >
            <div className="px-3 py-2 sm:px-5 sm:py-2.5 bg-[#181c18] border-b border-white/10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2">
              <span className="hidden sm:flex text-sm font-semibold text-[#e5e2d9] items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#d4a348]" />
                {t.sidStock}
              </span>

              <div className="flex items-center gap-1 bg-[#111411] p-1 rounded overflow-x-auto">
                {(
                  [
                    ['all', t.catAll],
                    ['weapon', t.catWeapon],
                    ['suit', t.catSuit],
                    ['artifact', t.catArtifact],
                    ['food', t.catFood],
                    ['medical', t.catMed],
                    ['grenade', t.catGrenade],
                    ['ammo', t.catAmmo],
                  ] as [TraderCategory, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFilter(key)}
                    className={`px-2.5 py-1.5 sm:py-1 text-xs rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      filter === key
                        ? 'bg-[#c28b2c] text-[#0d0f0d] font-semibold'
                        : 'text-[#9ca396] hover:text-[#e5e2d9]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
              {traderItems.map((def) => {
                const lockedByQuests = Boolean(def.requiresAllStoryQuests && !allStoryQuestsCompleted);
                const discountedPrice =
                  traderDiscount > 0
                    ? Math.max(1, Math.round(def.price * (1 - traderDiscount)))
                    : def.price;
                const canAfford = rubles >= discountedPrice;
                const alreadyOwnedNonStack =
                  !def.stackable && inventory.some((i) => i.itemId === def.id);
                return (
                  <div
                    key={def.id}
                    className={`flex items-center justify-between gap-2.5 p-2.5 sm:p-3 border rounded ${
                      def.id === 'art_heart_chernobyl'
                        ? 'bg-[#201916] border-amber-500/40'
                        : 'bg-[#1a1e1a] border-white/8'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-medium text-[#f0ede4] truncate">
                        {def.name}
                      </div>
                      <div className="text-[11px] sm:text-xs text-[#8e9488] mt-0.5 line-clamp-2">
                        {def.description}
                      </div>
                      {def.suit && (
                        <div className="text-[11px] font-mono-num text-sky-400 mt-1">
                          {t.armorStat} {Math.round(def.suit.armor * 100)}% · {t.anomStat}{' '}
                          {Math.round(def.suit.anomalyResist * 100)}% · {t.radStat}{' '}
                          {Math.round(def.suit.radResist * 100)}%
                        </div>
                      )}
                      {def.weapon && (
                        <div className="text-[11px] font-mono-num text-amber-300/90 mt-1">
                          {t.dmgStat} {def.weapon.damage * (def.weapon.pellets || 1)}
                          {def.weapon.ammoType !== 'melee' && (
                            <>
                              {' '}
                              · {t.magStat} {def.weapon.magSize}
                            </>
                          )}
                        </div>
                      )}
                      {def.artifact && (
                        <div className="text-[11px] font-mono-num text-emerald-300/90 mt-1 flex flex-wrap gap-x-2">
                          {def.artifact.healPerSec ? (
                            <span>
                              {t.artHealStat} +{def.artifact.healPerSec}/s
                            </span>
                          ) : null}
                          {def.artifact.armorBonus ? (
                            <span>
                              {t.armorStat} +{Math.round(def.artifact.armorBonus * 100)}%
                            </span>
                          ) : null}
                          {def.artifact.staminaBonus ? (
                            <span>
                              {t.artStaminaStat} +{Math.round(def.artifact.staminaBonus * 100)}%
                            </span>
                          ) : null}
                          {def.artifact.radPerSec ? (
                            <span
                              className={
                                def.artifact.radPerSec < 0 ? 'text-sky-300' : 'text-amber-300'
                              }
                            >
                              {t.radStat} {def.artifact.radPerSec > 0 ? '+' : ''}
                              {def.artifact.radPerSec}/s
                            </span>
                          ) : null}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => onBuy(def.id)}
                      disabled={lockedByQuests || !canAfford || alreadyOwnedNonStack}
                      className="px-3.5 py-2.5 sm:py-2 bg-[#c28b2c] hover:bg-[#d49d3b] active:bg-[#e5ae4d] disabled:bg-[#272a26] disabled:text-[#666b64] disabled:cursor-not-allowed text-[#0d0f0d] font-semibold text-xs font-mono-num rounded cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                    >
                      {lockedByQuests ? (
                        `${def.price.toLocaleString(localeStr)} RU · ${t.requiresAllQuestsBadge}`
                      ) : alreadyOwnedNonStack ? (
                        t.ownedBadge
                      ) : traderDiscount > 0 ? (
                        <>
                          <span className="line-through opacity-60 text-[10px]">
                            {def.price}
                          </span>
                          <span>{discountedPrice} RU</span>
                        </>
                      ) : (
                        `${discountedPrice} RU`
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

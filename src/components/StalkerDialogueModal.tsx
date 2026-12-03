import React, { useState } from 'react';
import { getTranslations } from '../data/i18n';
import {
  CAMPFIRE_GUITAR_LINES,
  CAMPFIRE_JOKES,
  CAMPFIRE_PROP_LINES,
  getDialogueNpcProfile,
} from '../data/stalkers';
import { GameLanguage, StalkerPropKind } from '../types/game';
import { Compass, MessageSquare, Music, Smile, Utensils, X } from 'lucide-react';

interface StalkerDialogueModalProps {
  language: GameLanguage;
  npcId: string;
  onTriggerCampfireProp?: (npcId: string, prop: StalkerPropKind) => void;
  onClose: () => void;
}

export const StalkerDialogueModal: React.FC<StalkerDialogueModalProps> = ({
  language,
  npcId,
  onTriggerCampfireProp,
  onClose,
}) => {
  const t = getTranslations(language);
  const npc = getDialogueNpcProfile(npcId);
  const [storyIndex, setStoryIndex] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [jokeIndex, setJokeIndex] = useState(() =>
    npc?.kind === 'faction' ? 0 : Math.floor(Math.random() * CAMPFIRE_JOKES.length)
  );
  const [reply, setReply] = useState<string>(() => {
    if (npc?.kind === 'faction') return npc.greeting;
    return npc?.isCampfire ? t.campfireGreeting : t.zoneGreeting;
  });

  if (!npc) return null;

  const factionBadge =
    npc.kind === 'faction'
      ? npc.faction === 'duty'
        ? { label: t.factionDuty, cls: 'bg-red-950/80 border-red-700/60 text-red-300' }
        : npc.faction === 'freedom'
        ? { label: t.factionFreedom, cls: 'bg-lime-950/80 border-lime-700/60 text-lime-300' }
        : npc.faction === 'bandit'
        ? { label: t.factionBandit, cls: 'bg-amber-950/80 border-amber-700/60 text-amber-300' }
        : { label: t.factionMerc, cls: 'bg-sky-950/80 border-sky-700/60 text-sky-300' }
      : null;

  const handleTellStory = () => {
    const line = npc.stories[storyIndex % npc.stories.length];
    setStoryIndex((i) => i + 1);
    setReply(`«${line}»`);
  };

  const handleAskTip = () => {
    const line = npc.tips[tipIndex % npc.tips.length];
    setTipIndex((i) => i + 1);
    setReply(`«${line}»`);
  };

  const handleTellJoke = () => {
    const jokePool: string[] =
      npc.kind === 'faction'
        ? [
            ...npc.jokes.map((j) => `«${j}»`),
            ...CAMPFIRE_JOKES.map((j) => {
              const cleanSetup = j.setup.replace(/^(Серый|Димон|Толик):\s*«?/, '').replace(/»$/, '');
              const cleanPunch = j.punchline.replace(/^(Серый|Димон|Толик):\s*«?/, '').replace(/»$/, '');
              return `«${cleanSetup} ${cleanPunch}»`;
            }),
          ]
        : CAMPFIRE_JOKES.map((j) => {
            const reaction = j.reactors[0];
            return `${j.setup} ${j.punchline}${reaction ? ` — ${reaction.line}` : ''}`;
          });

    const chosen = jokePool[jokeIndex % jokePool.length];
    setJokeIndex((i) => i + 1);
    setReply(chosen);
  };

  const handlePullSnack = (kind: 'sausage' | 'bread' | 'vodka') => {
    onTriggerCampfireProp?.(npc.id, kind);
    const lines = CAMPFIRE_PROP_LINES[kind];
    const line = lines[Math.floor(Math.random() * lines.length)];
    const label =
      kind === 'sausage'
        ? `${npc.name} (${t.sausage}):`
        : kind === 'bread'
        ? `${npc.name} (${t.bread}):`
        : `${npc.name} (${t.vodka}):`;
    setReply(`${label} ${line}`);
  };

  const handlePlayGuitar = () => {
    onTriggerCampfireProp?.(npc.id, 'guitar');
    setReply(CAMPFIRE_GUITAR_LINES[Math.floor(Math.random() * CAMPFIRE_GUITAR_LINES.length)]);
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/78 p-4">
      <div className="w-full max-w-2xl bg-[#131713] border border-[#3a4238] rounded flex flex-col overflow-hidden text-[#e5e2d9]">
        <div className="flex items-center justify-between px-6 py-4 bg-[#1a1f1a] border-b border-white/10">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display text-2xl tracking-wide text-[#d4a348]">{npc.name}</h2>
              {factionBadge && (
                <span className={`px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider border rounded ${factionBadge.cls}`}>
                  {factionBadge.label}
                </span>
              )}
            </div>
            <p className="text-xs text-[#9ca396] mt-0.5">{npc.role}</p>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#252a25] hover:bg-[#313831] border border-white/10 rounded text-xs cursor-pointer whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            <span>{t.leaveBtn} [Esc]</span>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-[#181d18] border border-white/10 p-4 rounded text-sm leading-relaxed text-[#ece9df]">
            {reply}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={handleTellStory}
              className="flex items-center gap-2.5 px-4 py-3 bg-[#1d241d] hover:bg-[#273127] border border-white/12 rounded text-xs text-left cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#d4a348] shrink-0" />
              <span>{t.askStory}</span>
            </button>

            <button
              onClick={handleAskTip}
              className="flex items-center gap-2.5 px-4 py-3 bg-[#1d241d] hover:bg-[#273127] border border-white/12 rounded text-xs text-left cursor-pointer"
            >
              <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.askTip}</span>
            </button>

            <button
              onClick={handleTellJoke}
              className="flex items-center gap-2.5 px-4 py-3 bg-[#1d241d] hover:bg-[#273127] border border-white/12 rounded text-xs text-left cursor-pointer"
            >
              <Smile className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{t.askJoke}</span>
            </button>

            {npc.isCampfire && (
              <button
                onClick={handlePlayGuitar}
                className="flex items-center gap-2.5 px-4 py-3 bg-[#1d241d] hover:bg-[#273127] border border-white/12 rounded text-xs text-left cursor-pointer"
              >
                <Music className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{t.playGuitar}</span>
              </button>
            )}
          </div>

          {npc.isCampfire && (
            <div className="pt-2 border-t border-white/10">
              <div className="text-xs text-[#9ca396] mb-2 flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-[#d4a348]" />
                <span>{t.pullOutPocket}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handlePullSnack('sausage')}
                  className="px-3.5 py-2 bg-[#1c211c] hover:bg-[#283028] border border-white/12 rounded text-xs cursor-pointer"
                >
                  {t.sausage}
                </button>
                <button
                  onClick={() => handlePullSnack('bread')}
                  className="px-3.5 py-2 bg-[#1c211c] hover:bg-[#283028] border border-white/12 rounded text-xs cursor-pointer"
                >
                  {t.bread}
                </button>
                <button
                  onClick={() => handlePullSnack('vodka')}
                  className="px-3.5 py-2 bg-[#1c211c] hover:bg-[#283028] border border-white/12 rounded text-xs cursor-pointer"
                >
                  {t.vodka}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

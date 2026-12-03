import React from 'react';
import { ITEM_CATALOG } from '../data/catalog';
import { getTranslations } from '../data/i18n';
import { FACTION_LEADERS } from '../data/stalkers';
import { GameLanguage, PlayerFaction, QuestDef, Waypoint } from '../types/game';
import { CheckCircle2, Crosshair, MapPin, Shield, Skull, Users, X } from 'lucide-react';

interface FactionLeaderModalProps {
  leaderUnitId: string;
  language: GameLanguage;
  playerFaction: PlayerFaction;
  quests: QuestDef[];
  onAcceptQuest: (questId: string) => void;
  onCompleteQuest: (questId: string) => void;
  onJoinFaction: (faction: 'duty' | 'freedom') => void;
  onSelectWaypoint: (wp: Waypoint) => void;
  onClose: () => void;
}

export const FactionLeaderModal: React.FC<FactionLeaderModalProps> = ({
  leaderUnitId,
  language,
  playerFaction,
  quests,
  onAcceptQuest,
  onCompleteQuest,
  onJoinFaction,
  onSelectWaypoint,
  onClose,
}) => {
  const t = getTranslations(language);
  const localeStr = language === 'uk' ? 'uk-UA' : language === 'en' ? 'en-US' : 'ru-RU';
  const leader = FACTION_LEADERS.find((l) => l.id === leaderUnitId);
  if (!leader) return null;

  const isDuty = leader.faction === 'duty';
  const accentText = isDuty ? 'text-red-400' : 'text-lime-400';
  const accentBorder = isDuty ? 'border-red-500/40' : 'border-lime-500/40';
  const accentBg = isDuty ? 'bg-red-700 hover:bg-red-600' : 'bg-lime-600 hover:bg-lime-500';

  const isMember = playerFaction === leader.faction;
  const isRival = playerFaction !== 'loner' && playerFaction !== leader.faction;

  const initQuests = leader.questIds
    .map((id) => quests.find((q) => q.id === id))
    .filter((q): q is QuestDef => Boolean(q));
  const warQuest = quests.find((q) => q.id === leader.warQuestId);

  const completedInitCount = initQuests.filter((q) => q.status === 'completed').length;
  const canJoin = !isMember && !isRival && completedInitCount >= initQuests.length;
  const suitDef = ITEM_CATALOG[leader.suitRewardId];

  const renderQuestCard = (q: QuestDef) => {
    const prog = Math.min(q.requiredCount, q.progress || 0);
    const isPreCompleted = q.status === 'available' && prog >= q.requiredCount;
    const isReady = q.status !== 'completed' && prog >= q.requiredCount;
    const rewardItem = q.rewardItemId ? ITEM_CATALOG[q.rewardItemId] : null;

    return (
      <div
        key={q.id}
        className="p-3.5 bg-[#191d19] border border-white/10 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-[#f0ede4]">{q.title}</span>
            {q.status === 'completed' ? (
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-900/50 text-emerald-300 border border-emerald-500/30">
                {t.statusDone}
              </span>
            ) : isPreCompleted ? (
              <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-emerald-900/45 text-emerald-300 border border-emerald-500/35">
                {t.preCompletedBadge} ({prog}/{q.requiredCount})
              </span>
            ) : q.status === 'active' || prog > 0 ? (
              <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-500/30">
                {t.statusProgress} {prog}/{q.requiredCount}
              </span>
            ) : (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#232823] text-[#9ca396]">
                {t.statusAvailable}
              </span>
            )}
          </div>
          <p className="text-xs text-[#9ca396] mt-1 leading-relaxed">{q.description}</p>
          <div className="text-xs font-mono-num text-[#d4a348] mt-1.5">
            {t.rewardLabel} {q.rewardRubles.toLocaleString(localeStr)} RU
            {rewardItem ? ` + ${rewardItem.name}` : ''}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {q.status === 'active' && !isReady && (
            <button
              onClick={() => {
                onSelectWaypoint({
                  id: q.id,
                  label: q.title,
                  x: q.markerX,
                  z: q.markerZ,
                  kind: 'quest',
                });
                onClose();
              }}
              className="flex items-center gap-1 px-3 py-2 bg-[#232a24] hover:bg-[#2d382f] border border-white/12 rounded text-xs text-emerald-300 cursor-pointer whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{t.onMapBtn}</span>
            </button>
          )}

          {q.status === 'available' && !isReady && (
            <button
              onClick={() => onAcceptQuest(q.id)}
              className="px-4 py-2 bg-[#c28b2c] hover:bg-[#d49d3b] text-[#0d0f0d] font-semibold text-xs rounded cursor-pointer whitespace-nowrap"
            >
              {t.acceptQuestBtn}
            </button>
          )}

          {isReady && (
            <button
              onClick={() => onCompleteQuest(q.id)}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs rounded cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isPreCompleted ? t.skipCompletedQuestBtn : t.turnInQuestBtn}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/82 p-2 sm:p-4 md:p-8">
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#131713] border border-[#3a4238] rounded flex flex-col overflow-hidden text-[#e5e2d9]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 bg-[#1a1f1a] border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <Shield className={`w-6 h-6 shrink-0 ${accentText}`} />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-lg sm:text-2xl tracking-wide text-[#f0ede4] truncate">
                  {leader.name}
                </h2>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded bg-black/40 border ${accentBorder} ${accentText}`}>
                  {leader.factionName}
                </span>
              </div>
              <p className="text-xs text-[#9ca396] mt-0.5 truncate">{leader.role}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#252a25] hover:bg-[#313831] border border-white/10 rounded text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{t.leaveBtn}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Commander Greeting */}
          <div className={`bg-[#181d18] border ${accentBorder} p-4 rounded text-xs sm:text-sm leading-relaxed text-[#ece9df]`}>
            <p>{isMember ? leader.greetingMember : leader.greetingNeutral}</p>
            <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center gap-2 text-xs text-[#b8c4b5]">
              <Users className="w-3.5 h-3.5 shrink-0 text-[#d4a348]" />
              <span>{isDuty ? t.dutyAllyInfo : t.freedomAllyInfo}</span>
            </div>
          </div>

          {/* Faction Initiation Quests */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-[#9ca396] flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-[#d4a348]" />
                <span>
                  {t.initQuestsHeader} ({completedInitCount}/{initQuests.length})
                </span>
              </h3>
              {isMember && (
                <span className={`text-xs font-semibold ${accentText}`}>
                  {t.memberOf} {leader.factionName}
                </span>
              )}
            </div>

            <div className="space-y-2.5">{initQuests.map(renderQuestCard)}</div>
          </div>

          {/* Join Faction Block */}
          {!isMember && !isRival && (
            <div className={`p-4 rounded border ${canJoin ? accentBorder : 'border-white/10'} bg-[#171c17]`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#f0ede4]">
                    {t.joinSectionTitle} {leader.factionName}
                  </div>
                  <div className="text-xs text-[#9ca396] mt-1">
                    {t.oathRewardPrefix}{' '}
                    <span className="text-[#d4a348] font-medium">{suitDef?.name}</span> + 5 000 RU.
                  </div>
                  <div className="text-xs text-amber-300/95 mt-1 flex items-center gap-1.5">
                    <Skull className="w-3.5 h-3.5 shrink-0 text-red-400" />
                    <span>{isDuty ? t.dutyJoinWarn : t.freedomJoinWarn}</span>
                  </div>
                </div>

                <button
                  onClick={() => onJoinFaction(leader.faction)}
                  disabled={!canJoin}
                  className={`px-4 py-2.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    canJoin
                      ? `${accentBg} ${isDuty ? 'text-white' : 'text-black'}`
                      : 'bg-[#252925] text-[#6d736c] cursor-not-allowed'
                  }`}
                >
                  {canJoin
                    ? `${t.joinFactionBtn} ${leader.factionName}`
                    : `${t.completeTasksFirst} (${completedInitCount}/${initQuests.length})`}
                </button>
              </div>
            </div>
          )}

          {/* Post-Joining Faction War Mission */}
          {isMember && warQuest && (
            <div>
              <h3 className="text-xs uppercase tracking-wider font-semibold text-[#9ca396] mb-2.5">
                {t.warMissionHeader}
              </h3>
              {renderQuestCard(warQuest)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

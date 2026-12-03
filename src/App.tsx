import { useCallback, useEffect, useRef, useState } from 'react';
import { CorpseLootModal } from './components/CorpseLootModal';
import { FactionLeaderModal } from './components/FactionLeaderModal';
import { GameActionsRef, GameCanvas } from './components/GameCanvas';
import { IntroCutsceneHUD } from './components/IntroCutsceneHUD';
import { MobileControls } from './components/MobileControls';
import { PaintingClueModal } from './components/PaintingClueModal';
import { PdaModal } from './components/PdaModal';
import { PlayerHUD } from './components/PlayerHUD';
import { SettingsSaveModal } from './components/SettingsSaveModal';
import { StalkerDialogueModal } from './components/StalkerDialogueModal';
import { TraderModal } from './components/TraderModal';
import { INITIAL_QUESTS, INITIAL_STASHES, ITEM_CATALOG } from './data/catalog';
import { getTranslations } from './data/i18n';
import { FACTION_LEADERS } from './data/stalkers';
import { soundEngine } from './engine/audio';
import {
  deleteSaveSlot,
  getLatestSave,
  loadAllSaves,
  loadSettings,
  saveSettings,
  writeSaveSlot,
} from './engine/saveSystem';
import {
  ControlMode,
  CorpseLootData,
  FactionUnitKind,
  GameSettings,
  GraphicsQuality,
  HudSnapshot,
  InventoryEntry,
  MissionGuidance,
  MutantType,
  PlayerFaction,
  QuestDef,
  SaveSlotData,
  StashDef,
  Waypoint,
  WinterQuestStatus,
} from './types/game';

const INITIAL_INVENTORY: InventoryEntry[] = [
  { itemId: 'pm_pistol', quantity: 1 },
  { itemId: 'ammo_9x18', quantity: 3 },
  { itemId: 'suit_rookie', quantity: 1 },
  { itemId: 'medkit_basic', quantity: 2 },
  { itemId: 'bandage', quantity: 2 },
  { itemId: 'grenade_rgd5', quantity: 1 },
];

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  location: 'bunker',
  timeOfDay: 'day',
  hp: 100,
  maxHp: 100,
  armor: 0.12,
  stamina: 100,
  radiation: 0,
  bleeding: 0,
  rubles: 3800,
  activeWeaponId: 'pm_pistol',
  activeWeaponName: 'ПМм (Пистолет Макарова)',
  magAmmo: 8,
  reserveAmmo: 72,
  reloading: false,
  equippedSuitId: 'suit_rookie',
  equippedSuitName: 'Куртка новичка',
  medkitsCount: 2,
  bandagesCount: 2,
  grenadesCount: 1,
  activeGrenadeId: 'grenade_rgd5',
  playerFaction: 'loner',
  hostileFactions: { duty: false, freedom: false },
  isSprinting: false,
  sprintToggled: false,
  flashlightOn: false,
  aiming: false,
  interactPrompt: null,
  interactActionType: null,
  anomalyProximity: 0,
  radiationProximity: 0,
  inForbiddenZone: false,
  nearbyCampfireLine: null,
  playerX: 0,
  playerZ: 0,
  playerYaw: 0,
  cutsceneSubtitle: '',
  cutsceneTimer: 0,
  cutsceneMonolithKills: 0,
  pointerLocked: false,
  hitMarkerTimer: 0,
  damageFlash: 0,
  toastMessage: null,
  killsTotal: 0,
  emissionPhase: 'idle',
  emissionTimer: 0,
  emissionSheltered: false,
  season: 'summer',
  hasAxe: false,
  winterQuestStatus: 'available',
  fireplaceLogs: 0,
  fireplaceHeat: 75,
  fireplaceExtinguished: false,
  traderDiscount: 0,
};

export default function App() {
  const actionsRef = useRef<GameActionsRef | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [saves, setSaves] = useState<Record<string, SaveSlotData>>(() => loadAllSaves());

  const [inventory, setInventory] = useState<InventoryEntry[]>(INITIAL_INVENTORY);
  const [rubles, setRubles] = useState<number>(3800);
  const [traderTier, setTraderTier] = useState<number>(1);
  const [equippedWeapons, setEquippedWeapons] = useState<{
    pistol: string;
    primary: string;
    axe?: string;
  }>({
    pistol: 'pm_pistol',
    primary: '',
  });
  const [equippedSuitId, setEquippedSuitId] = useState<string>('suit_rookie');
  const [stashes, setStashes] = useState<StashDef[]>(() =>
    INITIAL_STASHES.map((s) => ({ ...s }))
  );
  const [quests, setQuests] = useState<QuestDef[]>(() =>
    INITIAL_QUESTS.map((q) => ({ ...q }))
  );
  const [activeWaypoint, setActiveWaypoint] = useState<Waypoint | null>({
    id: INITIAL_STASHES[0].id,
    label: INITIAL_STASHES[0].name,
    x: INITIAL_STASHES[0].x,
    z: INITIAL_STASHES[0].z,
    kind: 'stash',
  });

  const [traderOpen, setTraderOpen] = useState(false);
  const [pdaOpen, setPdaOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [talkingNpcId, setTalkingNpcId] = useState<string | null>(null);
  const [factionLeaderId, setFactionLeaderId] = useState<string | null>(null);
  const [corpseLoot, setCorpseLoot] = useState<CorpseLootData | null>(null);
  const [paintingUrl, setPaintingUrl] = useState<string | null>(null);

  const [playerFaction, setPlayerFaction] = useState<PlayerFaction>('loner');
  const [hostileFactions, setHostileFactions] = useState<{ duty: boolean; freedom: boolean }>({
    duty: false,
    freedom: false,
  });
  const [winterQuestStatus, setWinterQuestStatus] = useState<WinterQuestStatus>('available');
  const [fireplaceLogs, setFireplaceLogs] = useState<number>(0);
  const traderDiscount = fireplaceLogs >= 12 ? 0.3 : fireplaceLogs >= 6 ? 0.15 : 0;

  const inventoryRef = useRef(inventory);
  inventoryRef.current = inventory;
  const fireplaceLogsRef = useRef(fireplaceLogs);
  fireplaceLogsRef.current = fireplaceLogs;

  const [victoryBannerVisible, setVictoryBannerVisible] = useState(false);
  const victoryShownRef = useRef(false);

  const modalOpen =
    traderOpen ||
    pdaOpen ||
    settingsOpen ||
    Boolean(talkingNpcId) ||
    Boolean(factionLeaderId) ||
    Boolean(corpseLoot) ||
    Boolean(paintingUrl);

  // Keep soundEngine muted state synced
  useEffect(() => {
    soundEngine.muted = settings.muted;
  }, [settings.muted]);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const addItemToInventory = useCallback(
    (inv: InventoryEntry[], itemId: string, quantity: number): InventoryEntry[] => {
      const def = ITEM_CATALOG[itemId];
      if (!def) return inv;
      const next = [...inv];
      if (def.stackable) {
        const idx = next.findIndex((i) => i.itemId === itemId);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        } else {
          next.push({ itemId, quantity });
        }
      } else {
        for (let c = 0; c < quantity; c++) {
          if (!next.some((i) => i.itemId === itemId)) {
            next.push({ itemId, quantity: 1 });
          } else {
            const idx = next.findIndex((i) => i.itemId === itemId);
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          }
        }
      }
      return next;
    },
    []
  );

  // Save / Load Handlers
  const handleSaveSlot = useCallback(
    (slotId: string, label: string) => {
      if (!actionsRef.current) return;
      const engine = actionsRef.current.getEngineSaveState();
      const saveData: SaveSlotData = {
        slotId,
        label,
        savedAt: Date.now(),
        rubles,
        traderTier,
        inventory: inventory.map((i) => ({ ...i })),
        equippedWeapons: { ...equippedWeapons },
        equippedSuitId,
        stashes: stashes.map((s) => ({ ...s })),
        quests: quests.map((q) => ({ ...q })),
        activeWaypoint: activeWaypoint ? { ...activeWaypoint } : null,
        engine,
      };
      const updated = writeSaveSlot(saveData);
      setSaves(updated);
      if (slotId !== 'auto') {
        soundEngine.playPdaBeep();
        actionsRef.current.showToastMessage(`Игра сохранена (${label})`);
      }
    },
    [rubles, traderTier, inventory, equippedWeapons, equippedSuitId, stashes, quests, activeWaypoint]
  );

  const handleLoadSlot = useCallback(
    (slotId: string) => {
      const all = loadAllSaves();
      const data = all[slotId];
      if (!data || !actionsRef.current) return;
      setRubles(data.rubles);
      setTraderTier(data.traderTier);
      setInventory(data.inventory.map((i) => ({ ...i })));
      setEquippedWeapons({
        pistol: data.equippedWeapons.pistol,
        primary: data.equippedWeapons.primary,
        axe:
          data.equippedWeapons.axe ||
          (data.inventory.some((i) => i.itemId === 'chainsaw')
            ? 'chainsaw'
            : data.inventory.some((i) => i.itemId === 'axe_tool')
            ? 'axe_tool'
            : undefined),
      });
      setEquippedSuitId(data.equippedSuitId);
      setStashes(data.stashes.map((s) => ({ ...s })));
      const savedQuestMap = new Map(data.quests.map((q) => [q.id, q]));
      const mergedQuests = INITIAL_QUESTS.map((def) =>
        savedQuestMap.has(def.id) ? { ...def, ...savedQuestMap.get(def.id)! } : { ...def }
      );
      setQuests(mergedQuests);
      const loadedStoryDone = mergedQuests
        .filter((q) => !q.faction)
        .every((q) => q.status === 'completed');
      victoryShownRef.current = loadedStoryDone;
      setVictoryBannerVisible(false);
      setActiveWaypoint(data.activeWaypoint ? { ...data.activeWaypoint } : null);
      setPlayerFaction(data.engine.playerFaction || 'loner');
      setHostileFactions(data.engine.hostileFactions || { duty: false, freedom: false });
      const loadedLogs = data.engine.fireplaceLogs || 0;
      setFireplaceLogs(loadedLogs);
      setWinterQuestStatus(
        data.engine.winterQuestStatus || (loadedLogs >= 6 ? 'completed' : 'available')
      );
      setSettingsOpen(false);
      setTraderOpen(false);
      setPdaOpen(false);
      setTalkingNpcId(null);
      setFactionLeaderId(null);
      setCorpseLoot(null);
      setPaintingUrl(null);
      actionsRef.current.loadEngineSaveState(data.engine, data.stashes);
      actionsRef.current.requestPointerLock();
    },
    []
  );

  const handleDeleteSlot = useCallback((slotId: string) => {
    const updated = deleteSaveSlot(slotId);
    setSaves(updated);
  }, []);

  const handleQuickLoad = useCallback(() => {
    const latest = getLatestSave();
    if (latest) handleLoadSlot(latest.slotId);
  }, [handleLoadSlot]);

  const resetNewGameState = useCallback(() => {
    setInventory(INITIAL_INVENTORY.map((i) => ({ ...i })));
    setRubles(3800);
    setTraderTier(1);
    setEquippedWeapons({ pistol: 'pm_pistol', primary: '' });
    setEquippedSuitId('suit_rookie');
    setStashes(INITIAL_STASHES.map((s) => ({ ...s, loot: s.loot.map((l) => ({ ...l })) })));
    setQuests(INITIAL_QUESTS.map((q) => ({ ...q })));
    setActiveWaypoint({
      id: INITIAL_STASHES[0].id,
      label: INITIAL_STASHES[0].name,
      x: INITIAL_STASHES[0].x,
      z: INITIAL_STASHES[0].z,
      kind: 'stash',
    });
    setPlayerFaction('loner');
    setHostileFactions({ duty: false, freedom: false });
    setWinterQuestStatus('available');
    setFireplaceLogs(0);
    victoryShownRef.current = false;
    setVictoryBannerVisible(false);
    setSettingsOpen(false);
    setTraderOpen(false);
    setPdaOpen(false);
    setTalkingNpcId(null);
    setFactionLeaderId(null);
    setCorpseLoot(null);
    setPaintingUrl(null);
  }, []);

  const handleExitToMainMenu = useCallback(
    (saveFirst: boolean) => {
      if (saveFirst && hud.phase === 'playing') {
        handleSaveSlot('auto', 'Автосохранение');
      }
      setSettingsOpen(false);
      setTraderOpen(false);
      setPdaOpen(false);
      setTalkingNpcId(null);
      setFactionLeaderId(null);
      setCorpseLoot(null);
      setPaintingUrl(null);
      setVictoryBannerVisible(false);
      actionsRef.current?.exitToMainMenu();
      setHud((prev) => ({ ...prev, phase: 'title', pointerLocked: false }));
    },
    [hud.phase, handleSaveSlot]
  );

  // Close modals on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (
          traderOpen ||
          pdaOpen ||
          settingsOpen ||
          talkingNpcId ||
          factionLeaderId ||
          corpseLoot ||
          paintingUrl
        ) {
          setTraderOpen(false);
          setPdaOpen(false);
          setSettingsOpen(false);
          setTalkingNpcId(null);
          setFactionLeaderId(null);
          setCorpseLoot(null);
          setPaintingUrl(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [traderOpen, pdaOpen, settingsOpen, talkingNpcId, factionLeaderId, corpseLoot, paintingUrl]);

  const handleBuy = (itemId: string) => {
    const def = ITEM_CATALOG[itemId];
    if (!def) return;
    if (itemId === 'chainsaw' && settings.season !== 'winter') return;
    if (
      def.requiresAllStoryQuests &&
      !quests.filter((q) => !q.faction).every((q) => q.status === 'completed')
    ) {
      return;
    }
    if (!def.stackable && inventoryRef.current.some((i) => i.itemId === itemId)) return;
    const buyPrice =
      traderDiscount > 0 ? Math.max(1, Math.round(def.price * (1 - traderDiscount))) : def.price;
    if (rubles < buyPrice) return;
    soundEngine.playPickup();
    setRubles((r) => r - buyPrice);
    setInventory((prev) => addItemToInventory(prev, itemId, 1));

    if (def.category === 'weapon' && def.weapon) {
      setEquippedWeapons((prev) => ({
        ...prev,
        [def.weapon!.slot]: itemId,
      }));
      actionsRef.current?.equipWeapon(itemId);
    } else if (def.category === 'suit') {
      setEquippedSuitId(itemId);
    }
  };

  const handleSell = (itemId: string) => {
    const def = ITEM_CATALOG[itemId];
    if (!def || def.category === 'document' || def.category === 'key') return;
    soundEngine.playPickup();
    setInventory((prev) => {
      const idx = prev.findIndex((i) => i.itemId === itemId);
      if (idx === -1) return prev;
      const next = [...prev];
      if (next[idx].quantity > 1) {
        next[idx] = { ...next[idx], quantity: next[idx].quantity - 1 };
      } else {
        next.splice(idx, 1);
      }
      return next;
    });
    setRubles((r) => r + def.sellPrice);
  };

  const handleTurnInQuest = (questId: string) => {
    const quest = quests.find((q) => q.id === questId);
    if (!quest || quest.status === 'completed') return;
    soundEngine.playPickup();

    setInventory((prev) => {
      let next = prev.filter((i) => i.itemId !== quest.targetId);
      if (quest.rewardItemId) {
        next = addItemToInventory(next, quest.rewardItemId, 1);
      }
      return next;
    });

    setRubles((r) => r + quest.rewardRubles);
    if (quest.unlockTier) {
      setTraderTier((t) => Math.max(t, quest.unlockTier!));
    }
    if (quest.rewardItemId && ITEM_CATALOG[quest.rewardItemId]?.category === 'suit') {
      setEquippedSuitId(quest.rewardItemId);
    }

    setQuests((prev) =>
      prev.map((q) => (q.id === questId ? { ...q, status: 'completed' } : q))
    );
    setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
  };

  const handleLootStash = useCallback(
    (stashId: string) => {
      const target = stashes.find((s) => s.id === stashId);
      if (!target || target.looted) return;
      setStashes((prev) =>
        prev.map((s) => (s.id === stashId ? { ...s, looted: true } : s))
      );
      setInventory((prev) => {
        let next = [...prev];
        target.loot.forEach((l) => {
          next = addItemToInventory(next, l.itemId, l.quantity);
        });
        return next;
      });
      target.loot.forEach((l) => {
        const def = ITEM_CATALOG[l.itemId];
        if (def?.category === 'weapon' && def.weapon?.slot === 'primary') {
          setEquippedWeapons((prev) => {
            if (prev.primary) return prev;
            actionsRef.current?.equipWeapon(l.itemId);
            return { ...prev, primary: l.itemId };
          });
        }
      });
      setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
    },
    [stashes, addItemToInventory, handleSaveSlot]
  );

  const handleCollectArtifact = useCallback(
    (itemId: string) => {
      setInventory((prev) => addItemToInventory(prev, itemId, 1));
    },
    [addItemToInventory]
  );

  const handleLootSecretStash = useCallback(() => {
    setInventory((prev) => addItemToInventory(prev, 'key_sidorovich_locker', 1));
    setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
  }, [addItemToInventory, handleSaveSlot]);

  const handleUnlockFreedomLocker = useCallback(() => {
    setInventory((prev) => {
      const idx = prev.findIndex((i) => i.itemId === 'key_sidorovich_locker');
      const next = [...prev];
      if (idx !== -1) {
        if (next[idx].quantity > 1) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity - 1 };
        } else {
          next.splice(idx, 1);
        }
      }
      return addItemToInventory(next, 'suit_freedom_exo', 1);
    });
    setEquippedSuitId('suit_freedom_exo');
    actionsRef.current?.showToastMessage(
      'Шкафчик открыт! Получен Экзоскелет «Свободы»!'
    );
    setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
  }, [addItemToInventory, handleSaveSlot]);

  const handlePickupAxe = useCallback(() => {
    setInventory((prev) => addItemToInventory(prev, 'axe_tool', 1));
    setEquippedWeapons((prev) => ({ ...prev, axe: prev.axe || 'axe_tool' }));
    setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
  }, [addItemToInventory, handleSaveSlot]);

  const handleChopWood = useCallback(
    (logsAdded: number) => {
      setInventory((prev) => addItemToInventory(prev, 'wood_log', logsAdded));
    },
    [addItemToInventory]
  );

  const handleDepositFireplaceLogs = useCallback(
    (triggers100Bonus: boolean): number => {
      const logCount = inventoryRef.current.find((i) => i.itemId === 'wood_log')?.quantity || 0;
      if (logCount <= 0) return 0;

      setInventory((prev) => prev.filter((i) => i.itemId !== 'wood_log'));
      const baseEarned = logCount * 350;
      const totalEarned = baseEarned + (triggers100Bonus ? 3000 : 0);
      setRubles((r) => r + totalEarned);

      const prevLogs = fireplaceLogsRef.current;
      const nextLogs = prevLogs + logCount;
      setFireplaceLogs(nextLogs);
      if (nextLogs >= 6) {
        setWinterQuestStatus('completed');
      }

      const lang = settings.language;
      const discountMsg =
        prevLogs < 12 && nextLogs >= 12
          ? lang === 'en'
            ? ' 30% Sidorovich discount unlocked!'
            : lang === 'uk'
            ? ' Відкрито знижку 30% у Сидоровича!'
            : ' Открыта скидка 30% у Сидоровича!'
          : prevLogs < 6 && nextLogs >= 6
          ? lang === 'en'
            ? ' 15% Sidorovich discount active!'
            : lang === 'uk'
            ? ' Активовано знижку 15% у Сидоровича!'
            : ' Активна скидка 15% у Сидоровича!'
          : '';

      if (triggers100Bonus) {
        actionsRef.current?.showToastMessage(
          lang === 'en'
            ? `Fireplace heated to 100%! +${baseEarned} RU + 3,000 RU bonus from Sidorovich!${discountMsg}`
            : lang === 'uk'
            ? `Камін прогріто на 100%! +${baseEarned} RU + 3 000 RU премія від Сидоровича!${discountMsg}`
            : `Камин прогрет на 100%! +${baseEarned} RU и +3 000 RU премия от Сидоровича!${discountMsg}`
        );
      } else if (discountMsg) {
        actionsRef.current?.showToastMessage(
          lang === 'en'
            ? `Added ${logCount} logs (+${totalEarned} RU).${discountMsg}`
            : lang === 'uk'
            ? `Підкинуто дров: ${logCount} (+${totalEarned} RU).${discountMsg}`
            : `В камин положено дров: ${logCount} (+${totalEarned} RU).${discountMsg}`
        );
      } else {
        actionsRef.current?.showToastMessage(
          lang === 'en'
            ? `Added ${logCount} logs to fireplace (+${totalEarned} RU). Total: ${nextLogs}`
            : lang === 'uk'
            ? `Підкинуто дров у камін: ${logCount} (+${totalEarned} RU). Всього: ${nextLogs}`
            : `В камин загружено дров: ${logCount} (+${totalEarned} RU). Всего в печи: ${nextLogs}`
        );
      }

      setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
      return logCount;
    },
    [handleSaveSlot, settings.language]
  );

  const handleAcceptWinterQuest = useCallback(() => {
    soundEngine.playPdaBeep();
    setWinterQuestStatus(fireplaceLogsRef.current >= 6 ? 'completed' : 'active');
    actionsRef.current?.showToastMessage(
      'Контракт Сидоровича принят: возьмите топор у камина и нарубите дров!'
    );
  }, []);

  const handleTakeCorpseItem = useCallback(
    (corpseId: string, itemId: string) => {
      if (!corpseLoot || corpseLoot.corpseId !== corpseId) return;
      const entry = corpseLoot.items.find((i) => i.itemId === itemId);
      if (!entry) return;
      soundEngine.playPickup();
      setInventory((prev) => addItemToInventory(prev, entry.itemId, entry.quantity));

      const def = ITEM_CATALOG[entry.itemId];
      if (def?.category === 'weapon' && def.weapon?.slot === 'primary') {
        setEquippedWeapons((prev) => {
          if (prev.primary) return prev;
          actionsRef.current?.equipWeapon(entry.itemId);
          return { ...prev, primary: entry.itemId };
        });
      }

      actionsRef.current?.takeCorpseLoot(corpseId, itemId);
      const remaining = corpseLoot.items.filter((i) => i.itemId !== itemId);
      if (remaining.length === 0) {
        setCorpseLoot(null);
        actionsRef.current?.requestPointerLock();
      } else {
        setCorpseLoot({ ...corpseLoot, items: remaining });
      }
      setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
    },
    [corpseLoot, addItemToInventory, handleSaveSlot]
  );

  const handleTakeAllCorpse = useCallback(
    (corpseId: string) => {
      if (!corpseLoot || corpseLoot.corpseId !== corpseId) return;
      soundEngine.playPickup();
      setInventory((prev) => {
        let next = [...prev];
        corpseLoot.items.forEach((entry) => {
          next = addItemToInventory(next, entry.itemId, entry.quantity);
        });
        return next;
      });
      corpseLoot.items.forEach((entry) => {
        const def = ITEM_CATALOG[entry.itemId];
        if (def?.category === 'weapon' && def.weapon?.slot === 'primary') {
          setEquippedWeapons((prev) => {
            if (prev.primary) return prev;
            actionsRef.current?.equipWeapon(entry.itemId);
            return { ...prev, primary: entry.itemId };
          });
        }
      });
      actionsRef.current?.takeCorpseLoot(corpseId);
      setCorpseLoot(null);
      actionsRef.current?.requestPointerLock();
      setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
    },
    [corpseLoot, addItemToInventory, handleSaveSlot]
  );

  const handleEquipItem = (itemId: string) => {
    const def = ITEM_CATALOG[itemId];
    if (!def) return;
    if (def.category === 'weapon' && def.weapon) {
      setEquippedWeapons((prev) => ({
        ...prev,
        [def.weapon!.slot]: itemId,
      }));
      actionsRef.current?.equipWeapon(itemId);
    } else if (def.category === 'suit') {
      setEquippedSuitId(itemId);
    }
  };

  const handleUseConsumable = (itemId: string) => {
    if (itemId === 'bandage') {
      actionsRef.current?.useBandage();
    } else {
      actionsRef.current?.useMedkit(itemId);
    }
  };

  const handleEnemyKilled = useCallback((kind: FactionUnitKind | MutantType) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.status === 'completed' || q.targetType !== 'kill' || q.targetId !== kind) {
          return q;
        }
        const cur = q.progress || 0;
        if (cur >= q.requiredCount) return q;
        const nextProg = cur + 1;
        if (nextProg >= q.requiredCount) {
          soundEngine.playPdaBeep();
          actionsRef.current?.showToastMessage(
            q.status === 'available'
              ? `Задание «${q.title}» выполнено заранее — можно пропустить у командира!`
              : `Задание «${q.title}» выполнено! Вернитесь к командиру.`
          );
        } else if (q.status === 'active') {
          actionsRef.current?.showToastMessage(
            `${q.title}: ${nextProg}/${q.requiredCount}`
          );
        }
        return { ...q, progress: nextProg };
      })
    );
  }, []);

  const handleFactionHostile = useCallback(
    (faction: 'duty' | 'freedom') => {
      setHostileFactions((prev) => {
        if (prev[faction]) return prev;
        actionsRef.current?.showToastMessage(
          faction === 'duty'
            ? 'Внимание: группировка «Долг» теперь враждебна к вам!'
            : 'Внимание: группировка «Свобода» теперь враждебна к вам!'
        );
        return { ...prev, [faction]: true };
      });
    },
    []
  );

  const handleAcceptQuest = useCallback((questId: string) => {
    const target = INITIAL_QUESTS.find((q) => q.id === questId);
    setQuests((prev) =>
      prev.map((q) => (q.id === questId && q.status === 'available' ? { ...q, status: 'active' } : q))
    );
    if (target) {
      soundEngine.playPdaBeep();
      setActiveWaypoint({
        id: target.id,
        label: target.title,
        x: target.markerX,
        z: target.markerZ,
        kind: 'quest',
      });
      actionsRef.current?.showToastMessage(`Принято задание: ${target.title}`);
    }
  }, []);

  const handleCompleteQuest = useCallback(
    (questId: string) => {
      const quest = quests.find((q) => q.id === questId);
      if (!quest || quest.status === 'completed') return;
      soundEngine.playPickup();
      setRubles((r) => r + quest.rewardRubles);
      if (quest.rewardItemId) {
        const rewardDef = ITEM_CATALOG[quest.rewardItemId];
        setInventory((prev) => addItemToInventory(prev, quest.rewardItemId!, 1));
        if (rewardDef?.category === 'weapon' && rewardDef.weapon) {
          setEquippedWeapons((prev) => {
            if (prev[rewardDef.weapon!.slot]) return prev;
            actionsRef.current?.equipWeapon(quest.rewardItemId!);
            return { ...prev, [rewardDef.weapon!.slot]: quest.rewardItemId! };
          });
        } else if (rewardDef?.category === 'suit') {
          setEquippedSuitId(quest.rewardItemId);
        }
      }
      setQuests((prev) =>
        prev.map((q) => (q.id === questId ? { ...q, status: 'completed' } : q))
      );
      actionsRef.current?.showToastMessage(`Награда получена: +${quest.rewardRubles} RU`);
      setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
    },
    [quests, addItemToInventory, handleSaveSlot]
  );

  const t = getTranslations(settings.language);

  const handleJoinFaction = useCallback(
    (faction: 'duty' | 'freedom') => {
      soundEngine.playPickup();
      const suitId = faction === 'duty' ? 'suit_duty' : 'suit_freedom';
      const warQuestId = faction === 'duty' ? 'quest_duty_war' : 'quest_freedom_war';

      setPlayerFaction(faction);
      setHostileFactions(
        faction === 'duty'
          ? { duty: false, freedom: true }
          : { duty: true, freedom: false }
      );
      setRubles((r) => r + 5000);
      setInventory((prev) => addItemToInventory(prev, suitId, 1));
      setEquippedSuitId(suitId);
      setQuests((prev) =>
        prev.map((q) => (q.id === warQuestId && q.status === 'available' ? { ...q, status: 'active' } : q))
      );
      actionsRef.current?.showToastMessage(
        faction === 'duty'
          ? 'Вы вступили в «Долг»! Получен ПСЗ-9д и 5 000 RU. «Свобода» теперь ваш враг!'
          : 'Вы вступили в «Свободу»! Получен «Ветер свободы» и 5 000 RU. Бандиты и наёмники теперь ваши союзники, а «Долг» — враг!'
      );
      setTimeout(() => handleSaveSlot('auto', 'Автосохранение'), 80);
    },
    [addItemToInventory, handleSaveSlot]
  );

  const latestSave = Object.values(saves).sort((a, b) => b.savedAt - a.savedAt)[0] || null;
  const storyQuests = quests.filter((q) => !q.faction);
  const allQuestsCompleted = storyQuests.every((q) => q.status === 'completed');

  useEffect(() => {
    if (allQuestsCompleted && hud.phase === 'playing' && !modalOpen && !victoryShownRef.current) {
      victoryShownRef.current = true;
      setVictoryBannerVisible(true);
    }
  }, [allQuestsCompleted, hud.phase, modalOpen]);

  useEffect(() => {
    if (!victoryBannerVisible) return;
    const timer = window.setTimeout(() => {
      setVictoryBannerVisible(false);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [victoryBannerVisible]);

  const completedCount = storyQuests.filter((q) => q.status === 'completed').length;
  const missionGuidance: MissionGuidance = (() => {
    const readyDocQuest = storyQuests.find(
      (q) =>
        q.status !== 'completed' &&
        inventory.some((e) => e.itemId === q.targetId && e.quantity >= q.requiredCount)
    );
    if (readyDocQuest) {
      return {
        kind: 'turnin',
        title: readyDocQuest.title,
        instruction: t.guidanceTurnInSid,
        x: 0,
        z: hud.location === 'bunker' ? -1.6 : 5.1,
        location: 'bunker',
        stepNumber: Math.min(storyQuests.length, completedCount + 1),
        totalSteps: storyQuests.length,
      };
    }

    const readyKillQuest = quests.find(
      (q) =>
        q.status === 'active' &&
        q.targetType === 'kill' &&
        (q.progress || 0) >= q.requiredCount
    );
    if (readyKillQuest) {
      const leader = FACTION_LEADERS.find((l) => l.faction === readyKillQuest.faction);
      const leaderX = leader?.x ?? 104;
      const leaderZ = leader?.z ?? -142;
      return {
        kind: 'turnin',
        title: readyKillQuest.title,
        instruction: `${t.guidanceTurnInCmd} ${readyKillQuest.giver}`,
        x: leaderX,
        z: leaderZ,
        location: 'zone',
        stepNumber: Math.min(storyQuests.length, completedCount + 1),
        totalSteps: storyQuests.length,
      };
    }

    const activeFactionQuest = quests.find((q) => q.faction && q.status === 'active');
    const activeStoryQuest = storyQuests.find((q) => q.status === 'active');
    const activeQuest = activeFactionQuest || activeStoryQuest;
    if (activeQuest) {
      return {
        kind: 'objective',
        title: activeQuest.title,
        instruction:
          activeQuest.targetType === 'kill'
            ? `${t.guidanceTargetCount} ${Math.min(activeQuest.requiredCount, activeQuest.progress || 0)}/${activeQuest.requiredCount}`
            : t.guidanceToObj,
        x: activeQuest.markerX,
        z: activeQuest.markerZ,
        location: 'zone',
        stepNumber: Math.min(storyQuests.length, completedCount + 1),
        totalSteps: storyQuests.length,
      };
    }

    const availQuest = storyQuests.find((q) => q.status === 'available');
    if (availQuest) {
      return {
        kind: 'take',
        title: availQuest.title,
        instruction: t.guidanceTakeSid,
        x: 0,
        z: hud.location === 'bunker' ? -1.6 : 5.1,
        location: 'bunker',
        stepNumber: Math.min(storyQuests.length, completedCount + 1),
        totalSteps: storyQuests.length,
      };
    }

    return {
      kind: 'done',
      title: t.guidanceDoneTitle,
      instruction: t.guidanceDoneInstr,
      x: 0,
      z: 5.1,
      location: 'zone',
      stepNumber: storyQuests.length,
      totalSteps: storyQuests.length,
    };
  })();

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0d0f0d]">
      {/* 3D WebGL FPS Viewport */}
      <GameCanvas
        stashes={stashes}
        inventory={inventory}
        rubles={rubles}
        equippedWeapons={equippedWeapons}
        equippedSuitId={equippedSuitId}
        playerFaction={playerFaction}
        hostileFactions={hostileFactions}
        season={settings.season}
        winterQuestStatus={winterQuestStatus}
        fireplaceLogs={fireplaceLogs}
        traderDiscount={traderDiscount}
        controlMode={settings.controlMode}
        graphicsQuality={settings.graphicsQuality}
        language={settings.language}
        keyBindings={settings.keyBindings}
        mouseSensitivity={settings.mouseSensitivity}
        modalOpen={modalOpen}
        actionsRef={actionsRef}
        onHudUpdate={setHud}
        onOpenTrader={() => setTraderOpen(true)}
        onOpenPda={() => setPdaOpen((o) => !o)}
        onOpenStalkerDialogue={(npcId) => setTalkingNpcId(npcId)}
        onOpenFactionLeader={(leaderId) => setFactionLeaderId(leaderId)}
        onOpenCorpseLoot={(corpse) => setCorpseLoot(corpse)}
        onOpenPainting={(imageUrl) => setPaintingUrl(imageUrl)}
        onLootSecretStash={handleLootSecretStash}
        onUnlockFreedomLocker={handleUnlockFreedomLocker}
        onPickupAxe={handlePickupAxe}
        onChopWood={handleChopWood}
        onDepositFireplaceLogs={handleDepositFireplaceLogs}
        onKillEnemy={handleEnemyKilled}
        onFactionHostile={handleFactionHostile}
        onLootStash={handleLootStash}
        onCollectArtifact={handleCollectArtifact}
        onAutoSave={() => handleSaveSlot('auto', 'Автосохранение')}
        onQuickSave={() => handleSaveSlot('slot_1', 'Слот 1 (Быстрое)')}
        onQuickLoad={handleQuickLoad}
        onStateSync={(patch) => {
          if (patch.inventory) setInventory(patch.inventory);
          if (patch.rubles !== undefined) setRubles(patch.rubles);
        }}
      />

      {/* Title & Cutscene Overlay */}
      {(hud.phase === 'title' || hud.phase.startsWith('cutscene_')) && (
        <IntroCutsceneHUD
          hud={hud}
          language={settings.language}
          season={settings.season}
          controlMode={settings.controlMode}
          graphicsQuality={settings.graphicsQuality}
          keyBindings={settings.keyBindings}
          latestSave={latestSave}
          onChangeSeason={(season) => updateSettings({ season })}
          onChangeControlMode={(mode: ControlMode) => updateSettings({ controlMode: mode })}
          onChangeGraphics={(q: GraphicsQuality) => updateSettings({ graphicsQuality: q })}
          onContinueSave={() => latestSave && handleLoadSlot(latestSave.slotId)}
          onOpenSettings={() => setSettingsOpen(true)}
          onStartCutscene={() => {
            resetNewGameState();
            actionsRef.current?.startCutscene();
          }}
          onSkipToBunker={() => {
            resetNewGameState();
            actionsRef.current?.skipToBunker(true);
          }}
          onExitToMainMenu={() => handleExitToMainMenu(false)}
          onLook={(dx, dy) => actionsRef.current?.addVirtualLook(dx, dy)}
          onFireStart={() => actionsRef.current?.setVirtualFire(true)}
          onFireEnd={() => actionsRef.current?.setVirtualFire(false)}
        />
      )}

      {/* Active FPS HUD */}
      {hud.phase === 'playing' && !modalOpen && (
        <>
          <PlayerHUD
            hud={hud}
            language={settings.language}
            controlMode={settings.controlMode}
            keyBindings={settings.keyBindings}
            activeWaypoint={activeWaypoint}
            missionGuidance={missionGuidance}
            muted={settings.muted}
            onToggleMute={() => updateSettings({ muted: !settings.muted })}
            onOpenPda={() => {
              actionsRef.current?.exitPointerLock();
              soundEngine.playPdaBeep();
              setPdaOpen(true);
            }}
            onOpenMenu={() => {
              actionsRef.current?.exitPointerLock();
              setSettingsOpen(true);
            }}
            onRequestPointerLock={() => actionsRef.current?.requestPointerLock()}
          />

          {/* Mobile Touch Controls Overlay */}
          {settings.controlMode === 'mobile' && (
            <MobileControls
              hud={hud}
              language={settings.language}
              onMove={(x, y, sprint) => actionsRef.current?.setVirtualMove(x, y, sprint)}
              onToggleSprint={() => actionsRef.current?.toggleVirtualSprint()}
              onLook={(dx, dy) => actionsRef.current?.addVirtualLook(dx, dy)}
              onFireStart={() => actionsRef.current?.setVirtualFire(true)}
              onFireEnd={() => actionsRef.current?.setVirtualFire(false)}
              onToggleAim={() => actionsRef.current?.toggleVirtualAim()}
              onReload={() => actionsRef.current?.triggerVirtualReload()}
              onJump={() => actionsRef.current?.triggerVirtualJump()}
              onInteract={() => actionsRef.current?.triggerVirtualInteract()}
              onThrowGrenade={() => actionsRef.current?.triggerVirtualGrenade()}
              onThrowBolt={() => actionsRef.current?.triggerVirtualBolt()}
              onUseMedkit={() => actionsRef.current?.useMedkit()}
              onUseBandage={() => actionsRef.current?.useBandage()}
              onToggleFlashlight={() => actionsRef.current?.triggerVirtualFlashlight()}
              onSwitchWeapon={() => actionsRef.current?.switchVirtualWeapon()}
            />
          )}
        </>
      )}

      {/* Sidorovich Trader Modal */}
      {traderOpen && (
        <TraderModal
          language={settings.language}
          season={settings.season}
          winterQuestStatus={winterQuestStatus}
          fireplaceLogs={fireplaceLogs}
          fireplaceHeat={hud.fireplaceHeat}
          fireplaceExtinguished={hud.fireplaceExtinguished}
          traderDiscount={traderDiscount}
          rubles={rubles}
          traderTier={traderTier}
          inventory={inventory}
          equippedWeapons={equippedWeapons}
          equippedSuitId={equippedSuitId}
          quests={quests}
          onBuy={handleBuy}
          onSell={handleSell}
          onTurnInQuest={handleTurnInQuest}
          onAcceptWinterQuest={handleAcceptWinterQuest}
          onClose={() => {
            setTraderOpen(false);
            actionsRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* Friendly Stalker NPC Dialogue Modal */}
      {talkingNpcId && (
        <StalkerDialogueModal
          language={settings.language}
          npcId={talkingNpcId}
          onTriggerCampfireProp={(npcId, prop) =>
            actionsRef.current?.triggerStalkerProp(npcId, prop)
          }
          onClose={() => {
            setTalkingNpcId(null);
            actionsRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* Faction Leader (Duty / Freedom) Modal */}
      {factionLeaderId && (
        <FactionLeaderModal
          leaderUnitId={factionLeaderId}
          language={settings.language}
          playerFaction={playerFaction}
          quests={quests}
          onAcceptQuest={handleAcceptQuest}
          onCompleteQuest={handleCompleteQuest}
          onJoinFaction={handleJoinFaction}
          onSelectWaypoint={(wp) => setActiveWaypoint(wp)}
          onClose={() => {
            setFactionLeaderId(null);
            actionsRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* Corpse Loot Modal */}
      {corpseLoot && (
        <CorpseLootModal
          language={settings.language}
          corpse={corpseLoot}
          onTakeItem={handleTakeCorpseItem}
          onTakeAll={handleTakeAllCorpse}
          onClose={() => {
            setCorpseLoot(null);
            actionsRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* Secret Painting Inspection Modal */}
      {paintingUrl && (
        <PaintingClueModal
          language={settings.language}
          imageUrl={paintingUrl}
          onClose={() => {
            setPaintingUrl(null);
            actionsRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* PDA (КПК) Modal */}
      {pdaOpen && (
        <PdaModal
          language={settings.language}
          season={settings.season}
          winterQuestStatus={winterQuestStatus}
          fireplaceLogs={fireplaceLogs}
          fireplaceHeat={hud.fireplaceHeat}
          fireplaceExtinguished={hud.fireplaceExtinguished}
          traderDiscount={traderDiscount}
          pdaKeyCode={settings.keyBindings.pda}
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          playerYaw={hud.playerYaw}
          location={hud.location}
          stashes={stashes}
          quests={quests}
          inventory={inventory}
          equippedWeapons={equippedWeapons}
          equippedSuitId={equippedSuitId}
          activeWaypoint={activeWaypoint}
          missionGuidance={missionGuidance}
          onSelectWaypoint={(wp) => setActiveWaypoint(wp)}
          onEquipItem={handleEquipItem}
          onUseConsumable={handleUseConsumable}
          onClose={() => {
            setPdaOpen(false);
            actionsRef.current?.requestPointerLock();
          }}
        />
      )}

      {/* Settings & Saves Modal */}
      {settingsOpen && (
        <SettingsSaveModal
          inGame={hud.phase === 'playing'}
          language={settings.language}
          season={settings.season}
          controlMode={settings.controlMode}
          graphicsQuality={settings.graphicsQuality}
          mouseSensitivity={settings.mouseSensitivity}
          keyBindings={settings.keyBindings}
          saves={saves}
          onChangeLanguage={(language) => updateSettings({ language })}
          onChangeSeason={(season) => updateSettings({ season })}
          onChangeControlMode={(mode) => updateSettings({ controlMode: mode })}
          onChangeGraphics={(q) => updateSettings({ graphicsQuality: q })}
          onChangeSensitivity={(mouseSensitivity) => updateSettings({ mouseSensitivity })}
          onChangeKeyBindings={(keyBindings) => updateSettings({ keyBindings })}
          onSaveSlot={handleSaveSlot}
          onLoadSlot={handleLoadSlot}
          onDeleteSlot={handleDeleteSlot}
          onExitToMainMenu={() => handleExitToMainMenu(true)}
          onClose={() => {
            setSettingsOpen(false);
            if (hud.phase === 'playing') {
              actionsRef.current?.requestPointerLock();
            }
          }}
        />
      )}

      {/* Auto-dismissing Victory Banner after all 3 story document missions are finished */}
      {victoryBannerVisible && hud.phase === 'playing' && !modalOpen && (
        <div
          onClick={() => setVictoryBannerVisible(false)}
          className="absolute top-20 right-4 z-20 bg-[#142014]/95 border border-emerald-500/50 px-4 py-3 rounded max-w-xs text-xs text-emerald-200 cursor-pointer"
        >
          <div className="font-display text-sm text-emerald-300 mb-0.5">{t.victoryTitle}</div>
          <div>{t.victoryBody}</div>
        </div>
      )}

      {/* Death Overlay */}
      {hud.phase === 'dead' && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 text-center p-6">
          <h2 className="font-display text-4xl text-red-500 tracking-wide mb-3">
            {t.deathTitle}
          </h2>
          <p className="text-sm text-[#a6aba0] max-w-md mb-6">{t.deathBody}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            {latestSave && (
              <button
                onClick={() => handleLoadSlot(latestSave.slotId)}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-sm rounded cursor-pointer"
              >
                {t.loadLatestSave}
              </button>
            )}
            <button
              onClick={() => actionsRef.current?.respawnInBunker()}
              className="px-6 py-3 bg-[#c28b2c] hover:bg-[#d49d3b] text-[#0d0f0d] font-semibold text-sm rounded cursor-pointer"
            >
              {t.wakeInBunker}
            </button>
            <button
              onClick={() => handleExitToMainMenu(false)}
              className="px-6 py-3 bg-[#1d221d] hover:bg-[#2a312a] border border-white/15 text-[#e5e2d9] font-semibold text-sm rounded cursor-pointer"
            >
              {t.exitToMainMenu}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

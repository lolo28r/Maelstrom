import { create } from 'zustand';
import { createChoicesSlice } from './choicesSlice';
import { createDevSlice, type DevSlice } from './devSlice';
import { createInventorySlice } from './inventorySlice';
import { createInvestigationSlice } from './investigationSlice';
import { createJournalSlice, type JournalSlice } from './journalSlice';
import { createNarrativeSlice } from './narrativeSlice';
import { createPersistenceSlice } from './persistenceSlice';
import { createStatsSlice } from './statsSlice';
import { createAudioSlice } from './audioSlice';
import { createPrologueSlice, type PrologueSlice } from './prologueSlice';
import { createArkhamFamilySlice, type ArkhamFamilySlice } from './arkhamFamilySlice';
import { createPressSlice, type PressSlice } from './pressSlice';
import { createDay4WardSlice, type Day4WardSlice } from './day4WardSlice';
import { createDay4Slice, type Day4Slice } from './day4Slice';
import type {
    AudioSlice,
    ChoicesSlice,
    InventorySlice,
    InvestigationSlice,
    NarrativeSlice,
    PersistenceSlice,
    StatsSlice,
    WorldSlice,
} from './types';
import { createWorldSlice } from './worldSlice';

export type GameState = StatsSlice
    & InventorySlice
    & InvestigationSlice
    & ChoicesSlice
    & WorldSlice
    & NarrativeSlice
    & JournalSlice
    & DevSlice
    & PersistenceSlice
    & AudioSlice
    & PrologueSlice
    & ArkhamFamilySlice
    & PressSlice
    & Day4WardSlice
    & Day4Slice;

export type {
    ActiveDocumentState,
    Act1Progress,
    Day2Progress,
    ChoiceOption,
    ChoiceConsequences,
    InvestigationConclusion,
    InvestigationFragment,
    Item,
    NarrativeDialogState,
    StatNotification,
} from './types';
export type { NarrativeAttitude, NarrativeTendency, RouteSignal } from '../game/helper/ChoiceSystem';

export const useGameStore = create<GameState>()((set, get, store) => ({
    ...createStatsSlice(set, get, store),
    ...createInventorySlice(set, get, store),
    ...createInvestigationSlice(set, get, store),
    ...createChoicesSlice(set, get, store),
    ...createWorldSlice(set, get, store),
    ...createNarrativeSlice(set, get, store),
    ...createJournalSlice(set, get, store),
    ...createDevSlice(set, get, store),
    ...createPersistenceSlice(set, get, store),
    ...createAudioSlice(set, get, store),
    ...createPrologueSlice(set, get, store),
    ...createArkhamFamilySlice(set, get, store),
    ...createPressSlice(set, get, store),
    ...createDay4WardSlice(set, get, store),
    ...createDay4Slice(set, get, store),
}));

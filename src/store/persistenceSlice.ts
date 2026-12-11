import type { StateCreator } from 'zustand';
import type { GameState } from './useGameStore';
import type { PersistenceSlice } from './types';
import { initialAct1Progress, initialDay2Progress } from './worldSlice';
import { initialPrologueProgress } from './prologueSlice';
import { initialArkhamFamilyProgress } from './arkhamFamilySlice';
import { initialPressProgress } from './pressSlice';
import { initialDay4WardProgress } from './day4WardSlice';
import { normalizeDay4Progress } from './day4Slice';
import { refreshDay4Documents } from '../utils/day4Documents';

const SAVE_KEY = 'maelstrom_save_v2';

type SavedGame = Partial<Pick<GameState,
    | 'lucidity'
    | 'consciousness'
    | 'crisisState'
    | 'crisisSuppressed'
    | 'usedAnchors'
    | 'usedInsights'
    | 'handledCrises'
    | 'acquiredFragments'
    | 'resolvedConnections'
    | 'investigationConclusions'
    | 'currentScene'
    | 'prologueProgress'
    | 'arkhamFamilyProgress'
    | 'pressProgress'
    | 'day4WardProgress'
    | 'day4Progress'
    | 'inventory'
    | 'act1Progress'
    | 'day2Progress'
    | 'endingDecision'
    | 'choicesHistory'
    | 'journalUnlocked'
    | 'currentDate'
    | 'notes'
    | 'discoveredKeywords'
    | 'documents'
>>;

export const createPersistenceSlice: StateCreator<GameState, [], [], PersistenceSlice> = (set, get) => ({
    saveGame: () => {
        try {
            const state = get();
            const saveData: SavedGame = {
                lucidity: state.lucidity,
                consciousness: state.consciousness,
                crisisState: state.crisisState,
                crisisSuppressed: state.crisisSuppressed,
                usedAnchors: state.usedAnchors,
                usedInsights: state.usedInsights,
                handledCrises: state.handledCrises,
                acquiredFragments: state.acquiredFragments,
                resolvedConnections: state.resolvedConnections,
                investigationConclusions: state.investigationConclusions,
                currentScene: state.currentScene,
                prologueProgress: state.prologueProgress,
                arkhamFamilyProgress: state.arkhamFamilyProgress,
                pressProgress: state.pressProgress,
                day4WardProgress: state.day4WardProgress,
                day4Progress: state.day4Progress,
                inventory: state.inventory,
                act1Progress: state.act1Progress,
                day2Progress: state.day2Progress,
                endingDecision: state.endingDecision,
                choicesHistory: state.choicesHistory,
                journalUnlocked: state.journalUnlocked,
                currentDate: state.currentDate,
                notes: state.notes,
                discoveredKeywords: state.discoveredKeywords,
                documents: state.documents,
            };
            localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
        } catch (error) {
            console.warn('Unable to save the game locally:', error);
        }
    },

    loadGame: () => {
        try {
            const serializedData = localStorage.getItem(SAVE_KEY);
            if (!serializedData) return false;

            const data = JSON.parse(serializedData) as SavedGame;
            set({
                lucidity: data.lucidity ?? 100,
                consciousness: data.consciousness ?? 0,
                crisisState: data.crisisState ?? 'stable',
                crisisSuppressed: data.crisisSuppressed ?? false,
                usedAnchors: data.usedAnchors ?? {},
                usedInsights: data.usedInsights ?? [],
                handledCrises: data.handledCrises ?? [],
                acquiredFragments: data.acquiredFragments ?? [],
                resolvedConnections: data.resolvedConnections ?? [],
                investigationConclusions: data.investigationConclusions ?? [],
                connectionBoardOpen: false,
                connectionBoardScope: 'nightmare',
                connectionBoardRevision: 0,
                currentScene: data.currentScene ?? 'ProfessorOffice',
                prologueProgress: { ...initialPrologueProgress, ...(data.prologueProgress ?? {}) },
                arkhamFamilyProgress: { ...initialArkhamFamilyProgress, ...(data.arkhamFamilyProgress ?? {}) },
                pressProgress: { ...initialPressProgress, ...(data.pressProgress ?? {}) },
                day4WardProgress: { ...initialDay4WardProgress, ...(data.day4WardProgress ?? {}) },
                day4Progress: normalizeDay4Progress({ ...data.day4Progress,
                    day4VisitedWardHouse: data.day4WardProgress?.houseDiscovered ?? data.day4Progress?.day4VisitedWardHouse ?? false,
                    day4LearnedLouiseTruth: data.day4WardProgress?.resurrectionRevealed ?? data.day4Progress?.day4LearnedLouiseTruth ?? false,
                }),
                inventory: data.inventory ?? [],
                selectedItem: null,
                act1Progress: data.act1Progress ?? { ...initialAct1Progress },
                day2Progress: { ...initialDay2Progress, ...(data.day2Progress ?? {}) },
                endingDecision: data.endingDecision ?? 'undecided',
                choicesHistory: data.choicesHistory ?? {},
                journalUnlocked: data.journalUnlocked ?? false,
                currentDate: data.currentDate ?? get().currentDate,
                notes: data.notes ?? [],
                discoveredKeywords: data.discoveredKeywords ?? [],
                documents: refreshDay4Documents(data.documents ?? []),
                pendingNote: null,
                hasNewJournalEntry: false,
                isStatusRevealed: false,
                isSmokingActive: false,
                isInventoryLocked: false,
                activeToast: null,
                currentDialog: null,
                activeDocument: null,
                isEyelidsClosing: false,
            });
            return true;
        } catch (error) {
            console.warn('Unable to load the local save:', error);
            return false;
        }
    },

    hasSave: () => localStorage.getItem(SAVE_KEY) !== null,

    resetGame: () => set({
        lucidity: 100,
        consciousness: 0,
        crisisState: 'stable',
        crisisSuppressed: false,
        usedAnchors: {},
        usedInsights: [],
        handledCrises: [],
        acquiredFragments: [],
        resolvedConnections: [],
        investigationConclusions: [],
        connectionBoardOpen: false,
        connectionBoardScope: 'nightmare',
        connectionBoardRevision: 0,
        activeToast: null,
        currentScene: 'MainMenu',
        prologueProgress: { ...initialPrologueProgress },
        arkhamFamilyProgress: { ...initialArkhamFamilyProgress },
        pressProgress: { ...initialPressProgress },
        day4WardProgress: { ...initialDay4WardProgress },
        day4Progress: normalizeDay4Progress(),
        inventory: [],
        selectedItem: null,
        isInventoryLocked: true,
        choicesHistory: {},
        isStatusRevealed: false,
        isSmokingActive: false,
        act1Progress: { ...initialAct1Progress },
        day2Progress: { ...initialDay2Progress },
        endingDecision: 'undecided',
        currentDialog: null,
        activeDocument: null,
        isEyelidsClosing: false,
        journalUnlocked: false,
        notes: [],
        discoveredKeywords: [],
        documents: [],
        pendingNote: null,
        hasNewJournalEntry: false,
    }),
});

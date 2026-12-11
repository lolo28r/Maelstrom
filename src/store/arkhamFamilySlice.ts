import type { StateCreator } from 'zustand';
import type { GameState } from './useGameStore';

export type ArkhamFamilyLocation = 'square' | 'residential' | 'mother' | 'help' | 'closeup';
export interface ArkhamFamilyProgress {
    day: 1 | 2 | 4;
    location: ArkhamFamilyLocation;
    louiseEncounterStarted: boolean;
    louiseHelpRequested: boolean;
    louiseHelpedWithSnowball: boolean;
    louiseIntroduced: boolean;
    louiseEncounterCompleted: boolean;
    louiseHasLeftSquare: boolean;
    motherHouseInspected: boolean;
    motherVisitStarted: boolean;
    motherConversationCompleted: boolean;
    motherVisitCompleted: boolean;
    motherPhase: 'arrival' | 'news' | 'hope' | 'topics' | 'goodbye' | 'done';
    motherNewsResponse: '' | 'lie' | 'minimize' | 'truth' | 'unknown';
    motherHopeResponse: '' | 'reassure' | 'uncertain' | 'silent';
    motherTopics: string[];
}
export const initialArkhamFamilyProgress: ArkhamFamilyProgress = {
    day: 1, location: 'square',
    louiseEncounterStarted: false, louiseHelpRequested: false,
    louiseHelpedWithSnowball: false, louiseIntroduced: false,
    louiseEncounterCompleted: false, louiseHasLeftSquare: false,
    motherHouseInspected: false, motherVisitStarted: false,
    motherConversationCompleted: false, motherVisitCompleted: false,
    motherPhase: 'arrival', motherNewsResponse: '', motherHopeResponse: '', motherTopics: [],
};
export interface ArkhamFamilySlice {
    arkhamFamilyProgress: ArkhamFamilyProgress;
    updateArkhamFamilyProgress: (updates: Partial<ArkhamFamilyProgress>) => void;
}
export const createArkhamFamilySlice: StateCreator<GameState, [], [], ArkhamFamilySlice> = (set) => ({
    arkhamFamilyProgress: { ...initialArkhamFamilyProgress },
    updateArkhamFamilyProgress: (updates) => set(state => ({
        arkhamFamilyProgress: { ...state.arkhamFamilyProgress, ...updates },
    })),
});

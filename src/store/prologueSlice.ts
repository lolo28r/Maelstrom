import type { StateCreator } from 'zustand';
import type { GameState } from './useGameStore';

export type PrologueLocation = 'exterior' | 'livingRoom' | 'mother' | 'father' | 'dinner' | 'telescope' | 'family' | 'hand' | 'sky' | 'ending';
export interface PrologueProgress {
    started: boolean;
    motherTalkDone: boolean;
    fatherNotified: boolean;
    dinnerDone: boolean;
    telescopePresented: boolean;
    observationStarted: boolean;
    observations: string[];
    observationDone: boolean;
    familyStarted: boolean;
    completed: boolean;
    location: PrologueLocation;
    familyFrame: number;
    controlsSeen: boolean;
    openingResponse: '' | 'coming' | 'later' | 'silent';
    openingReminderShown: boolean;
    gardenActions: string[];
    frogAction: '' | 'catch' | 'watch';
    motherStage: 'greeting' | 'hands' | 'wash' | 'done';
    motherDayTopic: string;
    handsResponse: string;
    fatherGreeted: boolean;
    fatherTopics: string[];
    fatherDinnerResponse: string;
    returnResponse: string;
    astronomyQuestions: string[];
    constellationName: '' | 'frog' | 'boat' | 'house' | 'undecided';
    motherSkyResponse: string;
    familyTopics: string[];
    handTopics: string[];
    skyTopics: string[];
    silentMoments: string[];
    endingResponse: string;
    skipped: boolean;
}
export const initialPrologueProgress: PrologueProgress = {
    started: false, motherTalkDone: false, fatherNotified: false,
    dinnerDone: false, telescopePresented: false, observationStarted: false,
    observations: [], observationDone: false, familyStarted: false,
    completed: false, location: 'exterior', familyFrame: 0, controlsSeen: false,
    openingResponse: '', openingReminderShown: false, gardenActions: [], frogAction: '',
    motherStage: 'greeting', motherDayTopic: '', handsResponse: '', fatherGreeted: false,
    fatherTopics: [], fatherDinnerResponse: '', returnResponse: '', astronomyQuestions: [],
    constellationName: '', motherSkyResponse: '', familyTopics: [], handTopics: [], skyTopics: [],
    silentMoments: [], endingResponse: '', skipped: false,
};
export interface PrologueSlice {
    prologueProgress: PrologueProgress;
    updatePrologueProgress: (updates: Partial<PrologueProgress>) => void;
}
export const createPrologueSlice: StateCreator<GameState, [], [], PrologueSlice> = (set) => ({
    prologueProgress: { ...initialPrologueProgress },
    updatePrologueProgress: (updates) => set((state) => ({
        prologueProgress: { ...state.prologueProgress, ...updates },
    })),
});

import type { StateCreator } from 'zustand';
import type { GameState } from './useGameStore';

export type WardLocation = 'street' | 'residential' | 'exterior' | 'threshold' | 'vestibule' | 'garden';
export interface Day4WardProgress {
    cityLocation: string;
    location: WardLocation;
    houseDiscovered: boolean;
    metMadame: boolean;
    gardenAccessible: boolean;
    graveDiscovered: boolean;
    resurrectionRevealed: boolean;
    topicsAsked: string[];
    questionsAsked: string[];
    finalReaction: '' | 'happy' | 'doubt' | 'father';
    thomasCompleted: boolean;
}
export const initialDay4WardProgress: Day4WardProgress = {
    cityLocation: 'CARREFOUR', location: 'exterior', houseDiscovered: false, metMadame: false,
    gardenAccessible: false, graveDiscovered: false, resurrectionRevealed: false,
    topicsAsked: [], questionsAsked: [], finalReaction: '', thomasCompleted: false,
};
export interface Day4WardSlice {
    day4WardProgress: Day4WardProgress;
    updateDay4WardProgress: (updates: Partial<Day4WardProgress>) => void;
}
export const createDay4WardSlice: StateCreator<GameState, [], [], Day4WardSlice> = (set) => ({
    day4WardProgress: { ...initialDay4WardProgress },
    updateDay4WardProgress: (updates) => set(state => ({
        day4WardProgress: { ...state.day4WardProgress, ...updates },
        day4Progress: { ...state.day4Progress,
            day4VisitedWardHouse: updates.houseDiscovered ?? state.day4Progress.day4VisitedWardHouse,
            day4LearnedLouiseTruth: updates.resurrectionRevealed ?? state.day4Progress.day4LearnedLouiseTruth,
        },
    })),
});

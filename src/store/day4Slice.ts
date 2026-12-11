import type { StateCreator } from 'zustand';
import type { GameState } from './useGameStore';

export type CafeLocation = 'exterior' | 'interior';
export type BlackwaterLocation = 'exterior' | 'hall' | 'bedroom' | 'dining' | 'cabinet' | 'engraving';
export type EngravingSymbol = 'ruins' | 'city' | 'eclipse' | 'key' | 'door' | 'yog';
export interface Day4Progress {
    intentionHeard: boolean;
    day4WentToChurchFirst: boolean;
    day4LearnedThomasAbsent: boolean;
    day4EnteredCafe: boolean;
    day4ReadBlackwaterArticle: boolean;
    day4HeardFlowerHouseConversation: boolean;
    day4CanPursueLeads: boolean;
    day4VisitedSwampHouse: boolean;
    day4SolvedEngravingPuzzle: boolean;
    day4ReadHiddenNote: boolean;
    day4VisitedWardHouse: boolean;
    day4LearnedLouiseTruth: boolean;
    cafeLocation: CafeLocation;
    blackwaterLocation: BlackwaterLocation;
    pendingJourney: '' | 'outbound' | 'return';
    cafeConversations: string[];
    coffeeSips: number;
    houseDocuments: string[];
    engravingSequence: EngravingSymbol[];
    engravingHintHeard: boolean;
    telescopeExamined: boolean;
    cafeArrivalHeard: boolean;
    blackwaterArrivalHeard: boolean;
    thomasReturnHeard: boolean;
}
export const initialDay4Progress: Day4Progress = {
    intentionHeard: false, day4WentToChurchFirst: false, day4LearnedThomasAbsent: false,
    day4EnteredCafe: false, day4ReadBlackwaterArticle: false,
    day4HeardFlowerHouseConversation: false, day4CanPursueLeads: false,
    day4VisitedSwampHouse: false, day4SolvedEngravingPuzzle: false, day4ReadHiddenNote: false,
    day4VisitedWardHouse: false, day4LearnedLouiseTruth: false,
    cafeLocation: 'exterior', blackwaterLocation: 'exterior', pendingJourney: '',
    cafeConversations: [], coffeeSips: 0, houseDocuments: [], engravingSequence: [],
    engravingHintHeard: false, telescopeExamined: false, cafeArrivalHeard: false,
    blackwaterArrivalHeard: false, thomasReturnHeard: false,
};
export function normalizeDay4Progress(data: Partial<Day4Progress> = {}): Day4Progress {
    const progress = { ...initialDay4Progress, ...data };
    progress.day4CanPursueLeads = progress.day4EnteredCafe && progress.day4ReadBlackwaterArticle
        && progress.day4HeardFlowerHouseConversation;
    return progress;
}
export interface Day4Slice {
    day4Progress: Day4Progress;
    updateDay4Progress: (updates: Partial<Day4Progress>) => void;
}
export const createDay4Slice: StateCreator<GameState, [], [], Day4Slice> = set => ({
    day4Progress: normalizeDay4Progress(),
    updateDay4Progress: updates => set(state => ({
        day4Progress: normalizeDay4Progress({ ...state.day4Progress, ...updates }),
    })),
});

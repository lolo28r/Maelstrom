import type { StateCreator } from 'zustand';
import type { GameState } from './useGameStore';

export interface PressProgress {
    readEditions: string[];
    discussedTopics: string[];
}
export const initialPressProgress: PressProgress = { readEditions: [], discussedTopics: [] };
export interface PressSlice {
    pressProgress: PressProgress;
    markEditionRead: (id: string) => void;
    markPressTopicDiscussed: (id: string) => void;
}
export const createPressSlice: StateCreator<GameState, [], [], PressSlice> = (set, get) => ({
    pressProgress: { ...initialPressProgress },
    markEditionRead: id => {
        set(state => ({ pressProgress: { ...state.pressProgress,
            readEditions: [...new Set([...state.pressProgress.readEditions, id])],
        } }));
        get().saveGame();
    },
    markPressTopicDiscussed: id => {
        set(state => ({ pressProgress: { ...state.pressProgress,
            discussedTopics: [...new Set([...state.pressProgress.discussedTopics, id])],
        } }));
        get().saveGame();
    },
});

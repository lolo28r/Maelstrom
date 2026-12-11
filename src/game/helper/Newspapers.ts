import i18n from '../../i18n';
import { useGameStore, type ChoiceOption } from '../../store/useGameStore';
import { localizedDialogue } from '../../utils/localizedDialogue';

export type NewspaperDay = 1 | 2 | 3 | 4;
export type Newspaper = 'gazette' | 'courrier';
export const editionId = (paper: Newspaper, day: NewspaperDay) => paper === 'gazette' && day === 1
    ? 'gazette_eclipse_1925' : `press_${paper}_day${day}`;
export const hasReadNewspaper = (paper: Newspaper, day: NewspaperDay) => {
    const state = useGameStore.getState();
    const id = editionId(paper, day);
    // Older saves archived the Gazette directly when it was read in the street.
    return state.pressProgress.readEditions.includes(id) || state.documents.some(doc => doc.id === id);
};

export function openNewspaper(paper: Newspaper, day: NewspaperDay, onClose?: () => void) {
    const key = `press.articles.${paper}.${day}`;
    if (!i18n.exists(`${key}.content`)) return;
    const state = useGameStore.getState();
    const title = `${i18n.t(`press.names.${paper}`)} — ${i18n.t(`press.dates.${day}`)}`;
    state.openDocument({
        title, content: `${i18n.t(`${key}.headline`)}\n\n${i18n.t(`${key}.content`)}`,
        onRead: () => {
            if (paper === 'gazette' && day === 1) state.updateAct1Progress({ journalRead: true });
            state.addArchivedDocument(editionId(paper, day), title,
                `${i18n.t(`${key}.headline`)}\n\n${i18n.t(`${key}.content`)}`, i18n.t(`press.dates.${day}`));
            state.markEditionRead(editionId(paper, day));
            state.grantFragment(`press_${paper}_${day}`);
            if (hasReadNewspaper('gazette', day) && hasReadNewspaper('courrier', day)) {
                state.addInvestigationConclusion({
                    id: `press_comparison_${day}`, connectionId: `press_comparison_${day}`, status: 'fact',
                    titleKey: 'press.comparison.title', contentKey: `press.comparison.${day}`,
                    acquiredAt: i18n.t(`press.dates.${day}`),
                });
            }
            state.saveGame();
        }, onClose,
    });
}

export function playPressDialogue(key: string, done: () => void, index = 0) {
    const line = localizedDialogue(`press.dialogue.${key}`)[index];
    if (!line) { done(); return; }
    useGameStore.getState().setDialog({ textKey: line.text, speaker: line.speaker, type: 'bottom',
        onComplete: () => playPressDialogue(key, done, index + 1),
    });
}

export function offerNewspapers(day: NewspaperDay, done: () => void, context: 'station' | 'church' | 'store') {
    useGameStore.getState().setDialog({
        textKey: `press.prompts.${context}`, speaker: i18n.t('characters.laurence'), type: 'bottom',
        choices: [
            ...(['gazette', 'courrier'] as const).map(paper => ({ id: `press_read_${paper}`,
                text: i18n.t('press.choices.read', { name: i18n.t(`press.names.${paper}`), date: i18n.t(`press.dates.${day}`) }), consequences: {},
            })),
            { id: 'press_continue', text: i18n.t(`press.choices.continue_${context}`), consequences: {} },
        ],
        onComplete: id => {
            const paper = id === 'press_read_gazette' ? 'gazette' : id === 'press_read_courrier' ? 'courrier' : undefined;
            if (paper) openNewspaper(paper, day, () => offerNewspapers(day, done, context));
            else done();
        },
    });
}

export function pressShopChoices(day: 1 | 2): ChoiceOption[] {
    const state = useGameStore.getState();
    const topics = state.pressProgress.discussedTopics;
    return [
        { id: 'press_shop_newspaper', text: i18n.t(day === 1 ? 'press.choices.askPaper' : 'press.choices.askPapers'), consequences: {} },
        ...(['gazette', 'courrier'] as const).filter(paper => hasReadNewspaper(paper, day) && !topics.includes(`${day}:${paper}`))
            .map(paper => ({ id: `press_shop_${paper}`, text: i18n.t(`press.choices.discuss_${paper}`), consequences: {} })),
        ...(!topics.includes(`${day}:business`) ? [{ id: 'press_shop_business', text: i18n.t('press.choices.business'), consequences: {} }] : []),
    ];
}

export function handlePressShopChoice(id: string | undefined, day: 1 | 2, done: () => void): boolean {
    if (!id?.startsWith('press_shop_')) return false;
    if (id === 'press_shop_newspaper') {
        if (day === 1) openNewspaper('courrier', 1, done);
        else offerNewspapers(day, done, 'store');
        return true;
    }
    const topic = id.replace('press_shop_', '');
    if (!['gazette', 'courrier', 'business'].includes(topic)) return false;
    if ((topic === 'gazette' || topic === 'courrier') && !hasReadNewspaper(topic, day)) { done(); return true; }
    playPressDialogue(`${topic}${day}`, () => {
        useGameStore.getState().markPressTopicDiscussed(`${day}:${topic}`);
        done();
    });
    return true;
}

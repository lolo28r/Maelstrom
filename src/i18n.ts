
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import fr from './locales/fr.json';
import en from './locales/en.json';
import ar from './locales/ar.json';
import storyFr from './locales/story.fr.json';
import prologueFr from './locales/prologue.fr.json';
import prologueEn from './locales/prologue.en.json';
import prologueAr from './locales/prologue.ar.json';
import arkhamFamilyFr from './locales/arkham-family.fr.json';
import cityLifeFr from './locales/city-life.fr.json';
import wardFr from './locales/ward.fr.json';
import day4Fr from './locales/day4.fr.json';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            fr: { translation: { ...fr, ...storyFr, ...prologueFr, ...arkhamFamilyFr, ...cityLifeFr, ...wardFr, ...day4Fr } },
            en: { translation: { ...en, ...prologueEn } },
            ar: { translation: { ...ar, ...prologueAr } }
        },
        lng: 'fr',
        fallbackLng: 'fr',
        returnObjects: true,
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;

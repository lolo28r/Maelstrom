import i18n from '../i18n';
import type { ArchivedDocument } from '../store/journalSlice';

// Old saves contain the document text itself. Refresh only J4 documents that
// were already acquired, retaining IDs, acquisition dates and progression.
export function refreshDay4Documents(documents:ArchivedDocument[]):ArchivedDocument[] {
    return documents.map(document=>{
        const id=document.id.replace(/^day4_/,'');
        if(document.id.startsWith('day4_')&&['article','notebook','wall','papers','map','book','desk','hidden'].includes(id)){
            return {...document,title:i18n.t(`day4.documents.${id}.title`),content:i18n.t(`day4.documents.${id}.content`)};
        }
        const paper=/^press_(gazette|courrier)_day4$/.exec(document.id)?.[1];
        if(paper)return {...document,title:`${i18n.t(`press.names.${paper}`)} — ${i18n.t('press.dates.4')}`,
            content:`${i18n.t(`press.articles.${paper}.4.headline`)}\n\n${i18n.t(`press.articles.${paper}.4.content`)}`};
        return document;
    });
}

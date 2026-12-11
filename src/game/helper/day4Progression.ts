import { useGameStore } from '../../store/useGameStore';
import type { EngravingSymbol } from '../../store/day4Slice';

export const ENGRAVING_ORDER: readonly EngravingSymbol[] = ['ruins', 'city', 'eclipse', 'key', 'door', 'yog'];
export function acceptsBlackwaterAddress(value: string): boolean {
    return classifyBlackwaterAddress(value)==='correct';
}
export function classifyBlackwaterAddress(value:string): 'correct'|'incomplete'|'wrong' {
    const normalized=value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
        .replace(/[.,;:#-]/g,' ').trim().replace(/\s+/g,' ');
    const match=/^(?:(\d+)\s*)?([a-z]+)\s+(road|rd|[a-z]{3,5})(?:\s+arkham)?$/.exec(normalized);
    if(!match)return 'wrong';
    const near=(a:string,b:string)=>{
        if(Math.abs(a.length-b.length)>1)return false;
        if(a.length===b.length){
            const different=[...a].flatMap((letter,index)=>letter===b[index]?[]:[index]);
            if(different.length===2&&different[1]===different[0]+1
                &&a[different[0]]===b[different[1]]&&a[different[1]]===b[different[0]])return true;
        }
        const row=Array.from({length:b.length+1},(_,i)=>i);
        for(let i=1;i<=a.length;i++){
            let prev=row[0];row[0]=i;
            for(let j=1;j<=b.length;j++){
                const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;
            }
        }
        return row[b.length]<=1;
    };
    if(!near(match[2],'blackwater')||!(match[3]==='rd'||near(match[3],'road')))return 'wrong';
    return !match[1]?'incomplete':match[1]==='17'?'correct':'wrong';
}
export function day4LeadGate(): string | undefined {
    const state = useGameStore.getState();
    if (state.day4WardProgress.thomasCompleted) return;
    if (!state.day4Progress.day4LearnedThomasAbsent) return 'day4.gates.churchFirst';
    if (!state.day4Progress.day4CanPursueLeads) return 'day4.gates.cafeFirst';
}
export function day4ThomasGate(): string | undefined {
    const gate = day4LeadGate();
    if (gate) return gate;
    const state = useGameStore.getState();
    if (state.day4WardProgress.thomasCompleted) return;
    if (!state.day4Progress.day4ReadHiddenNote) return 'day4.gates.blackwaterFirst';
    if (!state.day4WardProgress.resurrectionRevealed) return 'day4.gates.wardFirst';
}

import type { Record } from '@domain/record/record.type';

import type { InvolvementIndex } from './build-involvement-index';
import { type Involvement,INVOLVEMENT_TYPES } from './involvement.type';

export type DashboardStats = {
    totalRecords: number;
    anonymousRecords: Record.Model[];
    identifiedCount: number;
    /** Percentual (0–100) de relatos anônimos; `null` quando não há relatos. */
    anonymousPercent: number | null;
    totalInvolvements: number;
    /** Pessoas distintas que aparecem em pelo menos um relato. */
    involvedPeopleCount: number;
    /** Sempre os 4 tipos, na ordem fixa de `INVOLVEMENT_TYPES` (inclusive com 0). */
    byType: { type: Involvement.Type; count: number }[];
};

export function computeDashboardStats(index: InvolvementIndex): DashboardStats {
    const entries = [...index.byRecord.values()];

    const anonymousRecords = entries.filter(e => e.isAnonymous).map(e => e.record);

    const counts = new Map<Involvement.Type, number>(INVOLVEMENT_TYPES.map(type => [type, 0]));

    let totalInvolvements = 0;

    for (const entry of entries) {
        for (const involvement of entry.involvements) {
            counts.set(involvement.type, (counts.get(involvement.type) ?? 0) + 1);
            totalInvolvements++;
        }
    }

    return {
        totalRecords: entries.length,
        anonymousRecords,
        identifiedCount: entries.length - anonymousRecords.length,
        anonymousPercent: entries.length ? Math.round((anonymousRecords.length / entries.length) * 100) : null,
        totalInvolvements,
        involvedPeopleCount: index.byPerson.size,
        byType: INVOLVEMENT_TYPES.map(type => ({ type, count: counts.get(type) ?? 0 })),
    };
}

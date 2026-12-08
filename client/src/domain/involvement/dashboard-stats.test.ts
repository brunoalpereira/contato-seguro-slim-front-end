import type { Record } from '@domain/record/record.type';
import { describe, expect, it } from 'vitest';

import { buildInvolvementIndex, EMPTY_INVOLVEMENT_INDEX } from './build-involvement-index';
import { computeDashboardStats } from './dashboard-stats';
import type { Involvement } from './involvement.type';

const makeRecord = (id: number): Record.Model => ({
    id,
    title: `Relato ${id}`,
    description: '',
    status: 'awaiting_investigation',
    company_id: 1,
    created_at: '',
    updated_at: '',
    deleted_at: null,
});

let nextId = 1;

const makeInvolvement = (recordId: number, personId: number, type: Involvement.Type): Involvement.Model => ({
    id: nextId++,
    type,
    record_id: recordId,
    person_id: personId,
    created_at: '',
    updated_at: null,
    deleted_at: null,
    person: null,
});

describe('computeDashboardStats', () => {
    it('handles an empty system without dividing by zero', () => {
        const stats = computeDashboardStats(EMPTY_INVOLVEMENT_INDEX);

        expect(stats.totalRecords).toBe(0);
        expect(stats.anonymousPercent).toBeNull();
        expect(stats.byType.map(t => t.count)).toEqual([0, 0, 0, 0]);
    });

    it('counts anonymous records, involvements by type and distinct people', () => {
        const r1 = makeRecord(1);
        const r2 = makeRecord(2);
        const r3 = makeRecord(3);

        const index = buildInvolvementIndex([
            { record: r1, data: { is_anonymous: false, involvements: [makeInvolvement(1, 1, 'whistleblower'), makeInvolvement(1, 2, 'denounced')] } },
            { record: r2, data: { is_anonymous: true, involvements: [makeInvolvement(2, 2, 'witness')] } },
            { record: r3, data: { is_anonymous: true, involvements: [] } },
        ]);

        const stats = computeDashboardStats(index);

        expect(stats.totalRecords).toBe(3);
        expect(stats.anonymousRecords).toEqual([r2, r3]);
        expect(stats.identifiedCount).toBe(1);
        expect(stats.anonymousPercent).toBe(67);
        expect(stats.totalInvolvements).toBe(3);
        expect(stats.involvedPeopleCount).toBe(2);
        expect(stats.byType).toEqual([
            { type: 'whistleblower', count: 1 },
            { type: 'witness', count: 1 },
            { type: 'victim', count: 0 },
            { type: 'denounced', count: 1 },
        ]);
    });
});

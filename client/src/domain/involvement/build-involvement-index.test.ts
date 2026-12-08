import type { Person } from '@domain/person/person.type';
import type { Record } from '@domain/record/record.type';
import { describe, expect, it } from 'vitest';

import { buildInvolvementIndex } from './build-involvement-index';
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

const makePerson = (id: number): Person.Model => ({
    id,
    name: `Pessoa ${id}`,
    cpf: String(id).padStart(11, '0'),
    email: `p${id}@example.com`,
    birth_date: '1990-01-01',
    created_at: '',
    updated_at: null,
    deleted_at: null,
});

let nextId = 1;

const makeInvolvement = (recordId: number, personId: number, type: Involvement.Type, person: Person.Model | null = makePerson(personId)): Involvement.Model => ({
    id: nextId++,
    type,
    record_id: recordId,
    person_id: personId,
    created_at: '',
    updated_at: null,
    deleted_at: null,
    person,
});

describe('buildInvolvementIndex', () => {
    it('indexes a record without involvements as anonymous', () => {
        const record = makeRecord(1);

        const index = buildInvolvementIndex([{ record, data: { involvements: [], is_anonymous: true } }]);

        expect(index.byRecord.get(1)).toEqual({ record, isAnonymous: true, involvements: [] });
        expect(index.byPerson.size).toBe(0);
    });

    it('keeps the is_anonymous value calculated by the API', () => {
        const record = makeRecord(1);
        const involvements = [makeInvolvement(1, 1, 'whistleblower')];

        const index = buildInvolvementIndex([{ record, data: { involvements, is_anonymous: false } }]);

        expect(index.byRecord.get(1)?.isAnonymous).toBe(false);
    });

    it('groups the records of a person involved in many records, with each role', () => {
        const r1 = makeRecord(1);
        const r2 = makeRecord(2);
        const asWitness = makeInvolvement(1, 7, 'witness');
        const asVictim = makeInvolvement(2, 7, 'victim');

        const index = buildInvolvementIndex([
            { record: r1, data: { involvements: [asWitness], is_anonymous: true } },
            { record: r2, data: { involvements: [asVictim], is_anonymous: true } },
        ]);

        expect(index.byPerson.get(7)).toEqual([
            { record: r1, involvement: asWitness },
            { record: r2, involvement: asVictim },
        ]);
    });

    it('still indexes an involvement whose person was deleted (person: null)', () => {
        const record = makeRecord(1);
        const orphan = makeInvolvement(1, 9, 'denounced', null);

        const index = buildInvolvementIndex([{ record, data: { involvements: [orphan], is_anonymous: true } }]);

        expect(index.byPerson.get(9)).toHaveLength(1);
    });
});

import { describe, expect, it } from 'vitest';

import { filterPeople } from './filter-people';
import type { Person } from './person.type';

const makePerson = (overrides: Partial<Person.Model>): Person.Model => ({
    id: 1,
    name: 'Ana Silva',
    cpf: '12345678901',
    email: 'ana.silva@example.com',
    birth_date: '1990-03-15',
    created_at: '2026-01-01T00:00:00.000000Z',
    updated_at: null,
    deleted_at: null,
    ...overrides,
});

const ana = makePerson({ id: 1 });
const joao = makePerson({ id: 2, name: 'João Lima', cpf: '98765432100', email: 'joao@example.com' });
const people = [ana, joao];

describe('filterPeople', () => {
    it('returns everyone when the query is empty or blank', () => {
        expect(filterPeople(people, '')).toEqual(people);
        expect(filterPeople(people, '   ')).toEqual(people);
    });

    it('matches by name, ignoring case and accents', () => {
        expect(filterPeople(people, 'JOAO')).toEqual([joao]);
        expect(filterPeople(people, 'joão')).toEqual([joao]);
    });

    it('matches by e-mail', () => {
        expect(filterPeople(people, 'ana.silva@')).toEqual([ana]);
    });

    it('matches by CPF with or without mask', () => {
        expect(filterPeople(people, '987.654')).toEqual([joao]);
        expect(filterPeople(people, '987654')).toEqual([joao]);
    });

    it('returns no one when nothing matches', () => {
        expect(filterPeople(people, 'maria')).toEqual([]);
    });
});

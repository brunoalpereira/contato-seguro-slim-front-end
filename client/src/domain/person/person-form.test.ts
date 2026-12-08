import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';

import type { Person } from './person.type';
import { toPersonBody, toPersonFormValues } from './person-form';

describe('toPersonBody', () => {
    it('sends CPF with digits only, the date as YYYY-MM-DD and trimmed texts', () => {
        const body = toPersonBody({
            name: '  Ana Silva ',
            cpf: '123.456.789-01',
            email: ' ana@example.com ',
            birth_date: dayjs('1990-03-15'),
        });

        expect(body).toEqual({
            name: 'Ana Silva',
            cpf: '12345678901',
            email: 'ana@example.com',
            birth_date: '1990-03-15',
        });
    });
});

describe('toPersonFormValues', () => {
    it('masks the CPF and turns the date into a Dayjs of the same day', () => {
        const person: Person.Model = {
            id: 1,
            name: 'Ana Silva',
            cpf: '12345678901',
            email: 'ana@example.com',
            birth_date: '1990-03-15',
            created_at: '2026-01-01T00:00:00.000000Z',
            updated_at: null,
            deleted_at: null,
        };

        const values = toPersonFormValues(person);

        expect(values.cpf).toBe('123.456.789-01');
        expect(values.birth_date.format('YYYY-MM-DD')).toBe('1990-03-15');
        expect(toPersonBody(values).birth_date).toBe('1990-03-15');
    });
});

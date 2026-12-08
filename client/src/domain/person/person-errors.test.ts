import type { Service } from '@domain/@shared/service.type';
import { describe, expect, it } from 'vitest';

import { CPF_ALREADY_REGISTERED, CPF_FROM_DELETED_PERSON, getCpfFieldError } from './person-errors';

const serverError = (statusCode: number, description: string): Service.ServerException => ({
    statusCode,
    error: { type: 'ANY', description },
});

describe('getCpfFieldError', () => {
    it('maps 409 to "CPF já cadastrado"', () => {
        expect(getCpfFieldError(serverError(409, 'CPF already registered'))).toBe(CPF_ALREADY_REGISTERED);
    });

    it('maps the 500 duplicate entry on people.cpf to "cadastro excluído"', () => {
        const description = 'SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry \'99988877766\' for key \'people.cpf\' (...)';

        expect(getCpfFieldError(serverError(500, description))).toBe(CPF_FROM_DELETED_PERSON);
    });

    it('ignores other server errors', () => {
        expect(getCpfFieldError(serverError(422, 'Invalid email format'))).toBeNull();
        expect(getCpfFieldError(serverError(500, 'Duplicate entry for key involvements.record_id'))).toBeNull();
    });

    it('ignores client errors (network failures)', () => {
        expect(getCpfFieldError(new Error('Failed to fetch'))).toBeNull();
    });
});

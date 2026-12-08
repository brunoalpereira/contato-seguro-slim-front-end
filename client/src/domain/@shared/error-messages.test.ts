import { describe, expect, it } from 'vitest';

import { CONNECTION_ERROR, translateClientError, translateServerError, UNEXPECTED_SERVER_ERROR } from './error-messages';
import type { Service } from './service.type';

const serverError = (statusCode: number, description: string): Service.ServerException => ({
    statusCode,
    error: { type: 'ANY', description },
});

describe('translateServerError', () => {
    it.each([
        [409, 'CPF already registered', 'Este CPF já está cadastrado.'],
        [404, 'Person not found', 'Pessoa não encontrada. Ela pode ter sido excluída.'],
        [422, 'Invalid CPF format. Must be 11 digits', 'O CPF deve ter 11 dígitos.'],
        [409, 'Cannot delete company with records', 'Não é possível excluir uma empresa que possui relatos.'],
    ])('translates %i "%s"', (statusCode, description, expected) => {
        expect(translateServerError(serverError(statusCode, description))).toBe(expected);
    });

    it('translates messages with a dynamic suffix', () => {
        const description = 'Invalid type. Must be one of: whistleblower, witness, victim, denounced';

        expect(translateServerError(serverError(422, description))).toBe('O tipo de envolvimento informado é inválido.');
    });

    it('never exposes SQL from a 500 response', () => {
        const description = 'SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry \'1-1\' for key \'involvements.record_id\'';

        const message = translateServerError(serverError(500, description));

        expect(message).toBe(UNEXPECTED_SERVER_ERROR);
        expect(message).not.toContain('SQLSTATE');
    });

    it('uses a generic message for any unknown 5xx', () => {
        expect(translateServerError(serverError(500, 'Internal server error'))).toBe(UNEXPECTED_SERVER_ERROR);
    });

    it('keeps unknown 4xx messages as they came', () => {
        expect(translateServerError(serverError(400, 'Some new validation'))).toBe('Some new validation');
    });
});

describe('translateClientError', () => {
    it.each(['Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed'])(
        'translates the network failure "%s"',
        message => {
            expect(translateClientError(new Error(message))).toBe(CONNECTION_ERROR);
        },
    );

    it('keeps other client errors as they came', () => {
        expect(translateClientError(new Error('something broke'))).toBe('something broke');
    });
});

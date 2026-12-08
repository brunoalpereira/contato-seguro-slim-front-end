import type { Service } from '@domain/@shared/service.type';
import { describe, expect, it } from 'vitest';

import { getInvolvementErrorMessage, INVOLVEMENT_MESSAGES } from './involvement-errors';

const serverError = (statusCode: number, description: string): Service.ServerException => ({
    statusCode,
    error: { type: 'ANY', description },
});

describe('getInvolvementErrorMessage', () => {
    it('maps 409 to "já vinculada"', () => {
        expect(getInvolvementErrorMessage(serverError(409, 'Person already involved in this record')))
            .toBe(INVOLVEMENT_MESSAGES.alreadyInvolved);
    });

    it.each([
        ['Record not found', INVOLVEMENT_MESSAGES.recordNotFound],
        ['Person not found', INVOLVEMENT_MESSAGES.personNotFound],
        ['Involvement not found', INVOLVEMENT_MESSAGES.involvementNotFound],
    ])('maps 404 "%s"', (description, expected) => {
        expect(getInvolvementErrorMessage(serverError(404, description))).toBe(expected);
    });

    it('maps the 500 duplicate entry of a removed involvement', () => {
        const description = 'SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry \'3-6\' for key \'involvements.record_id\' (...)';

        expect(getInvolvementErrorMessage(serverError(500, description)))
            .toBe(INVOLVEMENT_MESSAGES.previouslyRemoved);
    });

    it('never exposes other SQL errors', () => {
        const message = getInvolvementErrorMessage(serverError(500, 'SQLSTATE[HY000]: General error'));

        expect(message).toBe(INVOLVEMENT_MESSAGES.unexpected);
        expect(message).not.toContain('SQLSTATE');
    });

    it('returns null for errors it does not know (falls back to the API description)', () => {
        expect(getInvolvementErrorMessage(serverError(422, 'Type is required'))).toBeNull();
    });
});

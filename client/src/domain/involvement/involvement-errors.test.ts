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

    it('maps the 500 duplicate entry of a removed involvement', () => {
        const description = 'SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry \'3-6\' for key \'involvements.record_id\' (...)';

        expect(getInvolvementErrorMessage(serverError(500, description)))
            .toBe(INVOLVEMENT_MESSAGES.previouslyRemoved);
    });

    it('leaves other errors to the default translation', () => {
        expect(getInvolvementErrorMessage(serverError(404, 'Record not found'))).toBeNull();
        expect(getInvolvementErrorMessage(serverError(500, 'SQLSTATE[HY000]: General error'))).toBeNull();
    });
});

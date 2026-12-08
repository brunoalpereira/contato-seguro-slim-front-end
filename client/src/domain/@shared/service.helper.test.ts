import type { useAppProps } from 'antd/es/app/context';

import { describe, expect, it, vi } from 'vitest';

import { CONNECTION_ERROR, UNEXPECTED_SERVER_ERROR } from './error-messages';
import { handleServiceError, hasServiceError } from './service.helper';
import type { Service } from './service.type';

describe('hasServiceError', () => {
    it('returns true when response is an Error instance', () => {
        const response = new Error('network failure');

        expect(hasServiceError(response)).toBe(true);
    });

    it('returns true when response has an "error" property (ServerException)', () => {
        const response: Service.ServerException = {
            statusCode: 422,
            error: { type: 'VALIDATION_ERROR', description: 'Invalid input' },
        };

        expect(hasServiceError(response)).toBe(true);
    });

    it('returns false when response is a valid DefaultResponse', () => {
        const response: Service.DefaultResponse<{ companies: [] }> = {
            statusCode: 200,
            data: { companies: [] },
        };

        expect(hasServiceError(response)).toBe(false);
    });
});

describe('handleServiceError', () => {
    /**
     * Mock parcial do `App.useApp()` do Ant Design: só `error` é usado pelo helper.
     * A interseção com `useAppProps` satisfaz o `tsc -b` do build sem perder o tipo `Mock` usado nos `expect`.
     */
    const makeApp = () => {
        const mocks = {
            notification: { error: vi.fn() },
            message: { error: vi.fn() },
            modal: { error: vi.fn() },
        };

        return mocks as unknown as typeof mocks & useAppProps;
    };

    it('calls notification.error with error.message when response is an Error', () => {
        const app = makeApp();
        const response = new Error('something broke');

        handleServiceError(app, response);

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: 'something broke',
        });
    });

    it('calls notification.error with the translated ServerException description by default', () => {
        const app = makeApp();
        const response: Service.ServerException = {
            statusCode: 409,
            error: { type: 'CONFLICT', description: 'CPF already registered' },
        };

        handleServiceError(app, response);

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: 'Este CPF já está cadastrado.',
        });
    });

    it('calls notification.error with a generic message for 5xx, never exposing SQL', () => {
        const app = makeApp();
        const response: Service.ServerException = {
            statusCode: 500,
            error: { type: 'SERVER_ERROR', description: 'SQLSTATE[23000]: Duplicate entry \'1\' for key \'people.cpf\'' },
        };

        handleServiceError(app, response);

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: UNEXPECTED_SERVER_ERROR,
        });
    });

    it('calls notification.error with a connection message on network failure', () => {
        const app = makeApp();

        handleServiceError(app, new TypeError('Failed to fetch'));

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: CONNECTION_ERROR,
        });
    });

    it('calls notification.error with makeMessage result when provided', () => {
        const app = makeApp();
        const response: Service.ServerException = {
            statusCode: 409,
            error: { type: 'CONFLICT', description: 'CNPJ already exists' },
        };
        const makeMessage = vi.fn().mockReturnValue('Este CNPJ já está cadastrado.');

        handleServiceError(app, response, makeMessage);

        expect(makeMessage).toHaveBeenCalledWith(response);
        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: 'Este CNPJ já está cadastrado.',
        });
    });

    it('falls back to ServerException description when makeMessage returns null', () => {
        const app = makeApp();
        const response: Service.ServerException = {
            statusCode: 409,
            error: { type: 'CONFLICT', description: 'Fallback description' },
        };
        const makeMessage = vi.fn().mockReturnValue(null);

        handleServiceError(app, response, makeMessage);

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: 'Fallback description',
        });
    });
});

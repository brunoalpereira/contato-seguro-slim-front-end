import type { Service } from '@domain/@shared/service.type';

export const INVOLVEMENT_MESSAGES = {
    alreadyInvolved: 'Esta pessoa já está vinculada a este relato.',
    previouslyRemoved: 'Esta pessoa já foi vinculada a este relato e o vínculo foi removido. Não é possível vinculá-la novamente.',
} as const;

/**
 * Mensagens de erro específicas do vínculo. Usada como `makeMessage` do `handleServiceError`;
 * os demais erros (404, 422, outros 5xx) seguem a tradução padrão de `error-messages.ts`.
 *
 * O `500` de duplicidade acontece ao vincular de novo uma pessoa cujo vínculo com o relato
 * foi removido (risco 3 do plano de design).
 */
export function getInvolvementErrorMessage({ statusCode, error }: Service.ServerException): string | null {
    if (statusCode === 409)
        return INVOLVEMENT_MESSAGES.alreadyInvolved;

    const { description } = error;

    if (description.includes('Duplicate entry') && description.includes('involvements.record_id'))
        return INVOLVEMENT_MESSAGES.previouslyRemoved;

    return null;
}

import type { Service } from '@domain/@shared/service.type';

export const INVOLVEMENT_MESSAGES = {
    alreadyInvolved: 'Esta pessoa já está vinculada a este relato.',
    previouslyRemoved: 'Esta pessoa já foi vinculada a este relato e o vínculo foi removido. Não é possível vinculá-la novamente.',
    recordNotFound: 'Este relato não foi encontrado. Ele pode ter sido excluído.',
    personNotFound: 'Esta pessoa não foi encontrada. Ela pode ter sido excluída.',
    involvementNotFound: 'Este vínculo não foi encontrado. Ele pode já ter sido removido.',
    unexpected: 'Ocorreu um erro inesperado no servidor. Tente novamente.',
} as const;

/**
 * Traduz os erros da API de envolvimentos para mensagens ao usuário.
 * Usada como `makeMessage` do `handleServiceError`.
 *
 * Nunca deixa passar o texto de um erro SQL: o `500` de duplicidade (vínculo removido e
 * recriado, risco 3 do plano de design) vem com a query crua na descrição.
 */
export function getInvolvementErrorMessage({ statusCode, error }: Service.ServerException): string | null {
    const { description } = error;

    if (statusCode === 409)
        return INVOLVEMENT_MESSAGES.alreadyInvolved;

    if (statusCode === 404) {
        if (description === 'Record not found') return INVOLVEMENT_MESSAGES.recordNotFound;
        if (description === 'Person not found') return INVOLVEMENT_MESSAGES.personNotFound;
        if (description === 'Involvement not found') return INVOLVEMENT_MESSAGES.involvementNotFound;
    }

    if (description.includes('Duplicate entry') && description.includes('involvements.record_id'))
        return INVOLVEMENT_MESSAGES.previouslyRemoved;

    if (description.includes('SQLSTATE'))
        return INVOLVEMENT_MESSAGES.unexpected;

    return null;
}

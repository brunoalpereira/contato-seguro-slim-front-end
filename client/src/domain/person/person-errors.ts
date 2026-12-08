import type { Service } from '@domain/@shared/service.type';

export const CPF_ALREADY_REGISTERED = 'Este CPF já está cadastrado.';

export const CPF_FROM_DELETED_PERSON = 'Este CPF pertence a um cadastro excluído e não pode ser reutilizado.';

/**
 * Identifica erros da API que dizem respeito ao campo CPF, para exibi-los no próprio campo.
 *
 * - `409`: CPF já usado por outra pessoa ativa.
 * - `500` com `Duplicate entry ... people.cpf`: CPF de uma pessoa excluída. A API ignora
 *   registros excluídos na checagem, mas o índice único do banco não (risco 3 do plano de design).
 *
 * Retorna `null` quando o erro não é do CPF.
 */
export function getCpfFieldError(response: Service.ExceptionResponse): string | null {
    if (response instanceof Error)
        return null;

    if (response.statusCode === 409)
        return CPF_ALREADY_REGISTERED;

    const description = response.error.description;

    if (description.includes('Duplicate entry') && description.includes('people.cpf'))
        return CPF_FROM_DELETED_PERSON;

    return null;
}

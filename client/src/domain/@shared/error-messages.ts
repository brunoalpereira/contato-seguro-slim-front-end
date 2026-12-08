import type { Service } from './service.type';

/** Mensagens conhecidas da API (inglês) → mensagens ao usuário (PT-BR). */
const API_MESSAGES: { [description: string]: string } = {
    // 404
    'Company not found': 'Empresa não encontrada. Ela pode ter sido excluída.',
    'Record not found': 'Relato não encontrado. Ele pode ter sido excluído.',
    'Person not found': 'Pessoa não encontrada. Ela pode ter sido excluída.',
    'Involvement not found': 'Vínculo não encontrado. Ele pode já ter sido removido.',

    // 409
    'CNPJ already registered': 'Este CNPJ já está cadastrado.',
    'CPF already registered': 'Este CPF já está cadastrado.',
    'Person already involved in this record': 'Esta pessoa já está vinculada a este relato.',
    'Cannot delete company with records': 'Não é possível excluir uma empresa que possui relatos.',

    // 422
    'Name is required': 'O nome é obrigatório.',
    'Email is required': 'O e-mail é obrigatório.',
    'Invalid email format': 'O e-mail informado é inválido.',
    'CNPJ is required': 'O CNPJ é obrigatório.',
    'Invalid CNPJ format. Must be 14 digits': 'O CNPJ deve ter 14 dígitos.',
    'CPF is required': 'O CPF é obrigatório.',
    'Invalid CPF format. Must be 11 digits': 'O CPF deve ter 11 dígitos.',
    'Birth date is required': 'A data de nascimento é obrigatória.',
    'Invalid birth date format': 'A data de nascimento é inválida.',
    'Title is required': 'O título é obrigatório.',
    'Description is required': 'A descrição é obrigatória.',
    'Status is required': 'O status é obrigatório.',
    'Company ID is required': 'A empresa é obrigatória.',
    'Person ID is required': 'A pessoa é obrigatória.',
    'Type is required': 'O tipo de envolvimento é obrigatório.',
};

/** Mensagens com sufixo dinâmico (ex.: lista de valores válidos). */
const API_MESSAGE_PREFIXES: [prefix: string, message: string][] = [
    ['Invalid status. Must be one of', 'O status informado é inválido.'],
    ['Invalid type. Must be one of', 'O tipo de envolvimento informado é inválido.'],
];

export const UNEXPECTED_SERVER_ERROR = 'Ocorreu um erro inesperado no servidor. Tente novamente em instantes.';

export const CONNECTION_ERROR = 'Não foi possível conectar ao servidor. Verifique sua conexão e se a API está no ar.';

/** Mensagens de falha de rede do `fetch` em cada navegador (Chrome, Firefox, Safari). */
const NETWORK_ERROR_MESSAGES = ['Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed'];

/**
 * Traduz um erro da API para PT-BR.
 *
 * - Mensagens conhecidas são traduzidas.
 * - Erros `5xx` desconhecidos viram uma mensagem genérica: a API pode devolver a query SQL
 *   crua na descrição (risco 3 do plano de design), que nunca deve chegar ao usuário.
 * - Demais mensagens desconhecidas são mantidas como vieram.
 */
export function translateServerError({ statusCode, error }: Service.ServerException): string {
    const { description } = error;

    const known = API_MESSAGES[description]
        ?? API_MESSAGE_PREFIXES.find(([prefix]) => description.startsWith(prefix))?.[1];

    if (known)
        return known;

    if (statusCode >= 500 || description.includes('SQLSTATE'))
        return UNEXPECTED_SERVER_ERROR;

    return description;
}

/** Traduz falhas do lado do cliente (ex.: API fora do ar). */
export function translateClientError(error: Service.ClientException): string {
    if (NETWORK_ERROR_MESSAGES.includes(error.message))
        return CONNECTION_ERROR;

    return error.message;
}

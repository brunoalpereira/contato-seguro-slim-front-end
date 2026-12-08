import type { useAppProps } from 'antd/es/app/context';

import { translateClientError, translateServerError } from '@domain/@shared/error-messages';
import type { Service } from '@domain/@shared/service.type';

export type MakeMessage = (response: Service.ServerException) => string | null;

export function hasServiceError(response: Service.DefaultResponse | Service.ExceptionResponse): response is Service.ExceptionResponse {
    if (response instanceof Error)
        return true;

    if ('error' in response)
        return true;

    return false;
}

/** @warning Depends on React and Antd! */
export function handleServiceError({ notification }: useAppProps, response: Service.ExceptionResponse, makeMessage?: MakeMessage): void {
    console.log('%cA service error has been detected!', 'background-color: #871f1f; color: white');

    if (response instanceof Error)
        return notification.error({ message: 'Algo deu errado!', description: translateClientError(response) });

    /** `makeMessage` tem prioridade (mensagem de contexto); senão, a tradução padrão das mensagens da API. */
    const description = makeMessage?.(response) ?? translateServerError(response);

    notification.error({ message: 'Algo deu errado!', description });
}

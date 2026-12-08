import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import { useLocation } from 'react-router';

import { App } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { UnknownContextError } from '@domain/@shared/unknown-context-error';
import { listRecords } from '@domain/record/api/list-records.service';

import { listInvolvements } from './api/list-involvements.service';
import { buildInvolvementIndex, EMPTY_INVOLVEMENT_INDEX, type InvolvementIndex } from './build-involvement-index';

type Value = {
    index: InvolvementIndex;
    /** `true` até a primeira carga terminar. Nas recargas, o índice anterior continua disponível. */
    isLoading: boolean;
    isRefreshing: boolean;
    refresh: () => Promise<void>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const InvolvementIndexContext = createContext<Value | null>(null);

/**
 * Índice compartilhado de envolvimentos (seção 2.3 do plano de design).
 *
 * Custo: 1 + N chamadas (N = número de relatos), feitas em paralelo, porque `GET /records`
 * não informa `is_anonymous` (risco 1 do plano de design).
 */
export function InvolvementIndexProvider({ children }: { children: ReactNode }) {
    const [index, setIndex] = useState<InvolvementIndex>(EMPTY_INVOLVEMENT_INDEX);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    /** Descarta respostas de cargas antigas quando várias recargas se sobrepõem. */
    const lastRequest = useRef(0);

    const app = App.useApp();

    const location = useLocation();

    const refresh = useCallback(async () => {
        const request = ++lastRequest.current;

        setIsRefreshing(true);

        const recordsResponse = await listRecords();

        if (hasServiceError(recordsResponse)) {
            if (request === lastRequest.current) {
                setIsRefreshing(false);
                setIsLoading(false);
            }

            return handleServiceError(app, recordsResponse);
        }

        const records = recordsResponse.data.records;

        const responses = await Promise.all(records.map(record => listInvolvements(record.id)));

        if (request !== lastRequest.current)
            return;

        const entries = records.flatMap((record, i) => {
            const response = responses[i];

            return hasServiceError(response) ? [] : [{ record, data: response.data }];
        });

        const failure = responses.find(hasServiceError);

        if (failure)
            handleServiceError(app, failure);

        setIndex(buildInvolvementIndex(entries));
        setIsRefreshing(false);
        setIsLoading(false);
    }, [app]);

    useEffect(() => {
        refresh();
    }, [refresh, location.pathname]);

    return (
        <InvolvementIndexContext.Provider value={{ index, isLoading, isRefreshing, refresh }}>
            {children}
        </InvolvementIndexContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInvolvementIndex() {
    const context = useContext(InvolvementIndexContext);

    if (!context)
        throw new UnknownContextError();

    return context;
}

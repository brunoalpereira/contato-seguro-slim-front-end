import { useCallback, useEffect, useState } from 'react';

import { App } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import type { Record } from '@domain/record/record.type';

import { listInvolvements, type ListInvolvementsData } from './api/list-involvements.service';

/** Carrega os envolvidos de um relato e o `is_anonymous` calculado pela API. */
export function useRecordInvolvements(recordId: Record.Model['id']) {
    const [data, setData] = useState<ListInvolvementsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const app = App.useApp();

    const refresh = useCallback(async () => {
        setIsLoading(true);

        const response = await listInvolvements(recordId);

        setIsLoading(false);

        if (hasServiceError(response))
            return handleServiceError(app, response);

        setData(response.data);
    }, [app, recordId]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { data, isLoading, refresh };
}

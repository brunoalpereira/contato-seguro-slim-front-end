import { useCallback, useEffect, useState } from 'react';

import { App } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';

import { listPeople } from './api/list-people.service';
import type { Person } from './person.type';

/** Lista de pessoas para uso fora da tela de Pessoas (ex.: seleção no vínculo). */
export function usePeopleList() {
    const [people, setPeople] = useState<Person.Model[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const app = App.useApp();

    const refresh = useCallback(async () => {
        setIsLoading(true);

        const response = await listPeople();

        setIsLoading(false);

        if (hasServiceError(response))
            return handleServiceError(app, response);

        setPeople(response.data.people);
    }, [app]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { people, isLoading, refresh };
}

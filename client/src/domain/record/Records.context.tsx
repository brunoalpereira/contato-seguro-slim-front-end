import {
    createContext,
    type Dispatch,
    type ReactNode,
    type SetStateAction,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { App } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { UnknownContextError } from '@domain/@shared/unknown-context-error';
import { useInvolvementIndex } from '@domain/involvement/InvolvementIndex.context';

import { listRecords } from './api/list-records.service';
import type { Record } from './record.type';

type Value = {
    records: Record.Model[];
    record: Record.Model | null;
    recordId: Record.Model['id'] | null;
    setRecordId: Dispatch<SetStateAction<Value['recordId']>>;
    isLoading: boolean;
    isCreateModalVisible: boolean;
    setIsCreateModalVisible: Dispatch<SetStateAction<Value['isCreateModalVisible']>>;
    isEditModalVisible: boolean;
    setIsEditModalVisible: Dispatch<SetStateAction<Value['isEditModalVisible']>>;
    fetchRecords: () => Promise<void>;
    /** Relato cujos envolvidos estão abertos no Drawer. */
    involvementsRecord: Record.Model | null;
    setInvolvementsRecordId: Dispatch<SetStateAction<Record.Model['id'] | null>>;
};

type Props = { children: (value: Value) => ReactNode };

// eslint-disable-next-line react-refresh/only-export-components
export const RecordsContext = createContext<Value | null>(null);

/** @see https://www.youtube.com/watch?v=I7dwJxGuGYQ */
export function RecordsContextProvider({ children }: Props) {
    const [isLoading, setIsLoading] = useState<Value['isLoading']>(true);
    const [records, setRecords] = useState<Value['records']>([]);
    const [recordId, setRecordId] = useState<Record.Model['id'] | null>(null);
    const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [involvementsRecordId, setInvolvementsRecordId] = useState<Record.Model['id'] | null>(null);

    const app = App.useApp();

    const { refresh: refreshInvolvementIndex } = useInvolvementIndex();

    const fetchRecords = useCallback(async () => {
        setIsLoading(true);

        const response = await listRecords();

        setIsLoading(false);

        if (hasServiceError(response))
            return handleServiceError(app, response);

        setRecords(response.data.records);
    }, [app]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    /** Após criar, editar ou excluir um relato, o índice de envolvimentos também é recarregado. */
    const reloadRecords = useCallback(async () => {
        await fetchRecords();
        refreshInvolvementIndex();
    }, [fetchRecords, refreshInvolvementIndex]);

    const record = useMemo(() => {
        if (!recordId) return null;

        const found = records.find(r => r.id === recordId);

        if (!found)
            throw new Error(`Could not find a record with id ${recordId}`);

        return found;
    }, [records, recordId]);

    const involvementsRecord = useMemo(
        () => records.find(r => r.id === involvementsRecordId) ?? null,
        [records, involvementsRecordId],
    );

    const value: Value = {
        isLoading,
        records,
        record,
        recordId,
        setRecordId,
        isCreateModalVisible,
        setIsCreateModalVisible,
        isEditModalVisible,
        setIsEditModalVisible,
        fetchRecords: reloadRecords,
        involvementsRecord,
        setInvolvementsRecordId,
    };

    return (
        <RecordsContext.Provider value={value}>
            {children(value)}
        </RecordsContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRecordsContext() {
    const context = useContext(RecordsContext);

    if (!context)
        throw new UnknownContextError();

    return context;
}

import { Fragment, useMemo } from 'react';

import { Button, Row, type TableColumnsType, Typography } from 'antd';

import { Show } from '@domain/@shared/Show';
import { Table } from '@domain/@shared/Table';
import { CompaniesContextProvider } from '@domain/company/Companies.context';
import type { InvolvementIndex } from '@domain/involvement/build-involvement-index';
import { InvolvementsDrawer } from '@domain/involvement/components/InvolvementsDrawer';
import { RecordAnonymityCell, RecordInvolvementsCountCell } from '@domain/involvement/components/RecordAnonymityCell';
import { useInvolvementIndex } from '@domain/involvement/InvolvementIndex.context';
import { CreateRecordModal } from '@domain/record/components/CreateRecordModal';
import { EditRecordModal } from '@domain/record/components/EditRecordModal';
import { RecordsActionsCell } from '@domain/record/components/RecordsActionsCell';
import type { Record } from '@domain/record/record.type';
import { RECORD_STATUS_LABELS } from '@domain/record/record-status';
import { RecordsContextProvider } from '@domain/record/Records.context';

type AnonymityFilter = 'anonymous' | 'identified';

/** As colunas dependem do índice de envolvimentos para o filtro de anonimato. */
function makeColumns(index: InvolvementIndex): TableColumnsType<Record.Model> {
    return [
        {
            title: 'ID',
            dataIndex: 'id',
            render: value => `#${value}`,
        },
        {
            title: 'Título',
            dataIndex: 'title',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            render: value => RECORD_STATUS_LABELS[value as Record.Status] ?? value,
        },
        {
            title: 'Identificação',
            key: 'anonymity',
            render: (_, record) => <RecordAnonymityCell recordId={record.id} />,
            filters: [
                { text: 'Anônimos', value: 'anonymous' satisfies AnonymityFilter },
                { text: 'Identificados', value: 'identified' satisfies AnonymityFilter },
            ],
            onFilter: (value, record) => {
                const entry = index.byRecord.get(record.id);

                return !!entry && entry.isAnonymous === (value === 'anonymous');
            },
        },
        {
            title: 'Envolvidos',
            key: 'involvements',
            align: 'center',
            render: (_, record) => <RecordInvolvementsCountCell recordId={record.id} />,
        },
        {
            render: (_, record) => <RecordsActionsCell record={record} />,
        },
    ];
}

export function Records() {
    const { index } = useInvolvementIndex();

    const columns = useMemo(() => makeColumns(index), [index]);

    return (
        <CompaniesContextProvider>
            {() => (
                <RecordsContextProvider>
                    {({
                        isLoading,
                        records,
                        setIsCreateModalVisible,
                        isCreateModalVisible,
                        isEditModalVisible,
                        involvementsRecord,
                        setInvolvementsRecordId,
                    }) => (
                        <Fragment>
                            <main>
                                <Row justify="space-between" align="middle">
                                    <Typography.Title level={3}>
                                        Relatos
                                    </Typography.Title>

                                    <Button
                                        type="primary"
                                        onClick={() => setIsCreateModalVisible(true)}
                                    >
                                        Cadastrar
                                    </Button>
                                </Row>

                                <Table
                                    columns={columns}
                                    dataSource={records}
                                    loading={isLoading}
                                />
                            </main>

                            <Show when={isCreateModalVisible}>
                                <CreateRecordModal />
                            </Show>

                            <Show when={isEditModalVisible}>
                                <EditRecordModal />
                            </Show>

                            {involvementsRecord && (
                                <InvolvementsDrawer
                                    record={involvementsRecord}
                                    onClose={() => setInvolvementsRecordId(null)}
                                />
                            )}
                        </Fragment>
                    )}
                </RecordsContextProvider>
            )}
        </CompaniesContextProvider>
    );
}

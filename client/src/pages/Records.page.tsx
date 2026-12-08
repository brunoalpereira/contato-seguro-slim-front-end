import { Fragment } from 'react';

import { Button, Row, type TableColumnsType, Typography } from 'antd';

import { Show } from '@domain/@shared/Show';
import { Table } from '@domain/@shared/Table';
import { CompaniesContextProvider } from '@domain/company/Companies.context';
import { InvolvementsDrawer } from '@domain/involvement/components/InvolvementsDrawer';
import { RecordAnonymityCell, RecordInvolvementsCountCell } from '@domain/involvement/components/RecordAnonymityCell';
import { CreateRecordModal } from '@domain/record/components/CreateRecordModal';
import { EditRecordModal } from '@domain/record/components/EditRecordModal';
import { RecordsActionsCell } from '@domain/record/components/RecordsActionsCell';
import type { Record } from '@domain/record/record.type';
import { RecordsContextProvider } from '@domain/record/Records.context';

const STATUS_LABELS: Record<Record.Status, string> = {
    awaiting_investigation: 'Aguardando investigação',
    investigation_in_progress: 'Investigação em andamento',
    resolved: 'Resolvido',
    archived: 'Arquivado',
};

const COLUMNS: TableColumnsType<Record.Model> = [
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
        render: value => STATUS_LABELS[value as Record.Status] ?? value,
    },
    {
        title: 'Identificação',
        key: 'anonymity',
        render: (_, record) => <RecordAnonymityCell recordId={record.id} />,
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

export function Records() {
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
                                    columns={COLUMNS}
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

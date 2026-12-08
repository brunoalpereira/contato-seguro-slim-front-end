import { Fragment, useState } from 'react';

import { Button, Input, Row, type TableColumnsType, Typography } from 'antd';

import { Show } from '@domain/@shared/Show';
import { Table } from '@domain/@shared/Table';
import { PersonRecordsCountCell } from '@domain/involvement/components/PersonRecordsCountCell';
import { formatBirthDate } from '@domain/person/birth-date';
import { CreatePersonModal } from '@domain/person/components/CreatePersonModal';
import { EditPersonModal } from '@domain/person/components/EditPersonModal';
import { PeopleActionsCell } from '@domain/person/components/PeopleActionsCell';
import { formatCpf } from '@domain/person/cpf';
import { filterPeople } from '@domain/person/filter-people';
import { PeopleContextProvider } from '@domain/person/People.context';
import type { Person } from '@domain/person/person.type';

const COLUMNS: TableColumnsType<Person.Model> = [
    {
        title: 'ID',
        dataIndex: 'id',
        render: value => `#${value}`,
    },
    {
        title: 'Nome',
        dataIndex: 'name',
        sorter: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
    },
    {
        title: 'CPF',
        dataIndex: 'cpf',
        render: value => formatCpf(value),
    },
    {
        title: 'E-mail',
        dataIndex: 'email',
    },
    {
        title: 'Data de nascimento',
        dataIndex: 'birth_date',
        render: value => formatBirthDate(value),
    },
    {
        title: 'Relatos',
        key: 'records',
        align: 'center',
        render: (_, person) => <PersonRecordsCountCell personId={person.id} />,
    },
    {
        render: (_, person) => <PeopleActionsCell person={person} />,
    },
];

export function People() {
    const [query, setQuery] = useState('');

    return (
        <PeopleContextProvider>
            {({
                isLoading,
                people,
                isCreateModalVisible,
                setIsCreateModalVisible,
                isEditModalVisible,
            }) => (
                <Fragment>
                    <main>
                        <Row justify="space-between" align="middle">
                            <Typography.Title level={3}>
                                Pessoas
                            </Typography.Title>

                            <Button
                                type="primary"
                                onClick={() => setIsCreateModalVisible(true)}
                            >
                                Cadastrar
                            </Button>
                        </Row>

                        <Input.Search
                            allowClear
                            placeholder="Buscar por nome, CPF ou e-mail"
                            value={query}
                            onChange={event => setQuery(event.target.value)}
                            style={{ maxWidth: 360, marginBottom: 16 }}
                        />

                        <Table
                            columns={COLUMNS}
                            dataSource={filterPeople(people, query)}
                            loading={isLoading}
                        />
                    </main>

                    <Show when={isCreateModalVisible}>
                        <CreatePersonModal />
                    </Show>

                    <Show when={isEditModalVisible}>
                        <EditPersonModal />
                    </Show>
                </Fragment>
            )}
        </PeopleContextProvider>
    );
}

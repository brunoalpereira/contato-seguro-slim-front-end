import { Descriptions, Drawer, Empty, Flex, List, Typography } from 'antd';

import { formatBirthDate } from '@domain/person/birth-date';
import { formatCpf } from '@domain/person/cpf';
import type { Person } from '@domain/person/person.type';
import { RECORD_STATUS_LABELS } from '@domain/record/record-status';

import { useInvolvementIndex } from '../InvolvementIndex.context';
import { AnonymityTag } from './AnonymityTag';
import { InvolvementTypeTag } from './InvolvementTypeTag';

type Props = {
    person: Person.Model;
    onClose: () => void;
};

/** Relatos em que a pessoa aparece, com o papel em cada um (dados do índice de envolvimentos). */
export function PersonRecordsDrawer({ person, onClose }: Props) {
    const { index, isRefreshing } = useInvolvementIndex();

    const items = index.byPerson.get(person.id) ?? [];

    return (
        <Drawer
            open
            title="Relatos da pessoa"
            width={560}
            onClose={onClose}
        >
            <Flex vertical gap="large">
                <Descriptions
                    title={person.name}
                    column={1}
                    size="small"
                    items={[
                        { key: 'cpf', label: 'CPF', children: formatCpf(person.cpf) },
                        { key: 'email', label: 'E-mail', children: person.email },
                        { key: 'birth', label: 'Nascimento', children: formatBirthDate(person.birth_date) },
                    ]}
                />

                <List
                    header={<Typography.Text strong>Envolvida em {items.length} {items.length === 1 ? 'relato' : 'relatos'}</Typography.Text>}
                    loading={isRefreshing && items.length === 0}
                    dataSource={items}
                    locale={{
                        emptyText: (
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description="Esta pessoa não está vinculada a nenhum relato. Para vincular, use o botão Envolvidos na tela de Relatos."
                            />
                        ),
                    }}
                    renderItem={({ record, involvement }) => {
                        const entry = index.byRecord.get(record.id);

                        return (
                            <List.Item extra={<InvolvementTypeTag type={involvement.type} />}>
                                <List.Item.Meta
                                    title={<><Typography.Text type="secondary">#{record.id}</Typography.Text> {record.title}</>}
                                    description={(
                                        <Flex gap="small" align="center" wrap>
                                            {RECORD_STATUS_LABELS[record.status] ?? record.status}
                                            {entry && <AnonymityTag isAnonymous={entry.isAnonymous} />}
                                        </Flex>
                                    )}
                                />
                            </List.Item>
                        );
                    }}
                />
            </Flex>
        </Drawer>
    );
}

import { Alert, Drawer, Empty, Flex, List, Skeleton, Typography } from 'antd';

import { formatCpf } from '@domain/person/cpf';
import type { Record } from '@domain/record/record.type';

import { useInvolvementIndex } from '../InvolvementIndex.context';
import { useRecordInvolvements } from '../useRecordInvolvements';
import { AnonymityTag } from './AnonymityTag';
import { InvolvementForm } from './InvolvementForm';
import { InvolvementTypeTag } from './InvolvementTypeTag';
import { RemoveInvolvementButton } from './RemoveInvolvementButton';

type Props = {
    record: Record.Model;
    onClose: () => void;
};

export function InvolvementsDrawer({ record, onClose }: Props) {
    const { data, isLoading, refresh } = useRecordInvolvements(record.id);

    const { refresh: refreshInvolvementIndex } = useInvolvementIndex();

    /** Atualiza o Drawer e o índice (coluna de anonimato, bloqueio de exclusão de pessoas). */
    const onChange = () => {
        refresh();
        refreshInvolvementIndex();
    };

    const involvements = data?.involvements ?? [];

    return (
        <Drawer
            open
            title="Envolvidos no relato"
            width={560}
            onClose={onClose}
        >
            <Flex vertical gap="middle">
                <Flex justify="space-between" align="start" gap="small">
                    <div>
                        <Typography.Text type="secondary">#{record.id}</Typography.Text>
                        <Typography.Title level={5} style={{ margin: 0 }}>
                            {record.title}
                        </Typography.Title>
                    </div>

                    {data && <AnonymityTag isAnonymous={data.is_anonymous} />}
                </Flex>

                {data?.is_anonymous && (
                    <Alert
                        type="info"
                        showIcon
                        message="Relato anônimo"
                        description="Nenhum relatante está vinculado a este relato. Ao vincular uma pessoa como relatante, ele passa a ser identificado."
                    />
                )}

                <Skeleton loading={isLoading && !data} active>
                    <List
                        itemLayout="horizontal"
                        dataSource={involvements}
                        loading={isLoading && !!data}
                        locale={{
                            emptyText: (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="Nenhuma pessoa vinculada a este relato"
                                />
                            ),
                        }}
                        renderItem={involvement => (
                            <List.Item
                                actions={[
                                    <RemoveInvolvementButton
                                        key="remove"
                                        involvement={involvement}
                                        onRemoved={onChange}
                                    />,
                                ]}
                            >
                                <List.Item.Meta
                                    title={(
                                        <Flex gap="small" align="center" wrap>
                                            {involvement.person?.name ?? (
                                                <Typography.Text type="secondary" italic>
                                                    Pessoa removida
                                                </Typography.Text>
                                            )}
                                            <InvolvementTypeTag type={involvement.type} />
                                        </Flex>
                                    )}
                                    description={involvement.person
                                        ? `${formatCpf(involvement.person.cpf)} · ${involvement.person.email}`
                                        : `Cadastro #${involvement.person_id} foi excluído`}
                                />
                            </List.Item>
                        )}
                    />
                </Skeleton>

                <InvolvementForm
                    recordId={record.id}
                    linkedPersonIds={involvements.map(i => i.person_id)}
                    onCreated={onChange}
                />
            </Flex>
        </Drawer>
    );
}

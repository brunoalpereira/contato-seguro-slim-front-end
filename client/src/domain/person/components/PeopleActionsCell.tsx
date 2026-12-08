import { useState } from 'react';

import { App, Button, Popconfirm, Space, Tooltip } from 'antd';

import { DeleteOutlined, EditOutlined, FileSearchOutlined } from '@ant-design/icons';
import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { sleep } from '@domain/@shared/sleep';
import { PersonRecordsDrawer } from '@domain/involvement/components/PersonRecordsDrawer';
import { useInvolvementIndex } from '@domain/involvement/InvolvementIndex.context';

import { deletePerson } from '../api/delete-person.service';
import { usePeopleContext } from '../People.context';
import type { Person } from '../person.type';

type Props = { person: Person.Model };

export function PeopleActionsCell({ person }: Props) {
    const [isPopconfirmVisible, setIsPopconfirmVisible] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [isRecordsDrawerOpen, setIsRecordsDrawerOpen] = useState(false);

    const { setPersonId, setIsEditModalVisible, fetchPeople } = usePeopleContext();

    const app = App.useApp();

    const { index, isLoading: isIndexLoading } = useInvolvementIndex();

    const linkedRecordsCount = index.byPerson.get(person.id)?.length ?? 0;

    /**
     * Pessoas vinculadas a relatos não podem ser excluídas: o vínculo ficaria órfão e um relato
     * poderia continuar "identificado" por uma relatante que não existe mais (risco 2 do plano de design).
     */
    const deleteBlockedReason = isIndexLoading
        ? 'Verificando vínculos com relatos...'
        : linkedRecordsCount > 0
            ? `Vinculada a ${linkedRecordsCount} ${linkedRecordsCount === 1 ? 'relato' : 'relatos'}. Remova os vínculos antes de excluir.`
            : null;

    const handleEdit = () => {
        setPersonId(person.id);
        setIsEditModalVisible(true);
    };

    const handleDelete = async () => {
        setIsSending(true);

        const response = await deletePerson(person.id);

        await sleep(1000);

        setIsSending(false);

        if (hasServiceError(response))
            return handleServiceError(app, response);

        app.message.success('Pessoa excluída com sucesso.');

        setIsPopconfirmVisible(false);
        fetchPeople();
    };

    const deleteButton = deleteBlockedReason
        ? (
            <Tooltip title={deleteBlockedReason} placement="left">
                <Button
                    type="text"
                    icon={<DeleteOutlined />}
                    aria-label="Excluir (bloqueado)"
                    disabled
                />
            </Tooltip>
        )
        : (
            <Popconfirm
                title="Excluir pessoa"
                description={(
                    <span>
                        Tem certeza que deseja excluir {person.name}?
                        <br />
                        Depois de excluído, este CPF não poderá ser cadastrado novamente.
                    </span>
                )}
                open={isPopconfirmVisible}
                placement="left"
                cancelText="Não"
                okText="Sim"
                okType="danger"
                okButtonProps={{ loading: isSending }}
                onConfirm={handleDelete}
                onCancel={() => setIsPopconfirmVisible(false)}
            >
                <Button
                    type="text"
                    icon={<DeleteOutlined />}
                    title="Excluir"
                    onClick={() => setIsPopconfirmVisible(true)}
                />
            </Popconfirm>
        );

    return (
        <Space size="middle">
            <Button
                type="text"
                icon={<FileSearchOutlined />}
                title="Relatos da pessoa"
                onClick={() => setIsRecordsDrawerOpen(true)}
            />

            <Button
                type="text"
                icon={<EditOutlined />}
                title="Editar"
                onClick={handleEdit}
            />

            {deleteButton}

            {isRecordsDrawerOpen && (
                <PersonRecordsDrawer
                    person={person}
                    onClose={() => setIsRecordsDrawerOpen(false)}
                />
            )}
        </Space>
    );
}

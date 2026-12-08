import { useState } from 'react';
import { Link } from 'react-router';

import { App, Button, Card, Empty, Form, Select } from 'antd';

import { UserAddOutlined } from '@ant-design/icons';
import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { formatCpf } from '@domain/person/cpf';
import { filterPeople } from '@domain/person/filter-people';
import type { Person } from '@domain/person/person.type';
import { usePeopleList } from '@domain/person/usePeopleList';
import type { Record } from '@domain/record/record.type';

import { createInvolvement } from '../api/create-involvement.service';
import { type Involvement,INVOLVEMENT_TYPE_OPTIONS } from '../involvement.type';
import { getInvolvementErrorMessage } from '../involvement-errors';

type Values = {
    person_id: Person.Model['id'];
    type: Involvement.Type;
};

type Props = {
    recordId: Record.Model['id'];
    /** Pessoas já vinculadas ao relato: aparecem desabilitadas no Select (uma pessoa por relato). */
    linkedPersonIds: Person.Model['id'][];
    onCreated: () => void;
};

export function InvolvementForm({ recordId, linkedPersonIds, onCreated }: Props) {
    const [isSending, setIsSending] = useState(false);

    const { people, isLoading } = usePeopleList();

    const [form] = Form.useForm<Values>();

    const app = App.useApp();

    const personOptions = people.map(person => {
        const isLinked = linkedPersonIds.includes(person.id);

        return {
            value: person.id,
            label: `${person.name} · ${formatCpf(person.cpf)}${isLinked ? ' (já vinculada)' : ''}`,
            disabled: isLinked,
            person,
        };
    });

    const onFinish = async (values: Values) => {
        setIsSending(true);

        const response = await createInvolvement(recordId, values);

        setIsSending(false);

        if (hasServiceError(response))
            return handleServiceError(app, response, getInvolvementErrorMessage);

        app.message.success('Pessoa vinculada ao relato.');

        form.resetFields();
        onCreated();
    };

    const notFoundContent = (
        <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={<>Nenhuma pessoa encontrada. <Link to="/people">Cadastrar pessoa</Link></>}
        />
    );

    return (
        <Card size="small" title="Vincular pessoa">
            <Form
                form={form}
                onFinish={onFinish}
                name="createInvolvement"
                layout="vertical"
                autoComplete="off"
                requiredMark={false}
            >
                <Form.Item<Values>
                    name="person_id"
                    label="Pessoa"
                    rules={[{ required: true, message: 'Por favor, selecione uma pessoa.' }]}
                >
                    <Select
                        showSearch
                        loading={isLoading}
                        options={personOptions}
                        placeholder="Buscar por nome ou CPF"
                        notFoundContent={isLoading ? undefined : notFoundContent}
                        filterOption={(input, option) =>
                            !!option && filterPeople([option.person], input).length > 0
                        }
                    />
                </Form.Item>

                <Form.Item<Values>
                    name="type"
                    label="Tipo de envolvimento"
                    rules={[{ required: true, message: 'Por favor, selecione o tipo de envolvimento.' }]}
                >
                    <Select
                        options={INVOLVEMENT_TYPE_OPTIONS}
                        placeholder="Selecione o tipo"
                    />
                </Form.Item>

                <Button
                    type="primary"
                    htmlType="submit"
                    icon={<UserAddOutlined />}
                    loading={isSending}
                    block
                >
                    Vincular
                </Button>
            </Form>
        </Card>
    );
}

import { useState } from 'react';

import { App, Divider, Form, Modal } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { sleep } from '@domain/@shared/sleep';

import { createPerson } from '../api/create-person.service';
import { usePeopleContext } from '../People.context';
import { getCpfFieldError } from '../person-errors';
import { type PersonFormValues, toPersonBody } from '../person-form';
import { PersonFields } from './PersonFields';

export function CreatePersonModal() {
    const [isSending, setIsSending] = useState(false);

    const { setIsCreateModalVisible, fetchPeople } = usePeopleContext();

    const [form] = Form.useForm<PersonFormValues>();

    const app = App.useApp();

    const close = () => setIsCreateModalVisible(false);

    const onFinish = async (values: PersonFormValues) => {
        setIsSending(true);

        const response = await createPerson(toPersonBody(values));

        await sleep(1000);

        setIsSending(false);

        if (hasServiceError(response)) {
            const cpfError = getCpfFieldError(response);

            if (cpfError)
                return form.setFields([{ name: 'cpf', errors: [cpfError] }]);

            return handleServiceError(app, response);
        }

        app.message.success('Pessoa cadastrada com sucesso.');

        close();
        fetchPeople();
    };

    return (
        <Modal
            open
            title="Cadastrar pessoa"
            confirmLoading={isSending}
            onOk={form.submit}
            okText="Cadastrar"
            onCancel={close}
            cancelText="Cancelar"
        >
            <Divider />

            <Form
                form={form}
                onFinish={onFinish}
                name="createPerson"
                layout="vertical"
                autoComplete="off"
            >
                <PersonFields />
            </Form>
        </Modal>
    );
}

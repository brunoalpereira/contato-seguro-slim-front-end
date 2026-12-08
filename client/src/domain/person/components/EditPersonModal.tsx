import { useState } from 'react';

import { App, Divider, Form, Modal } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { sleep } from '@domain/@shared/sleep';

import { updatePerson } from '../api/update-person.service';
import { usePeopleContext } from '../People.context';
import { getCpfFieldError } from '../person-errors';
import { type PersonFormValues, toPersonBody, toPersonFormValues } from '../person-form';
import { PersonFields } from './PersonFields';

export function EditPersonModal() {
    const [isSending, setIsSending] = useState(false);

    const {
        person,
        setIsEditModalVisible,
        setPersonId,
        fetchPeople,
    } = usePeopleContext();

    if (!person)
        throw new Error('Value of the `person` property is unknown');

    const app = App.useApp();

    const [form] = Form.useForm<PersonFormValues>();

    const close = () => {
        setIsEditModalVisible(false);
        setPersonId(null);
    };

    const onFinish = async (values: PersonFormValues) => {
        setIsSending(true);

        const response = await updatePerson(person.id, toPersonBody(values));

        await sleep(1000);

        setIsSending(false);

        if (hasServiceError(response)) {
            const cpfError = getCpfFieldError(response);

            if (cpfError)
                return form.setFields([{ name: 'cpf', errors: [cpfError] }]);

            return handleServiceError(app, response);
        }

        app.message.success('Pessoa atualizada com sucesso.');

        close();
        fetchPeople();
    };

    return (
        <Modal
            open
            title="Editar pessoa"
            confirmLoading={isSending}
            onOk={form.submit}
            okText="Confirmar"
            onCancel={close}
            cancelText="Cancelar"
        >
            <Divider />

            <Form
                form={form}
                onFinish={onFinish}
                name="editPerson"
                layout="vertical"
                autoComplete="off"
                initialValues={toPersonFormValues(person)}
            >
                <PersonFields />
            </Form>
        </Modal>
    );
}

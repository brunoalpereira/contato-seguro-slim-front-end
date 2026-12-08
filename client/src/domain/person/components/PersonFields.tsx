import { Fragment } from 'react';

import { DatePicker, Form, Input } from 'antd';

import { DISPLAY_DATE_FORMAT, isFutureDate } from '../birth-date';
import { formatCpf, isCpfFormatValid } from '../cpf';
import type { PersonFormValues } from '../person-form';

export function PersonFields() {
    return (
        <Fragment>
            <Form.Item<PersonFormValues>
                name="name"
                label="Nome completo"
                rules={[{ required: true, whitespace: true, message: 'Por favor, digite o nome completo.' }]}
            >
                <Input placeholder="Nome completo da pessoa" />
            </Form.Item>

            <Form.Item<PersonFormValues>
                name="cpf"
                label="CPF"
                normalize={value => formatCpf(value ?? '')}
                rules={[
                    { required: true, message: 'Por favor, digite o CPF.' },
                    {
                        validator: (_, value?: string) => !value || isCpfFormatValid(value)
                            ? Promise.resolve()
                            : Promise.reject(new Error('O CPF deve ter 11 dígitos.')),
                    },
                ]}
            >
                <Input placeholder="000.000.000-00" inputMode="numeric" />
            </Form.Item>

            <Form.Item<PersonFormValues>
                name="email"
                label="E-mail"
                rules={[
                    { required: true, message: 'Por favor, digite o e-mail.' },
                    { type: 'email', message: 'Por favor, digite um e-mail válido.' },
                ]}
            >
                <Input placeholder="nome@exemplo.com" />
            </Form.Item>

            <Form.Item<PersonFormValues>
                name="birth_date"
                label="Data de nascimento"
                rules={[{ required: true, message: 'Por favor, selecione a data de nascimento.' }]}
            >
                <DatePicker
                    format={DISPLAY_DATE_FORMAT}
                    placeholder="DD/MM/AAAA"
                    disabledDate={isFutureDate}
                    style={{ width: '100%' }}
                />
            </Form.Item>
        </Fragment>
    );
}

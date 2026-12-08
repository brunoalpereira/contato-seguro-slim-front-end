import type { Dayjs } from 'dayjs';

import type { PersonBody } from './api/create-person.service';
import { fromApiDate, toApiDate } from './birth-date';
import { formatCpf, onlyDigits } from './cpf';
import type { Person } from './person.type';

/** Valores do formulário: CPF mascarado e data como `Dayjs` (valor do `DatePicker`). */
export type PersonFormValues = {
    name: string;
    cpf: string;
    email: string;
    birth_date: Dayjs;
};

/** Formulário → corpo aceito pela API. */
export function toPersonBody(values: PersonFormValues): PersonBody {
    return {
        name: values.name.trim(),
        cpf: onlyDigits(values.cpf),
        email: values.email.trim(),
        birth_date: toApiDate(values.birth_date),
    };
}

/** Pessoa da API → valores iniciais do formulário (usado na edição). */
export function toPersonFormValues(person: Person.Model): PersonFormValues {
    return {
        name: person.name,
        cpf: formatCpf(person.cpf),
        email: person.email,
        birth_date: fromApiDate(person.birth_date),
    };
}

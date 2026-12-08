import dayjs, { type Dayjs } from 'dayjs';

/** Formato de data usado pela API (data sem hora). */
export const API_DATE_FORMAT = 'YYYY-MM-DD';

/** Formato exibido ao usuário. */
export const DISPLAY_DATE_FORMAT = 'DD/MM/YYYY';

/**
 * Converte `YYYY-MM-DD` para `DD/MM/YYYY`.
 *
 * O dayjs interpreta `YYYY-MM-DD` no fuso local (diferente de `new Date()`, que usa UTC),
 * então o dia não é deslocado.
 */
export function formatBirthDate(value: string): string {
    const date = dayjs(value);

    return date.isValid() ? date.format(DISPLAY_DATE_FORMAT) : value;
}

/** Converte a data escolhida no `DatePicker` para o formato da API, sem passar por UTC. */
export function toApiDate(value: Dayjs): string {
    return value.format(API_DATE_FORMAT);
}

/** Converte a data da API para o valor do `DatePicker`. */
export function fromApiDate(value: string): Dayjs {
    return dayjs(value, API_DATE_FORMAT);
}

/** Datas de nascimento não podem estar no futuro. */
export function isFutureDate(value: Dayjs): boolean {
    return value.isAfter(dayjs(), 'day');
}

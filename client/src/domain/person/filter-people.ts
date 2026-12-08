import { onlyDigits } from './cpf';
import type { Person } from './person.type';

function normalize(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .trim();
}

/**
 * Filtra pessoas por nome, e-mail ou CPF.
 * Ignora maiúsculas e acentos; o CPF pode ser buscado com ou sem máscara.
 */
export function filterPeople(people: Person.Model[], query: string): Person.Model[] {
    const text = normalize(query);

    if (!text)
        return people;

    const digits = onlyDigits(query);

    return people.filter(person =>
        normalize(person.name).includes(text)
        || normalize(person.email).includes(text)
        || (digits.length > 0 && person.cpf.includes(digits)),
    );
}

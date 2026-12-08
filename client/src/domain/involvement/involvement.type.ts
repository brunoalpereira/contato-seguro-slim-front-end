import type { Person } from '@domain/person/person.type';
import type { Record } from '@domain/record/record.type';

export namespace Involvement {
    export type Type =
        | 'whistleblower'
        | 'witness'
        | 'victim'
        | 'denounced';

    export type Model = {
        id: number;
        type: Type;
        record_id: Record.Model['id'];
        person_id: Person.Model['id'];
        created_at: string;
        updated_at: string | null;
        deleted_at: string | null;
        /** `null` quando a pessoa foi excluída depois do vínculo (risco 2 do plano de design). */
        person: Person.Model | null;
    };
}

/** Ordem de exibição dos tipos (Select, legendas, gráficos). */
export const INVOLVEMENT_TYPES: Involvement.Type[] = ['whistleblower', 'witness', 'victim', 'denounced'];

export const INVOLVEMENT_TYPE_LABELS: { [T in Involvement.Type]: string } = {
    whistleblower: 'Relatante',
    witness: 'Testemunha',
    victim: 'Vítima',
    denounced: 'Denunciado',
};

/** Cores de `Tag` do Ant Design. */
export const INVOLVEMENT_TYPE_COLORS: { [T in Involvement.Type]: string } = {
    whistleblower: 'blue',
    witness: 'gold',
    victim: 'purple',
    denounced: 'red',
};

export const INVOLVEMENT_TYPE_OPTIONS = INVOLVEMENT_TYPES.map(type => ({
    label: INVOLVEMENT_TYPE_LABELS[type],
    value: type,
}));

import type { Record } from '@domain/record/record.type';

import type { ListInvolvementsData } from './api/list-involvements.service';
import type { Involvement } from './involvement.type';

export type RecordInvolvements = {
    record: Record.Model;
    /** Valor calculado pela API (`is_anonymous`). */
    isAnonymous: boolean;
    involvements: Involvement.Model[];
};

export type PersonInvolvement = {
    record: Record.Model;
    involvement: Involvement.Model;
};

export type InvolvementIndex = {
    byRecord: Map<Record.Model['id'], RecordInvolvements>;
    byPerson: Map<Involvement.Model['person_id'], PersonInvolvement[]>;
};

export const EMPTY_INVOLVEMENT_INDEX: InvolvementIndex = {
    byRecord: new Map(),
    byPerson: new Map(),
};

/**
 * Monta o índice de envolvimentos a partir dos envolvidos de cada relato.
 * A API só fornece envolvidos relato a relato; o índice permite consultar
 * "quem está em qual relato" nos dois sentidos (seção 2.3 do plano de design).
 */
export function buildInvolvementIndex(
    entries: { record: Record.Model; data: ListInvolvementsData }[],
): InvolvementIndex {
    const byRecord: InvolvementIndex['byRecord'] = new Map();
    const byPerson: InvolvementIndex['byPerson'] = new Map();

    for (const { record, data } of entries) {
        byRecord.set(record.id, {
            record,
            isAnonymous: data.is_anonymous,
            involvements: data.involvements,
        });

        for (const involvement of data.involvements) {
            const list = byPerson.get(involvement.person_id) ?? [];

            list.push({ record, involvement });
            byPerson.set(involvement.person_id, list);
        }
    }

    return { byRecord, byPerson };
}

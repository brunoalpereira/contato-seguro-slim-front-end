import type { Person } from '@domain/person/person.type';

import { useInvolvementIndex } from '../InvolvementIndex.context';

type Props = { personId: Person.Model['id'] };

export function PersonRecordsCountCell({ personId }: Props) {
    const { index, isLoading } = useInvolvementIndex();

    if (isLoading)
        return '—';

    return index.byPerson.get(personId)?.length ?? 0;
}

import { Spin } from 'antd';

import type { Record } from '@domain/record/record.type';

import { useInvolvementIndex } from '../InvolvementIndex.context';
import { AnonymityTag } from './AnonymityTag';

type Props = { recordId: Record.Model['id'] };

export function RecordAnonymityCell({ recordId }: Props) {
    const { index, isRefreshing } = useInvolvementIndex();

    const entry = index.byRecord.get(recordId);

    if (entry)
        return <AnonymityTag isAnonymous={entry.isAnonymous} />;

    return isRefreshing ? <Spin size="small" /> : '—';
}

export function RecordInvolvementsCountCell({ recordId }: Props) {
    const { index } = useInvolvementIndex();

    return index.byRecord.get(recordId)?.involvements.length ?? '—';
}

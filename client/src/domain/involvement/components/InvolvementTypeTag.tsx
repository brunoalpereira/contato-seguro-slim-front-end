import { Tag } from 'antd';

import { type Involvement,INVOLVEMENT_TYPE_COLORS, INVOLVEMENT_TYPE_LABELS } from '../involvement.type';

type Props = { type: Involvement.Type };

export function InvolvementTypeTag({ type }: Props) {
    return (
        <Tag color={INVOLVEMENT_TYPE_COLORS[type]}>
            {INVOLVEMENT_TYPE_LABELS[type]}
        </Tag>
    );
}

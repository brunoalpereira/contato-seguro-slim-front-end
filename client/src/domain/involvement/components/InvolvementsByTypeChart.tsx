import { Flex, theme, Tooltip, Typography } from 'antd';

import type { DashboardStats } from '../dashboard-stats';
import { INVOLVEMENT_TYPE_LABELS } from '../involvement.type';

type Props = {
    byType: DashboardStats['byType'];
    total: number;
};

/**
 * Barras horizontais de uma só cor: os tipos são identificados pelo rótulo, não pela cor
 * (uma única série). Valor direto ao lado de cada barra e tooltip no hover.
 */
export function InvolvementsByTypeChart({ byType, total }: Props) {
    const { token } = theme.useToken();

    const max = Math.max(...byType.map(t => t.count), 1);

    return (
        <Flex vertical gap={12} role="list" aria-label="Envolvimentos por tipo">
            {byType.map(({ type, count }) => {
                const label = INVOLVEMENT_TYPE_LABELS[type];
                const percent = total ? Math.round((count / total) * 100) : 0;

                return (
                    <Tooltip
                        key={type}
                        title={`${label}: ${count} ${count === 1 ? 'envolvimento' : 'envolvimentos'} (${percent}% do total)`}
                        placement="top"
                    >
                        <div
                            role="listitem"
                            aria-label={`${label}: ${count}`}
                            style={{ display: 'grid', gridTemplateColumns: '96px 1fr 32px', alignItems: 'center', gap: 12, cursor: 'default', padding: '4px 0' }}
                        >
                            <Typography.Text>{label}</Typography.Text>

                            <div style={{ height: 12, background: token.colorFillTertiary, borderRadius: 4 }}>
                                <div
                                    style={{
                                        width: `${(count / max) * 100}%`,
                                        minWidth: count > 0 ? 4 : 0,
                                        height: '100%',
                                        background: token.colorPrimary,
                                        borderRadius: '0 4px 4px 0',
                                    }}
                                />
                            </div>

                            <Typography.Text strong style={{ textAlign: 'right' }}>{count}</Typography.Text>
                        </div>
                    </Tooltip>
                );
            })}
        </Flex>
    );
}

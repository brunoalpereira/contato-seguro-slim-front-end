import { Tag, Tooltip } from 'antd';

import { EyeInvisibleOutlined, UserOutlined } from '@ant-design/icons';

type Props = { isAnonymous: boolean };

export function AnonymityTag({ isAnonymous }: Props) {
    if (isAnonymous)
        return (
            <Tooltip title="Nenhum relatante vinculado a este relato.">
                <Tag icon={<EyeInvisibleOutlined />} color="default">
                    Anônimo
                </Tag>
            </Tooltip>
        );

    return (
        <Tooltip title="Há ao menos um relatante vinculado a este relato.">
            <Tag icon={<UserOutlined />} color="green">
                Identificado
            </Tag>
        </Tooltip>
    );
}

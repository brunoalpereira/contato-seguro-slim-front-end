import { App, Button, Popconfirm } from 'antd';

import { DeleteOutlined } from '@ant-design/icons';
import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';

import { deleteInvolvement } from '../api/delete-involvement.service';
import { type Involvement,INVOLVEMENT_TYPE_LABELS } from '../involvement.type';
import { getInvolvementErrorMessage } from '../involvement-errors';

type Props = {
    involvement: Involvement.Model;
    onRemoved: () => void;
};

export function RemoveInvolvementButton({ involvement, onRemoved }: Props) {
    const app = App.useApp();

    const name = involvement.person?.name ?? 'esta pessoa';
    const type = INVOLVEMENT_TYPE_LABELS[involvement.type].toLowerCase();

    /** Retornar a Promise faz o Popconfirm exibir o loading no botão "Remover". */
    const handleRemove = async () => {
        const response = await deleteInvolvement(involvement.record_id, involvement.id);

        if (hasServiceError(response)) {
            handleServiceError(app, response, getInvolvementErrorMessage);

            // O vínculo pode já ter sido removido em outra aba: a lista é atualizada mesmo assim.
            return onRemoved();
        }

        app.message.success('Vínculo removido.');

        onRemoved();
    };

    return (
        <Popconfirm
            title="Remover vínculo"
            description={(
                <span>
                    Remover {name} como {type} deste relato?
                    <br />
                    Esta pessoa não poderá ser vinculada novamente a este relato.
                </span>
            )}
            placement="left"
            cancelText="Cancelar"
            okText="Remover"
            okType="danger"
            onConfirm={handleRemove}
        >
            <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                title="Remover vínculo"
            />
        </Popconfirm>
    );
}

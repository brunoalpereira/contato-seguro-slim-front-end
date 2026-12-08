import { useNavigate } from 'react-router';

import { Alert, Card, Col, Empty, List, Row, Skeleton, Statistic, Typography } from 'antd';

import { AuditOutlined, EyeInvisibleOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { InvolvementsByTypeChart } from '@domain/involvement/components/InvolvementsByTypeChart';
import { computeDashboardStats } from '@domain/involvement/dashboard-stats';
import { useInvolvementIndex } from '@domain/involvement/InvolvementIndex.context';
import { usePeopleList } from '@domain/person/usePeopleList';

export function Dashboard() {
    const navigate = useNavigate();

    const { index, isLoading } = useInvolvementIndex();
    const { people, isLoading: isPeopleLoading } = usePeopleList();

    const stats = computeDashboardStats(index);

    return (
        <>
            <Typography.Title level={3}>Bem-vindo(a) ao Contato Seguro Slim!</Typography.Title>

            <Alert
                type="warning"
                showIcon
                message="Aviso sobre os dados de exemplo"
                description="Os dados cadastrados neste ambiente são meramente ilustrativos e foram gerados para fins de desenvolvimento e teste. Empresas, relatos e demais informações são fictícios. Qualquer semelhança com pessoas, empresas ou situações reais é mera coincidência."
                style={{ marginBottom: 24 }}
            />

            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic title="Relatos" value={stats.totalRecords} loading={isLoading} prefix={<AuditOutlined />} />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Relatos anônimos"
                            value={stats.anonymousRecords.length}
                            suffix={stats.anonymousPercent !== null ? `(${stats.anonymousPercent}%)` : undefined}
                            loading={isLoading}
                            prefix={<EyeInvisibleOutlined />}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic title="Pessoas cadastradas" value={people.length} loading={isPeopleLoading} prefix={<TeamOutlined />} />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Pessoas envolvidas em relatos"
                            value={stats.involvedPeopleCount}
                            loading={isLoading}
                            prefix={<UserOutlined />}
                        />
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card title="Envolvimentos por tipo" extra={!isLoading && `${stats.totalInvolvements} no total`} style={{ height: '100%' }}>
                        <Skeleton loading={isLoading} active>
                            {stats.totalInvolvements > 0
                                ? <InvolvementsByTypeChart byType={stats.byType} total={stats.totalInvolvements} />
                                : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nenhum envolvimento registrado" />}
                        </Skeleton>
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card
                        title="Relatos anônimos"
                        extra={<Typography.Link onClick={() => navigate('/records')}>Ver relatos</Typography.Link>}
                        style={{ height: '100%' }}
                    >
                        <Skeleton loading={isLoading} active>
                            <Typography.Paragraph type="secondary">
                                Relatos sem nenhum relatante vinculado.
                            </Typography.Paragraph>

                            <List
                                size="small"
                                dataSource={stats.anonymousRecords}
                                pagination={stats.anonymousRecords.length > 5 ? { pageSize: 5, size: 'small' } : false}
                                locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Todos os relatos estão identificados" /> }}
                                renderItem={record => (
                                    <List.Item>
                                        <Typography.Text type="secondary">#{record.id}</Typography.Text>&nbsp;{record.title}
                                    </List.Item>
                                )}
                            />
                        </Skeleton>
                    </Card>
                </Col>
            </Row>
        </>
    );
}

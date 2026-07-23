import { Card, Col, Row, Spin, Statistic, Typography, Alert } from 'antd';
import { useDashboardSummary } from '@/hooks';
import { formatMoney, getErrorMessage } from '@/utils';

export function HomePage() {
  const { data, isLoading, isError, error } = useDashboardSummary();

  return (
    <div>
      <Typography.Title level={2} style={{ marginBottom: 4, color: '#F5D76E' }}>
        Dashboard
      </Typography.Title>
      <Typography.Paragraph type="secondary" style={{ marginBottom: 24 }}>
        Snapshot of wallets, balances, and ledger activity.
      </Typography.Paragraph>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <Spin size="large" />
        </div>
      ) : null}

      {isError ? <Alert type="error" showIcon message={getErrorMessage(error)} /> : null}

      {data ? (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} xl={8} xxl={4}>
            <Card className="glass-card stat-glow">
              <Statistic title="Total wallets" value={data.totalWallets} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={8} xxl={5}>
            <Card className="glass-card stat-glow">
              <Statistic title="Total balance" value={formatMoney(data.totalBalance)} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={8} xxl={5}>
            <Card className="glass-card stat-glow">
              <Statistic title="Total credits" value={formatMoney(data.totalCredits)} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={12} xxl={5}>
            <Card className="glass-card stat-glow">
              <Statistic title="Total debits" value={formatMoney(data.totalDebits)} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={12} xxl={5}>
            <Card className="glass-card stat-glow">
              <Statistic title="Transactions" value={data.transactionCount} />
            </Card>
          </Col>
        </Row>
      ) : null}
    </div>
  );
}

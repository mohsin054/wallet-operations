import { Link, useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useWallet, useWalletTransactions } from '@/hooks';
import { formatDate, formatMoney, getErrorMessage } from '@/utils';

export function WalletDetailPage() {
  const params = useParams();
  const walletId = Number(params.id);
  const walletQuery = useWallet(walletId);
  const transactionsQuery = useWalletTransactions(walletId);

  if (!Number.isFinite(walletId) || walletId <= 0) {
    return <Alert type="error" showIcon message="Invalid wallet id" />;
  }

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <Typography.Title level={2} style={{ marginBottom: 4, color: '#F5D76E' }}>
            Wallet #{walletId}
          </Typography.Title>
          <Typography.Text type="secondary">
            Balance, status, and movement history.
          </Typography.Text>
        </div>
        <Link to={`/transactions?walletId=${walletId}`}>
          <Button type="primary">Credit / Debit</Button>
        </Link>
      </div>

      {walletQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin />
        </div>
      ) : null}

      {walletQuery.isError ? (
        <Alert type="error" showIcon message={getErrorMessage(walletQuery.error)} />
      ) : null}

      {walletQuery.data ? (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card stat-glow">
              <Statistic
                title="Balance"
                value={formatMoney(
                  walletQuery.data.balance,
                  walletQuery.data.currency,
                )}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card">
              <Statistic
                title="Status"
                valueRender={() => (
                  <Tag color={walletQuery.data.status === 'ACTIVE' ? 'gold' : 'default'}>
                    {walletQuery.data.status}
                  </Tag>
                )}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card">
              <Statistic title="User ID" value={walletQuery.data.userId} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card">
              <Statistic title="Currency" value={walletQuery.data.currency} />
            </Card>
          </Col>
        </Row>
      ) : null}

      <Card className="glass-card" title="Ledger">
        {transactionsQuery.isLoading ? <Spin /> : null}
        {transactionsQuery.isError ? (
          <Alert
            type="error"
            showIcon
            message={getErrorMessage(transactionsQuery.error)}
          />
        ) : null}
        {!transactionsQuery.isLoading &&
        !transactionsQuery.isError &&
        transactionsQuery.data?.length === 0 ? (
          <Empty description="No movements on this wallet yet." />
        ) : null}
        {transactionsQuery.data && transactionsQuery.data.length > 0 ? (
          <Table
            rowKey="id"
            dataSource={transactionsQuery.data}
            pagination={{ pageSize: 6 }}
            columns={[
              { title: 'ID', dataIndex: 'id', width: 70 },
              {
                title: 'Type',
                dataIndex: 'type',
                render: (type: string) => (
                  <Tag color={type === 'CREDIT' ? 'green' : 'orange'}>{type}</Tag>
                ),
              },
              {
                title: 'Amount',
                dataIndex: 'amount',
                render: (amount: string) => formatMoney(amount),
              },
              {
                title: 'Before',
                dataIndex: 'balanceBefore',
                render: (amount: string) => formatMoney(amount),
              },
              {
                title: 'After',
                dataIndex: 'balanceAfter',
                render: (amount: string) => formatMoney(amount),
              },
              { title: 'Reference', dataIndex: 'referenceId' },
              {
                title: 'When',
                dataIndex: 'createdAt',
                render: (value: string) => formatDate(value),
              },
            ]}
          />
        ) : null}
      </Card>
    </Space>
  );
}

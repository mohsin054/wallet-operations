import { useState } from 'react';
import {
  Alert,
  Card,
  Col,
  DatePicker,
  Row,
  Space,
  Spin,
  Statistic,
  Typography,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useDailySummary } from '@/hooks';
import { formatMoney, getErrorMessage, todayDateInput } from '@/utils';

export function ReportsPage() {
  const [date, setDate] = useState(todayDateInput());
  const { data, isLoading, isError, error, isFetching } = useDailySummary(date);

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div>
        <Typography.Title level={2} style={{ marginBottom: 4, color: '#F5D76E' }}>
          Daily summary
        </Typography.Title>
        <Typography.Text type="secondary">
          Credits and debits for a single day, plus current wallet status counts.
        </Typography.Text>
      </div>

      <Card className="glass-card" title="Filter">
        <Space>
          <DatePicker
            value={dayjs(date)}
            allowClear={false}
            onChange={(value: Dayjs | null) => {
              if (value) {
                setDate(value.format('YYYY-MM-DD'));
              }
            }}
          />
          {isFetching && !isLoading ? <Spin size="small" /> : null}
        </Space>
      </Card>

      {isError ? <Alert type="error" showIcon message={getErrorMessage(error)} /> : null}

      {isLoading && !data ? (
        <div style={{ textAlign: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : null}

      {data ? (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Card className="glass-card">
              <Statistic title="Date" value={data.date} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card className="glass-card stat-glow">
              <Statistic title="Total credits" value={formatMoney(data.totalCredits)} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card className="glass-card stat-glow">
              <Statistic title="Total debits" value={formatMoney(data.totalDebits)} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card className="glass-card">
              <Statistic title="Transactions" value={data.transactionCount} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card className="glass-card">
              <Statistic title="Active wallets" value={data.activeWallets} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card className="glass-card">
              <Statistic title="Inactive wallets" value={data.inactiveWallets} />
            </Card>
          </Col>
        </Row>
      ) : null}
    </Space>
  );
}

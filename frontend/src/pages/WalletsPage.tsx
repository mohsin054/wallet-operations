import { Link } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useCreateWallet, useUsers, useWallets } from '@/hooks';
import type { CreateWalletPayload } from '@/types';
import { formatDate, formatMoney, getErrorMessage } from '@/utils';

export function WalletsPage() {
  const { data: wallets, isLoading, isError, error } = useWallets();
  const { data: users } = useUsers();
  const createWallet = useCreateWallet();
  const [form] = Form.useForm<CreateWalletPayload>();

  const onCreate = async (values: CreateWalletPayload) => {
    try {
      const res = await createWallet.mutateAsync({
        userId: Number(values.userId),
        currency: values.currency,
        status: values.status,
      });
      message.success(res.message);
      form.resetFields();
      form.setFieldsValue({ currency: 'PKR', status: 'ACTIVE' });
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div>
        <Typography.Title level={2} style={{ marginBottom: 4, color: '#F5D76E' }}>
          Wallets
        </Typography.Title>
        <Typography.Text type="secondary">
          One wallet per user. Open a row to inspect ledger history.
        </Typography.Text>
      </div>

      <Card className="glass-card" title="Open wallet">
        <Form
          form={form}
          layout="vertical"
          onFinish={onCreate}
          initialValues={{ currency: 'PKR', status: 'ACTIVE' }}
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                name="userId"
                label="User"
                rules={[{ required: true, message: 'Pick a user' }]}
              >
                <Select
                  placeholder="Select user"
                  options={users?.map((user) => ({
                    value: user.id,
                    label: `${user.id} — ${user.fullName}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="currency" label="Currency">
                <Select options={[{ value: 'PKR', label: 'PKR' }]} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="status" label="Status">
                <Select
                  options={[
                    { value: 'ACTIVE', label: 'ACTIVE' },
                    { value: 'BLOCKED', label: 'BLOCKED' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Button
            type="primary"
            htmlType="submit"
            icon={<PlusOutlined />}
            loading={createWallet.isPending}
          >
            Create wallet
          </Button>
        </Form>
      </Card>

      {isError ? <Alert type="error" showIcon message={getErrorMessage(error)} /> : null}

      <Card className="glass-card" title="All wallets">
        <Table
          rowKey="id"
          loading={isLoading}
          dataSource={wallets}
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: 'No wallets yet.' }}
          columns={[
            { title: 'ID', dataIndex: 'id', width: 70 },
            { title: 'User', dataIndex: 'userId' },
            {
              title: 'Balance',
              dataIndex: 'balance',
              render: (balance: string, row) => formatMoney(balance, row.currency),
            },
            {
              title: 'Status',
              dataIndex: 'status',
              render: (status: string) => (
                <Tag color={status === 'ACTIVE' ? 'gold' : 'default'}>{status}</Tag>
              ),
            },
            {
              title: 'Created',
              dataIndex: 'createdAt',
              render: (value: string) => formatDate(value),
            },
            {
              title: '',
              key: 'view',
              render: (_: unknown, row) => (
                <Link to={`/wallets/${row.id}`}>
                  <Button type="link">Open</Button>
                </Link>
              ),
            },
          ]}
        />
      </Card>
    </Space>
  );
}

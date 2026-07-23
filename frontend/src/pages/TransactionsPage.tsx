import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  useCreditWallet,
  useDebitWallet,
  useWallet,
  useWallets,
  useWalletTransactions,
} from '@/hooks';
import type { WalletTransactionPayload } from '@/types';
import { formatDate, formatMoney, getErrorMessage } from '@/utils';

type TxForm = WalletTransactionPayload & {
  walletId: number;
  type: 'CREDIT' | 'DEBIT';
};

export function TransactionsPage() {
  const [searchParams] = useSearchParams();
  const { data: wallets, isLoading: walletsLoading } = useWallets();
  const creditWallet = useCreditWallet();
  const debitWallet = useDebitWallet();
  const [form] = Form.useForm<TxForm>();
  const [walletId, setWalletId] = useState(0);

  const walletQuery = useWallet(walletId);
  const txQuery = useWalletTransactions(walletId);

  const activeWallets = useMemo(
    () => wallets?.filter((wallet) => wallet.status === 'ACTIVE') ?? [],
    [wallets],
  );

  useEffect(() => {
    const fromQuery = Number(searchParams.get('walletId'));
    if (!Number.isFinite(fromQuery) || fromQuery <= 0) {
      return;
    }

    setWalletId(fromQuery);
    form.setFieldsValue({ walletId: fromQuery });
  }, [searchParams, form]);

  const onSubmit = async (values: TxForm) => {
    const id = Number(values.walletId);
    setWalletId(id);

    const payload: WalletTransactionPayload = {
      amount: Number(values.amount),
      referenceId: values.referenceId.trim(),
      description: values.description?.trim() || undefined,
    };

    try {
      const res =
        values.type === 'CREDIT'
          ? await creditWallet.mutateAsync({ walletId: id, payload })
          : await debitWallet.mutateAsync({ walletId: id, payload });

      message.success(res.message);
      form.setFieldsValue({
        amount: undefined,
        referenceId: '',
        description: '',
      });
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  const busy = creditWallet.isPending || debitWallet.isPending;

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div>
        <Typography.Title level={2} style={{ marginBottom: 4, color: '#F5D76E' }}>
          Transactions
        </Typography.Title>
        <Typography.Text type="secondary">
          Post credits and debits. Reuse a reference id and the API returns the
          original row instead of charging twice.
        </Typography.Text>
      </div>

      <Card className="glass-card" title="Post movement">
        <Form
          form={form}
          layout="vertical"
          onFinish={onSubmit}
          initialValues={{ type: 'CREDIT' }}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="walletId"
                label="Wallet"
                rules={[{ required: true, message: 'Select a wallet' }]}
              >
                <Select
                  placeholder="Select active wallet"
                  loading={walletsLoading}
                  onChange={(value) => setWalletId(Number(value))}
                  options={activeWallets.map((wallet) => ({
                    value: wallet.id,
                    label: `#${wallet.id} · user ${wallet.userId} · ${formatMoney(wallet.balance)}`,
                  }))}
                  notFoundContent={
                    walletsLoading ? 'Loading...' : 'No active wallets'
                  }
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="type" label="Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'CREDIT', label: 'CREDIT' },
                    { value: 'DEBIT', label: 'DEBIT' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="amount"
                label="Amount"
                rules={[
                  { required: true, message: 'Amount is required' },
                  {
                    validator: async (_, value) => {
                      if (value === 0) {
                        return Promise.reject(new Error('Amount cannot be zero'));
                      }
                    },
                  },
                ]}
              >
                <InputNumber
                  step={0.01}
                  precision={2}
                  style={{ width: '100%' }}
                  placeholder="100.00"
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="referenceId"
                label="Reference ID"
                rules={[{ required: true, message: 'Reference is required' }]}
              >
                <Input placeholder="ref-001" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="description" label="Description">
                <Input placeholder="Optional note" />
              </Form.Item>
            </Col>
          </Row>

          <Space>
            <Button type="primary" htmlType="submit" loading={busy}>
              Submit
            </Button>
            {walletQuery.data ? (
              <Typography.Text type="secondary">
                Balance now:{' '}
                <Typography.Text style={{ color: '#F5D76E' }}>
                  {formatMoney(walletQuery.data.balance, walletQuery.data.currency)}
                </Typography.Text>
              </Typography.Text>
            ) : null}
          </Space>
        </Form>
      </Card>

      {walletId > 0 ? (
        <Card className="glass-card" title={`History · wallet #${walletId}`}>
          {txQuery.isError ? (
            <Alert type="error" showIcon message={getErrorMessage(txQuery.error)} />
          ) : null}
          {!txQuery.isLoading &&
          !txQuery.isFetching &&
          txQuery.data?.length === 0 ? (
            <Empty description="Nothing posted yet for this wallet." />
          ) : null}
          {(txQuery.data?.length ?? 0) > 0 || txQuery.isLoading || txQuery.isFetching ? (
            <Table
              rowKey="id"
              loading={txQuery.isLoading || txQuery.isFetching}
              dataSource={txQuery.data}
              pagination={{ pageSize: 6 }}
              columns={[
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
      ) : null}
    </Space>
  );
}

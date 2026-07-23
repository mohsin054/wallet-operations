import { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { useCreateUser, useUpdateUser, useUsers } from '@/hooks';
import type { CreateUserPayload, UpdateUserPayload, User } from '@/types';
import { formatDate, getErrorMessage } from '@/utils';

export function UsersPage() {
  const { data: users, isLoading, isError, error } = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const [createForm] = Form.useForm<CreateUserPayload>();
  const [editForm] = Form.useForm<UpdateUserPayload>();
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const onCreate = async (values: CreateUserPayload) => {
    try {
      const res = await createUser.mutateAsync(values);
      message.success(res.message);
      createForm.resetFields();
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    editForm.setFieldsValue({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      status: user.status,
    });
  };

  const onUpdate = async (values: UpdateUserPayload) => {
    if (!editingUser) return;

    try {
      const res = await updateUser.mutateAsync({
        id: editingUser.id,
        payload: values,
      });
      message.success(res.message);
      setEditingUser(null);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div>
        <Typography.Title level={2} style={{ marginBottom: 4, color: '#F5D76E' }}>
          Users
        </Typography.Title>
        <Typography.Text type="secondary">
          Register accounts and keep contact details current.
        </Typography.Text>
      </div>

      <Card className="glass-card" title="New user">
        <Form
          form={createForm}
          layout="vertical"
          onFinish={onCreate}
          initialValues={{ status: 'ACTIVE' }}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="fullName"
                label="Full name"
                rules={[{ required: true, message: 'Name is required' }]}
              >
                <Input placeholder="Full name" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Email is required' },
                  { type: 'email', message: 'Enter a valid email' },
                ]}
              >
                <Input placeholder="name@example.com" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="phone"
                label="Phone"
                rules={[
                  { required: true, message: 'Phone is required' },
                  {
                    pattern: /^03\d{9}$/,
                    message: 'Use format 03XXXXXXXXX',
                  },
                ]}
              >
                <Input placeholder="03001234567" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="status" label="Status">
                <Select
                  options={[
                    { value: 'ACTIVE', label: 'ACTIVE' },
                    { value: 'INACTIVE', label: 'INACTIVE' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Button
            type="primary"
            htmlType="submit"
            icon={<PlusOutlined />}
            loading={createUser.isPending}
          >
            Create user
          </Button>
        </Form>
      </Card>

      {isError ? <Alert type="error" showIcon message={getErrorMessage(error)} /> : null}

      <Card className="glass-card" title="Directory">
        <Table
          rowKey="id"
          loading={isLoading}
          dataSource={users}
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: 'No users yet — add one above.' }}
          columns={[
            { title: 'ID', dataIndex: 'id', width: 70 },
            { title: 'Name', dataIndex: 'fullName' },
            { title: 'Email', dataIndex: 'email' },
            { title: 'Phone', dataIndex: 'phone' },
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
              key: 'actions',
              width: 100,
              render: (_: unknown, record: User) => (
                <Button
                  type="link"
                  icon={<EditOutlined />}
                  onClick={() => openEdit(record)}
                >
                  Edit
                </Button>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title={`Edit user #${editingUser?.id ?? ''}`}
        open={Boolean(editingUser)}
        onCancel={() => setEditingUser(null)}
        footer={null}
        destroyOnClose
      >
        <Form form={editForm} layout="vertical" onFinish={onUpdate}>
          <Form.Item
            name="fullName"
            label="Full name"
            rules={[{ required: true, message: 'Name is required' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Enter a valid email' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Phone"
            rules={[
              { required: true, message: 'Phone is required' },
              { pattern: /^03\d{9}$/, message: 'Use format 03XXXXXXXXX' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select
              options={[
                { value: 'ACTIVE', label: 'ACTIVE' },
                { value: 'INACTIVE', label: 'INACTIVE' },
              ]}
            />
          </Form.Item>
          <Space>
            <Button onClick={() => setEditingUser(null)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={updateUser.isPending}>
              Save changes
            </Button>
          </Space>
        </Form>
      </Modal>
    </Space>
  );
}

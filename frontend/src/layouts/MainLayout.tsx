import { Layout, Menu, Typography } from 'antd';
import {
  CreditCardOutlined,
  DashboardOutlined,
  FundOutlined,
  TeamOutlined,
  TransactionOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const { Header, Sider, Content } = Layout;

const navItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/users', icon: <TeamOutlined />, label: 'Users' },
  { key: '/wallets', icon: <WalletOutlined />, label: 'Wallets' },
  { key: '/transactions', icon: <TransactionOutlined />, label: 'Transactions' },
  { key: '/reports', icon: <FundOutlined />, label: 'Reports' },
];

export function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey =
    navItems.find(
      (item) =>
        item.key !== '/' && location.pathname.startsWith(item.key),
    )?.key ?? (location.pathname === '/' ? '/' : location.pathname);

  return (
    <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
      <Sider width={240} className="app-sider" breakpoint="lg" collapsedWidth={72}>
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '0 20px',
          }}
        >
          <span className="brand-mark" />
          <Typography.Text strong style={{ color: '#F5D76E', fontSize: 16 }}>
            Wallet Portal
          </Typography.Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={navItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout style={{ background: 'transparent' }}>
        <Header
          className="app-header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            height: 64,
            lineHeight: '64px',
          }}
        >
          <Typography.Title level={4} style={{ margin: 0, color: '#E8EEF8' }}>
            Wallet Operations
          </Typography.Title>
          <Typography.Text type="secondary">
            <CreditCardOutlined style={{ marginRight: 8, color: '#C9A227' }} />
            Live console
          </Typography.Text>
        </Header>

        <Content style={{ padding: 24, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

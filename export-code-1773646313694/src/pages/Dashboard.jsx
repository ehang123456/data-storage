import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Space, Typography, Button } from 'antd';
import { 
  DatabaseOutlined, 
  UserOutlined, 
  HistoryOutlined, 
  AlertOutlined,
  FileOutlined,
  CloudUploadOutlined,
  EyeOutlined
} from '@ant-design/icons';
import supabase from '../lib/supabase';
import AccessControl from '../components/AccessControl';

const { Title } = Typography;

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({
    dataCount: 0,
    userCount: 0,
    backupCount: 0,
    logCount: 0,
    fileCount: 0
  });
  
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch statistics
        const { count: dataCount } = await supabase
          .from('data_68459')
          .select('*', { count: 'exact', head: true });
        
        const { count: userCount } = await supabase
          .from('users_68459')
          .select('*', { count: 'exact', head: true });
        
        const { count: backupCount } = await supabase
          .from('backups_68459')
          .select('*', { count: 'exact', head: true });
        
        const { count: logCount } = await supabase
          .from('logs_68459')
          .select('*', { count: 'exact', head: true });
        
        const { count: fileCount } = await supabase
          .from('files_68459')
          .select('*', { count: 'exact', head: true });
        
        setStats({
          dataCount: dataCount || 0,
          userCount: userCount || 0,
          backupCount: backupCount || 0,
          logCount: logCount || 0,
          fileCount: fileCount || 0
        });
        
        // Fetch recent logs
        const { data: logs, error } = await supabase
          .from('logs_68459')
          .select('*, users_68459(name)')
          .order('created_at', { ascending: false })
          .limit(5);
        
        if (error) throw error;
        setRecentLogs(logs || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const logColumns = [
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
    },
    {
      title: '用户',
      dataIndex: ['users_68459', 'name'],
      key: 'user',
    },
    {
      title: '时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      render: (level) => {
        let color = 'default';
        if (level === 'error') color = 'error';
        if (level === 'warning') color = 'warning';
        if (level === 'info') color = 'processing';
        return <Tag color={color}>{level.toUpperCase()}</Tag>;
      }
    }
  ];

  return (
    <div>
      <Title level={2}>系统概览</Title>
      
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={4}>
          <Card>
            <Statistic
              title="数据条目"
              value={stats.dataCount}
              prefix={<DatabaseOutlined />}
              loading={loading}
            />
          </Card>
        </Col>
        <AccessControl user={user} allowedRoles={['admin', 'super_admin', 'data_manager']}>
          <Col span={4}>
            <Card>
              <Statistic
                title="用户数"
                value={stats.userCount}
                prefix={<UserOutlined />}
                loading={loading}
              />
            </Card>
          </Col>
        </AccessControl>
        <AccessControl user={user} allowedRoles={['admin', 'super_admin', 'data_manager']}>
          <Col span={4}>
            <Card>
              <Statistic
                title="备份数"
                value={stats.backupCount}
                prefix={<HistoryOutlined />}
                loading={loading}
              />
            </Card>
          </Col>
        </AccessControl>
        <Col span={4}>
          <Card>
            <Statistic
              title="日志数"
              value={stats.logCount}
              prefix={<AlertOutlined />}
              loading={loading}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="文件数"
              value={stats.fileCount}
              prefix={<FileOutlined />}
              loading={loading}
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={16}>
        <Col span={24}>
          <Card 
            title="最近操作日志" 
            extra={
              <AccessControl user={user}>
                <a href="#/logs">查看更多</a>
              </AccessControl>
            }
          >
            <Table 
              columns={logColumns} 
              dataSource={recentLogs} 
              pagination={false}
              loading={loading}
              rowKey="id"
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="快速操作">
            <Space wrap>
              <AccessControl user={user} requiredPermissions={['create']} resource="data">
                <Button type="primary" href="#/data">管理数据</Button>
              </AccessControl>
              <AccessControl user={user} allowedRoles={['admin', 'super_admin']}>
                <Button href="#/users">管理用户</Button>
              </AccessControl>
              <AccessControl user={user} allowedRoles={['admin', 'super_admin', 'data_manager']}>
                <Button href="#/backups">备份管理</Button>
              </AccessControl>
              <Button href="#/files">文件管理</Button>
              <Button href="#/upload">上传文件</Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
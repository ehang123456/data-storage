import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Card, 
  Typography, 
  Tag, 
  Space,
  Select,
  DatePicker,
  Button,
  Row,
  Col,
  Input
} from 'antd';
import { AlertOutlined, SearchOutlined } from '@ant-design/icons';
import supabase from '../lib/supabase';

const { Title } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

const LogManager = ({ user }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    level: '',
    dateRange: null,
    search: ''
  });

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('logs_68459')
        .select('*, users_68459(name)')
        .order('created_at', { ascending: false })
        .limit(100);

      // Apply filters
      if (filter.level) {
        query = query.eq('level', filter.level);
      }
      
      if (filter.dateRange && filter.dateRange.length === 2) {
        const [start, end] = filter.dateRange;
        query = query
          .gte('created_at', start.startOf('day').toISOString())
          .lte('created_at', end.endOf('day').toISOString());
      }
      
      if (filter.search) {
        // In a real app, you might want to search across multiple fields
        query = query.ilike('action', `%${filter.search}%`);
      }

      const { data: result, error } = await query;

      if (error) throw error;
      setLogs(result || []);
    } catch (error) {
      console.error('获取日志失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilter(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilter({
      level: '',
      dateRange: null,
      search: ''
    });
  };

  const columns = [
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
      title: '表名',
      dataIndex: 'table_name',
      key: 'table_name',
    },
    {
      title: 'IP地址',
      dataIndex: 'ip_address',
      key: 'ip_address',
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
    },
  ];

  return (
    <div>
      <Card>
        <Title level={3} style={{ margin: '0 0 24px 0' }}>日志监控</Title>
        
        <Card style={{ marginBottom: 24 }}>
          <Row gutter={16}>
            <Col span={6}>
              <Select
                style={{ width: '100%' }}
                placeholder="选择日志级别"
                value={filter.level}
                onChange={(value) => handleFilterChange('level', value)}
                allowClear
              >
                <Option value="info">信息</Option>
                <Option value="warning">警告</Option>
                <Option value="error">错误</Option>
              </Select>
            </Col>
            <Col span={8}>
              <RangePicker 
                style={{ width: '10  0%' }}
                placeholder={['开始时间', '结束时间']}
                value={filter.dateRange}
                onChange={(dates) => handleFilterChange('dateRange', dates)}
              />
            </Col>
            <Col span={6}>
              <Input
                placeholder="搜索操作..."
                prefix={<SearchOutlined />}
                value={filter.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </Col>
            <Col span={4}>
              <Button onClick={clearFilters}>清除筛选</Button>
            </Col>
          </Row>
        </Card>
        
        <Table 
          columns={columns} 
          dataSource={logs} 
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 20 }}
        />
      </Card>
    </div>
  );
};

export default LogManager;
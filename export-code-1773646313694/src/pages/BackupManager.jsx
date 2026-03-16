import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  Space, 
  Typography, 
  message,
  Popconfirm,
  Card,
  Tag
} from 'antd';
import { PlusOutlined, DeleteOutlined, HistoryOutlined, DownloadOutlined } from '@ant-design/icons';
import supabase from '../lib/supabase';

const { Title } = Typography;
const { TextArea } = Input;

const BackupManager = ({ user }) => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchBackups();
  }, []);

  const fetchBackups = async () => {
    try {
      setLoading(true);
      const { data: result, error } = await supabase
        .from('backups_68459')
        .select('*, users_68459(name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBackups(result || []);
    } catch (error) {
      message.error('获取备份失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values) => {
    try {
      // In a real application, this would trigger a backup process
      // For demo purposes, we'll just create a backup record
      const backupData = {
        ...values,
        file_path: `/backups/backup_${new Date().getTime()}.sql`,
        size: Math.floor(Math.random() * 1000000) + 100000, // Random size for demo
        created_by: user.id,
        status: 'active'
      };

      const { data: result, error } = await supabase
        .from('backups_68459')
        .insert([backupData])
        .select();

      if (error) throw error;
      
      setBackups([result[0], ...backups]);
      message.success('备份创建成功');
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('创建失败: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const { error } = await supabase
        .from('backups_68459')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setBackups(backups.filter(item => item.id !== id));
      message.success('备份删除成功');
    } catch (error) {
      message.error('删除失败: ' + error.message);
    }
  };

  const handleRestore = async (id) => {
    try {
      // In a real application, this would trigger a restore process
      message.success('恢复任务已启动');
    } catch (error) {
      message.error('恢复失败: ' + error.message);
    }
  };

  const handleSubmit = (values) => {
    handleCreate(values);
  };

  const columns = [
    {
      title: '备份名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '文件路径',
      dataIndex: 'file_path',
      key: 'file_path',
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
      render: (size) => `${(size / 1024 / 1024).toFixed(2)} MB`,
    },
    {
      title: '创建者',
      dataIndex: ['users_68459', 'name'],
      key: 'creator',
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const color = status === 'active' ? 'green' : 'red';
        return <Tag color={color}>{status === 'active' ? '可用' : '已删除'}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<DownloadOutlined />}
            onClick={() => message.info('下载功能在完整版本中可用')}
          >
            下载
          </Button>
          <Button 
            type="link" 
            icon={<HistoryOutlined />}
            onClick={() => handleRestore(record.id)}
          >
            恢复
          </Button>
          <Popconfirm
            title="确定删除此备份吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0 }}>备份管理</Title>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              setModalVisible(true);
            }}
          >
            创建备份
          </Button>
        </div>
        
        <Table 
          columns={columns} 
          dataSource={backups} 
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
      
      <Modal
        title="创建备份"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="备份名称"
            rules={[{ required: true, message: '请输入备份名称' }]}
          >
            <Input prefix={<HistoryOutlined />} />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BackupManager;
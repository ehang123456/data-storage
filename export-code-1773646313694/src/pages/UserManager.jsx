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
  Select,
  Card,
  Tag
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import supabase from '../lib/supabase';

const { Title } = Typography;
const { Option } = Select;

const UserManager = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data: result, error } = await supabase
        .from('users_68459')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(result || []);
    } catch (error) {
      message.error('获取用户失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values) => {
    try {
      // Check if email already exists
      const { data: existingUser } = await supabase
        .from('users_68459')
        .select('id')
        .eq('email', values.email)
        .single();

      if (existingUser) {
        message.error('该邮箱已存在');
        return;
      }

      const { data: result, error } = await supabase
        .from('users_68459')
        .insert([values])
        .select();

      if (error) throw error;
      
      setUsers([result[0], ...users]);
      message.success('用户创建成功');
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('创建失败: ' + error.message);
    }
  };

  const handleUpdate = async (values) => {
    try {
      const { data: result, error } = await supabase
        .from('users_68459')
        .update(values)
        .eq('id', editingRecord.id)
        .select();

      if (error) throw error;
      
      setUsers(users.map(item => item.id === result[0].id ? result[0] : item));
      message.success('用户更新成功');
      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
    } catch (error) {
      message.error('更新失败: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      // Prevent deleting self
      if (user.id === id) {
        message.error('不能删除自己');
        return;
      }

      const { error } = await supabase
        .from('users_68459')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setUsers(users.filter(item => item.id !== id));
      message.success('用户删除成功');
    } catch (error) {
      message.error('删除失败: ' + error.message);
    }
  };

  const handleSubmit = (values) => {
    if (editingRecord) {
      handleUpdate(values);
    } else {
      handleCreate(values);
    }
  };

  const getRoleDisplayName = (role) => {
    const roleMap = {
      'super_admin': '超级管理员',
      'admin': '管理员',
      'data_manager': '数据管理员',
      'user': '普通用户',
      'auditor': '审计员'
    };
    return roleMap[role] || role;
  };

  const getRoleColor = (role) => {
    const colorMap = {
      'super_admin': 'red',
      'admin': 'orange',
      'data_manager': 'blue',
      'user': 'green',
      'auditor': 'purple'
    };
    return colorMap[role] || 'default';
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={getRoleColor(role)}>{getRoleDisplayName(role)}</Tag>
      )
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<EditOutlined />}
            onClick={() => {
              setEditingRecord(record);
              form.setFieldsValue(record);
              setModalVisible(true);
            }}
          >
            编辑
          </Button>
          {user.id !== record.id && (
            <Popconfirm
              title="确定删除此用户吗？"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0 }}>用户管理</Title>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingRecord(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            新增用户
          </Button>
        </div>
        
        <Table 
          columns={columns} 
          dataSource={users} 
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
      
      <Modal
        title={editingRecord ? "编辑用户" : "新增用户"}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input prefix={<UserOutlined />} />
          </Form.Item>
          
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select>
              <Option value="super_admin">超级管理员</Option>
              <Option value="admin">管理员</Option>
              <Option value="data_manager">数据管理员</Option>
              <Option value="user">普通用户</Option>
              <Option value="auditor">审计员</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManager;
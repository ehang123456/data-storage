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
  Card
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import supabase from '../lib/supabase';

const { Title } = Typography;
const { TextArea } = Input;

const DataManager = ({ user }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: result, error } = await supabase
        .from('data_68459')
        .select('*, users_68459(name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setData(result || []);
    } catch (error) {
      message.error('获取数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (values) => {
    try {
      const { data: result, error } = await supabase
        .from('data_68459')
        .insert([
          {
            ...values,
            content: values.content ? JSON.parse(values.content) : null,
            created_by: user.id
          }
        ])
        .select();

      if (error) throw error;
      
      setData([result[0], ...data]);
      message.success('数据创建成功');
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('创建失败: ' + error.message);
    }
  };

  const handleUpdate = async (values) => {
    try {
      const { data: result, error } = await supabase
        .from('data_68459')
        .update({
          ...values,
          content: values.content ? JSON.parse(values.content) : null,
          updated_at: new Date()
        })
        .eq('id', editingRecord.id)
        .select();

      if (error) throw error;
      
      setData(data.map(item => item.id === result[0].id ? result[0] : item));
      message.success('数据更新成功');
      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
    } catch (error) {
      message.error('更新失败: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const { error } = await supabase
        .from('data_68459')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setData(data.filter(item => item.id !== id));
      message.success('数据删除成功');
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

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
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
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<EditOutlined />}
            onClick={() => {
              setEditingRecord(record);
              form.setFieldsValue({
                ...record,
                content: record.content ? JSON.stringify(record.content, null, 2) : ''
              });
              setModalVisible(true);
            }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此数据吗？"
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
          <Title level={3} style={{ margin: 0 }}>数据管理</Title>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingRecord(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            新增数据
          </Button>
        </div>
        
        <Table 
          columns={columns} 
          dataSource={data} 
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
      
      <Modal
        title={editingRecord ? "编辑数据" : "新增数据"}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="名称"
            rules={[{ required: true, message: '请输入名称' }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="描述"
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="content"
            label="内容 (JSON格式)"
          >
            <TextArea rows={6} placeholder='{"key": "value"}' />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DataManager;
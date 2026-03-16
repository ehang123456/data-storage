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
  Upload,
  Tag,
  Divider
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined, 
  FileOutlined, 
  CloudUploadOutlined,
  DownloadOutlined,
  EyeOutlined
} from '@ant-design/icons';
import supabase from '../lib/supabase';

const { Title } = Typography;
const { TextArea } = Input;

const FileManager = ({ user }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const { data: result, error } = await supabase
        .from('files_68459')
        .select('*, users_68459(name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFiles(result || []);
    } catch (error) {
      message.error('获取文件失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async ({ file, onSuccess, onError }) => {
    try {
      setUploading(true);
      
      // In a real application, you would upload the file to storage
      // For this demo, we'll just create a file record
      
      const fileData = {
        name: file.name,
        original_name: file.name,
        size: file.size,
        type: file.type,
        path: `/files/${Date.now()}_${file.name}`,
        created_by: user.id,
        status: 'active'
      };

      const { data: result, error } = await supabase
        .from('files_68459')
        .insert([fileData])
        .select();

      if (error) throw error;
      
      setFiles([result[0], ...files]);
      message.success('文件上传成功');
      onSuccess();
    } catch (error) {
      message.error('上传失败: ' + error.message);
      onError(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const { error } = await supabase
        .from('files_68459')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setFiles(files.filter(item => item.id !== id));
      message.success('文件删除成功');
    } catch (error) {
      message.error('删除失败: ' + error.message);
    }
  };

  const handlePreview = (file) => {
    setPreviewFile(file);
    setPreviewVisible(true);
  };

  const columns = [
    {
      title: '文件名',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <FileOutlined />
          {text}
        </Space>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
      render: (size) => size ? `${(size / 1024).toFixed(2)} KB` : 'N/A',
    },
    {
      title: '上传者',
      dataIndex: ['users_68459', 'name'],
      key: 'creator',
    },
    {
      title: '上传时间',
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
            icon={<EyeOutlined />}
            onClick={() => handlePreview(record)}
          >
            预览
          </Button>
          <Button 
            type="link" 
            icon={<DownloadOutlined />}
            onClick={() => message.info('下载功能在完整版本中可用')}
          >
            下载
          </Button>
          <Popconfirm
            title="确定删除此文件吗？"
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
          <Title level={3} style={{ margin: 0 }}>文件管理</Title>
          <Button 
            type="primary" 
            icon={<CloudUploadOutlined />}
            onClick={() => setUploadModalVisible(true)}
          >
            上传文件
          </Button>
        </div>
        
        <Table 
          columns={columns} 
          dataSource={files} 
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
      
      <Modal
        title="上传文件"
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        footer={null}
      >
        <Upload.Dragger
          name="file"
          customRequest={handleUpload}
          showUploadList={false}
          disabled={uploading}
        >
          <p className="ant-upload-drag-icon">
            <CloudUploadOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p className="ant-upload-hint">支持单个或批量上传</p>
        </Upload.Dragger>
      </Modal>
      
      <Modal
        title="文件预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={800}
      >
        {previewFile && (
          <div>
            <p><strong>文件名:</strong> {previewFile.name}</p>
            <p><strong>类型:</strong> {previewFile.type || 'N/A'}</p>
            <p><strong>大小:</strong> {previewFile.size ? `${(previewFile.size / 1024).toFixed(2)} KB` : 'N/A'}</p>
            <p><strong>上传时间:</strong> {new Date(previewFile.created_at).toLocaleString()}</p>
            <Divider />
            <div style={{ textAlign: 'center', padding: 20 }}>
              {previewFile.type?.startsWith('image/') ? (
                <img 
                  src={`https://www.weavefox.cn/api/bolt/unsplash_image?keyword=file&width=600&height=400&random=file_600_400`} 
                  alt={previewFile.name} 
                  style={{ maxWidth: '100%', maxHeight: 400 }}
                />
              ) : (
                <div>
                  <FileOutlined style={{ fontSize: 48, color: '#1890ff' }} />
                  <p style={{ marginTop: 10 }}>此文件类型不支持预览</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default FileManager;
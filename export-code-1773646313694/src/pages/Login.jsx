import React, { useState } from 'react';
import { 
  Form, 
  Input, 
  Button, 
  Card, 
  Alert, 
  Checkbox,
  Row,
  Col,
  Typography
} from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import './Login.less';
import supabase from '../lib/supabase';

const { Title, Text } = Typography;

const Login = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState('');

  const handleLogin = async (values) => {
    try {
      setLoading(true);
      setError('');
      
      // For demo purposes, we'll simulate authentication
      // In a real app, this would be a real authentication call
      const { data, error } = await supabase
        .from('users_68459')
        .select('*')
        .eq('email', values.email)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (!data) {
        // Create a new user for demo purposes
        const { data: newUser, error: insertError } = await supabase
          .from('users_68459')
          .insert([
            {
              email: values.email,
              name: values.email.split('@')[0],
              role: 'user' // Default role
            }
          ])
          .select()
          .single();

        if (insertError) throw insertError;
        
        // Check if MFA is required
        if (values.remember) {
          setMfaRequired(true);
          setMfaToken(generateMfaToken());
        } else {
          onLogin(newUser);
        }
      } else {
        // Check if MFA is required
        if (values.remember) {
          setMfaRequired(true);
          setMfaToken(generateMfaToken());
        } else {
          onLogin(data);
        }
      }
    } catch (err) {
      setError('登录失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async () => {
    try {
      setLoading(true);
      // In a real app, you would verify the MFA token
      // For demo, we'll just proceed
      const { data, error } = await supabase
        .from('users_68459')
        .select('*')
        .eq('email', 'admin@example.com') // For demo, we'll use the admin user
        .single();

      if (error) throw error;
      onLogin(data);
    } catch (err) {
      setError('MFA验证失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateMfaToken = () => {
    // Generate a random 6-digit token for demo
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  return (
    <div className="login-container">
      <Card className="login-card">
        <div className="login-header">
          <Title level={2}>数据资产管理平台</Title>
          <Text type="secondary">企业级数据存储与管理系统</Text>
        </div>

        {error && (
          <Alert 
            message={error} 
            type="error" 
            showIcon 
            style={{ marginBottom: 24 }} 
          />
        )}

        {mfaRequired ? (
          <div>
            <Title level={4}>两步验证</Title>
            <p>请输入发送到您设备的6位验证码</p>
            <p>演示令牌: <strong>{mfaToken}</strong></p>
            <Form onFinish={handleMfaSubmit}>
              <Form.Item
                name="mfaCode"
                rules={[{ required: true, message: '请输入验证码' }]}
              >
                <Input.OTP length={6} />
              </Form.Item>
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={loading}
                  block
                >
                  验证
                </Button>
              </Form.Item>
            </Form>
            <Button 
              type="link" 
              onClick={() => setMfaRequired(false)}
              block
            >
              返回登录
            </Button>
          </div>
        ) : (
          <Form
            name="login_form"
            initialValues={{ remember: true }}
            onFinish={handleLogin}
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱地址' },
                { type: 'email', message: '请输入有效的邮箱地址' }
              ]}
            >
              <Input 
                prefix={<UserOutlined />} 
                placeholder="邮箱地址" 
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input
                prefix={<LockOutlined />}
                type="password"
                placeholder="密码"
                size="large"
              />
            </Form.Item>

            <Form.Item>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>启用两步验证</Checkbox>
              </Form.Item>
            </Form.Item>

            <Form.Item>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                block
                size="large"
              >
                登录
              </Button>
            </Form.Item>

            <div className="login-footer">
              <Row justify="space-between">
                <Col>
                  <Button type="link">忘记密码</Button>
                </Col>
                <Col>
                  <Button type="link">注册账号</Button>
                </Col>
              </Row>
            </div>
          </Form>
        )}
      </Card>
      
      <div className="login-info">
        <Card size="small">
          <p><strong>演示账号:</strong></p>
          <p>管理员: admin@example.com</p>
          <p>普通用户: user@example.com</p>
          <p>审计员: auditor@example.com</p>
          <p>密码: 任意字符</p>
        </Card>
      </div>
    </div>
  );
};

export default Login;
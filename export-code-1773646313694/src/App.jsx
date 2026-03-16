import React, { useState, useEffect } from 'react';
import { Layout, Menu, theme, Spin, Alert, Button } from 'antd';
import {
  UserOutlined,
  DatabaseOutlined,
  SettingOutlined,
  FileOutlined,
  HistoryOutlined,
  AlertOutlined,
  CloudUploadOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import DataManager from './pages/DataManager';
import UserManager from './pages/UserManager';
import BackupManager from './pages/BackupManager';
import LogManager from './pages/LogManager';
import FileManager from './pages/FileManager';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import supabase from './lib/supabase';
import './App.less';

const { Header, Sider, Content } = Layout;

// App component
const App = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Check if user is authenticated
  useEffect(() => {
    const checkUser = async () => {
      try {
        setLoading(true);
        // For demo purposes, we'll create a default admin user if none exists
        const { data, error } = await supabase
          .from('users_68459')
          .select('*')
          .eq('email', 'admin@example.com')
          .single();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        if (!data) {
          // Create default admin user
          const { data: newUser, error: insertError } = await supabase
            .from('users_68459')
            .insert([
              {
                email: 'admin@example.com',
                name: '系统管理员',
                role: 'admin'
              }
            ])
            .select()
            .single();

          if (insertError) throw insertError;
          setUser(newUser);
        } else {
          setUser(data);
        }
      } catch (err) {
        console.error('Authentication error:', err);
        setError('系统初始化失败: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = async () => {
    try {
      setUser(null);
      // In a real app, you would clear the session here
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Menu items based on user role
  const getMenuItems = () => {
    const items = [
      {
        key: '1',
        icon: <DatabaseOutlined />,
        label: <Link to="/">系统概览</Link>
      }
    ];

    // Add menu items based on user role
    if (user) {
      // All authenticated users can access data management
      items.push({
        key: '2',
        icon: <DatabaseOutlined />,
        label: <Link to="/data">数据管理</Link>
      });

      // Admin and data manager can access user management
      if (['admin', 'super_admin'].includes(user.role)) {
        items.push({
          key: '3',
          icon: <UserOutlined />,
          label: <Link to="/users">用户管理</Link>
        });
      }

      // Admin and data manager can access backup management
      if (['admin', 'super_admin', 'data_manager'].includes(user.role)) {
        items.push({
          key: '4',
          icon: <HistoryOutlined />,
          label: <Link to="/backups">备份管理</Link>
        });
      }

      // All authenticated users can access logs
      items.push({
        key: '5',
        icon: <AlertOutlined />,
        label: <Link to="/logs">日志监控</Link>
      });

      // All authenticated users can access file management
      items.push({
        key: '6',
        icon: <FileOutlined />,
        label: <Link to="/files">文件管理</Link>
      });

      // All authenticated users can access file upload
      items.push({
        key: '7',
        icon: <CloudUploadOutlined />,
        label: <Link to="/upload">文件上传</Link>
      });
    }

    return items;
  };

  if (loading) {
    return (
      <div className="app-loading">
        <Spin size="large" />
        <p>系统初始化中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-error">
        <Alert
          message="系统错误"
          description={error}
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <Router>
      <Layout style={{ minHeight: '100vh' }}>
        {user ? (
          <>
            <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
              <div className="logo">
                {collapsed ? 'DSA' : '数据存储系统'}
              </div>
              <Menu
                theme="dark"
                defaultSelectedKeys={['1']}
                mode="inline"
                items={getMenuItems()}
              />
            </Sider>
            <Layout>
              <Header style={{ padding: 0, background: colorBgContainer }}>
                <div className="header-content">
                  <Button
                    type="text"
                    icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    onClick={() => setCollapsed(!collapsed)}
                    style={{
                      fontSize: '16px',
                      width: 64,
                      height: 64,
                    }}
                  />
                  <h2>数据存储后台管理系统</h2>
                  {user && (
                    <div className="user-info">
                      <UserOutlined /> {user.name} ({user.role})
                      <Button 
                        type="link" 
                        icon={<LogoutOutlined />} 
                        onClick={handleLogout}
                        style={{ color: 'inherit' }}
                      >
                        登出
                      </Button>
                    </div>
                  )}
                </div>
              </Header>
              <Content style={{ margin: '24px 16px', padding: 24, background: colorBgContainer, borderRadius: borderRadiusLG }}>
                <Routes>
                  <Route 
                    path="/" 
                    element={
                      <ProtectedRoute user={user}>
                        <Dashboard user={user} />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/data" 
                    element={
                      <ProtectedRoute user={user}>
                        <DataManager user={user} />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/users" 
                    element={
                      <ProtectedRoute user={user} allowedRoles={['admin', 'super_admin']}>
                        <UserManager user={user} />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/backups" 
                    element={
                      <ProtectedRoute user={user} allowedRoles={['admin', 'super_admin', 'data_manager']}>
                        <BackupManager user={user} />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/logs" 
                    element={
                      <ProtectedRoute user={user}>
                        <LogManager user={user} />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/files" 
                    element={
                      <ProtectedRoute user={user}>
                        <FileManager user={user} />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/upload" 
                    element={
                      <ProtectedRoute user={user}>
                        <FileManager user={user} />
                      </ProtectedRoute>
                    } 
                  />
                  <Route path="/login" element={<Navigate to="/" replace />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Content>
            </Layout>
          </>
        ) : (
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </Layout>
    </Router>
  );
};

export default App;
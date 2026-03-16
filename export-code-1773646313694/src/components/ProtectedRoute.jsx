import React from 'react';
import { Navigate } from 'react-router-dom';
import { Result, Button } from 'antd';
import { LockOutlined } from '@ant-design/icons';

const ProtectedRoute = ({ 
  children, 
  user, 
  allowedRoles = [], 
  requireAuth = true 
}) => {
  // If authentication is not required, allow access
  if (!requireAuth) {
    return children;
  }

  // If user is not authenticated, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If no specific roles are required, allow access
  if (allowedRoles.length === 0) {
    return children;
  }

  // Check if user has required role
  if (allowedRoles.includes(user.role)) {
    return children;
  }

  // User doesn't have required role, show access denied
  return (
    <Result
      icon={<LockOutlined />}
      title="访问被拒绝"
      subTitle="您没有权限访问此页面"
      extra={
        <Button type="primary" onClick={() => window.history.back()}>
          返回上一页
        </Button>
      }
    />
  );
};

export default ProtectedRoute;
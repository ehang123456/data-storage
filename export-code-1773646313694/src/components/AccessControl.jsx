import React from 'react';
import { Result, Button } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

// Access control component for RBAC
const AccessControl = ({ 
  children, 
  user, 
  allowedRoles = [], 
  requiredPermissions = [],
  resource = null,
  fallback = null 
}) => {
  // If no user, render fallback or nothing
  if (!user) {
    return fallback || null;
  }

  // Check role-based access
  const hasRoleAccess = allowedRoles.length === 0 || allowedRoles.includes(user.role);
  
  // Check permission-based access
  const hasPermissionAccess = checkPermissions(user, requiredPermissions, resource);
  
  // If user has access, render children
  if (hasRoleAccess && hasPermissionAccess) {
    return children;
  }

  // If user doesn't have access and no fallback provided, show default message
  if (!fallback) {
    return (
      <Result
        icon={<InfoCircleOutlined />}
        title="访问受限"
        subTitle="您没有权限访问此内容"
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            返回上一页
          </Button>
        }
      />
    );
  }

  // Render fallback if provided
  return fallback;
};

// Check if user has required permissions
const checkPermissions = (user, permissions, resource) => {
  // If no permissions required, allow access
  if (permissions.length === 0) {
    return true;
  }

  // Super admin has all permissions
  if (user.role === 'super_admin') {
    return true;
  }

  // Define role-based permissions
  const rolePermissions = {
    admin: {
      data: ['read', 'create', 'update', 'delete'],
      users: ['read', 'create', 'update', 'delete'],
      backups: ['read', 'create', 'update', 'delete'],
      logs: ['read', 'create', 'update', 'delete'],
      files: ['read', 'create', 'update', 'delete']
    },
    data_manager: {
      data: ['read', 'create', 'update', 'delete'],
      backups: ['read', 'create', 'update', 'delete'],
      logs: ['read'],
      files: ['read', 'create', 'update', 'delete']
    },
    user: {
      data: ['read'],
      files: ['read', 'create'],
      own_data: ['read', 'create', 'update', 'delete']
    },
    auditor: {
      data: ['read'],
      users: ['read'],
      backups: ['read'],
      logs: ['read'],
      files: ['read']
    }
  };

  // Check if user role exists in permissions
  if (!rolePermissions[user.role]) {
    return false;
  }

  // If no specific resource, check if user has any of the required permissions
  if (!resource) {
    // This is a simplified check - in a real app you might need more complex logic
    return true;
  }

  // Check if resource exists for role
  if (!rolePermissions[user.role][resource]) {
    return false;
  }

  // Check if user has all required permissions for the resource
  return permissions.every(permission => 
    rolePermissions[user.role][resource].includes(permission)
  );
};

export default AccessControl;
import React from 'react';
import { Result, Button } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

// Role-based access control component
const RoleBasedGuard = ({ 
  children, 
  user, 
  requiredPermission,
  resource 
}) => {
  // If no specific permission is required, allow access
  if (!requiredPermission) {
    return children;
  }

  // Check if user has the required permission
  const hasPermission = checkUserPermission(user, requiredPermission, resource);
  
  if (hasPermission) {
    return children;
  }

  // User doesn't have required permission
  return (
    <Result
      icon={<InfoCircleOutlined />}
      title="权限不足"
      subTitle={`您需要"${getPermissionDescription(requiredPermission)}"权限才能执行此操作`}
      extra={
        <Button type="primary" onClick={() => window.history.back()}>
          返回上一页
        </Button>
      }
    />
  );
};

// Check if user has specific permission
const checkUserPermission = (user, permission, resource) => {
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

  // Check if resource exists for role
  if (!rolePermissions[user.role][resource]) {
    return false;
  }

  // Check if permission exists for resource
  return rolePermissions[user.role][resource].includes(permission);
};

// Get human-readable permission description
const getPermissionDescription = (permission) => {
  const descriptions = {
    read: '查看',
    create: '创建',
    update: '编辑',
    delete: '删除'
  };
  
  return descriptions[permission] || permission;
};

export default RoleBasedGuard;
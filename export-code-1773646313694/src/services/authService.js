import supabase from '../lib/supabase';

// Authentication service
export const authService = {
  // Login user
  async login(email, password, mfaToken = null) {
    try {
      // In a real app, this would be a real authentication call
      const { data, error } = await supabase
        .from('users_68459')
        .select('*')
        .eq('email', email)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (!data) {
        throw new Error('用户不存在');
      }

      // Verify MFA token if required
      if (mfaToken) {
        // In a real app, you would verify the MFA token
        // For demo, we'll just proceed
      }

      return { user: data, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  },

  // Logout user
  async logout() {
    // In a real app, this would clear the session
    return { success: true };
  },

  // Get current user
  async getCurrentUser() {
    try {
      // For demo, we'll return the admin user
      const { data, error } = await supabase
        .from('users_68459')
        .select('*')
        .eq('email', 'admin@example.com')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data;
    } catch (error) {
      return null;
    }
  },

  // Check if user is authenticated
  isAuthenticated() {
    // In a real app, this would check the session
    return true; // For demo, always return true
  },

  // Check if user has specific role
  hasRole(user, role) {
    return user && user.role === role;
  },

  // Check if user has specific permission
  hasPermission(user, permission, resource) {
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
  }
};

export default authService;
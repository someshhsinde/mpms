import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import authService from '@/services/auth.service';
import { PermissionType, UserRole } from '@/types/auth.types';

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const hasPermission = (permission: PermissionType): boolean => {
    return authService.hasPermission(permission);
  };

  const hasAnyPermission = (permissions: PermissionType[]): boolean => {
    return authService.hasAnyPermission(permissions);
  };

  const hasAllPermissions = (permissions: PermissionType[]): boolean => {
    return authService.hasAllPermissions(permissions);
  };

  const hasRole = (role: UserRole): boolean => {
    return authService.hasRole(role);
  };

  const hasAnyRole = (roles: UserRole[]): boolean => {
    return authService.hasAnyRole(roles);
  };

  const canAccess = (resource: string, action: string): boolean => {
    return authService.canAccess(resource, action);
  };

  return {
    ...context,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAnyRole,
    canAccess,
  };
};

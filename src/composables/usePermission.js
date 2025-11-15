import { useAuthStore } from '../stores/auth'
import { useToast } from './useToast'

export function usePermission() {
  const authStore = useAuthStore()
  const { show: showToast } = useToast()

  // Check if user has permission
  const can = (permissionName) => {
    return authStore.can(permissionName)
  }

  // Check multiple permissions (OR)
  const canAny = (permissionNames) => {
    return authStore.canAny(permissionNames)
  }

  // Check multiple permissions (AND)
  const canAll = (permissionNames) => {
    return authStore.canAll(permissionNames)
  }

  // Check permission and show toast if denied
  const checkPermission = (permissionName, action = 'melakukan aksi ini') => {
    if (!can(permissionName)) {
      showToast(`Anda tidak memiliki akses untuk ${action}`, 'error')
      return false
    }
    return true
  }

  // Is super admin
  const isSuperAdmin = () => {
    return authStore.isSuperAdmin
  }

  return {
    can,
    canAny,
    canAll,
    checkPermission,
    isSuperAdmin
  }
}

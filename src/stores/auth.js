import { defineStore } from 'pinia'
import { supabase } from '../api/supabase'
import bcrypt from 'bcryptjs'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    userData: null,
    loading: false
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    isSuperAdmin: (state) => state.userData?.role_id === 1, // Assuming role_id 1 is superadmin
    userRoleId: (state) => state.userData?.role_id,
    userPermissions: (state) => state.userData?.permissions || []
  },

  actions: {
    async login(username, password) {
      try {
        this.loading = true
        
        // Query user by username with permissions
        const { data: users, error: userError } = await supabase
          .from('users')
          .select(`
            *,
            roles(
              id,
              nama
            )
          `)
          .eq('username', username)
          .eq('status', 'AKTIF')
          .single()

        if (userError || !users) {
          throw new Error('Username tidak ditemukan atau tidak aktif')
        }

        // Get user permissions through role_permissions
        const { data: permissions, error: permError } = await supabase
          .from('role_permissions')
          .select(`
            permissions(
              id,
              nama,
              keterangan
            )
          `)
          .eq('role_id', users.role_id)

        if (!permError && permissions) {
          users.permissions = permissions.map(p => p.permissions)
        } else {
          users.permissions = []
        }

        // Verify password with bcrypt
        const isPasswordValid = await bcrypt.compare(password, users.password)
        
        if (!isPasswordValid) {
          throw new Error('Password salah')
        }

        // Update last login
        await supabase
          .from('users')
          .update({ last_login: new Date().toISOString() })
          .eq('id', users.id)

        this.user = users
        this.userData = users
        
        return { success: true, user: users }
      } catch (error) {
        console.error('Login error:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async logout() {
      this.user = null
      this.userData = null
    },

    async checkAuth() {
      // Check if user session exists in localStorage
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        this.user = JSON.parse(storedUser)
        this.userData = JSON.parse(storedUser)
      }
    },

    // Check if user has specific permission
    can(permissionName) {
      // Super admin has all permissions
      if (this.isSuperAdmin) return true
      
      // Check if user has the permission
      if (!this.userData?.permissions) return false
      
      return this.userData.permissions.some(p => p.nama === permissionName)
    },

    // Check multiple permissions (OR logic)
    canAny(permissionNames) {
      if (this.isSuperAdmin) return true
      return permissionNames.some(name => this.can(name))
    },

    // Check multiple permissions (AND logic)
    canAll(permissionNames) {
      if (this.isSuperAdmin) return true
      return permissionNames.every(name => this.can(name))
    }
  }
})

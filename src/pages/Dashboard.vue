<template>
  <div class="d-flex">
    <!-- Sidebar -->
    <div class="sidebar text-white" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-header p-3">
        <div class="d-flex align-items-center justify-content-between">
          <div v-if="!sidebarCollapsed" class="d-flex align-items-center">
            <div class="sidebar-logo me-2">
              <img src="/logo.png" alt="Logo" class="logo-sidebar-img" />
            </div>
            <div>
              <h6 class="mb-0 fw-bold">Sistem Keuangan</h6>
              <small class="opacity-75" style="font-size: 0.75rem;">Pondok Pesantren</small>
            </div>
          </div>
          <div v-else class="text-center w-100">
            <img src="/logo.png" alt="Logo" class="logo-sidebar-collapsed" />
          </div>
          <button class="btn btn-sm btn-outline-light" @click="toggleSidebar" v-if="!sidebarCollapsed">
            <i class="bi" :class="sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'"></i>
          </button>
        </div>
        <button 
          v-if="sidebarCollapsed" 
          class="btn btn-sm btn-outline-light w-100 mt-2" 
          @click="toggleSidebar"
        >
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>

      <div class="sidebar-menu p-3 flex-grow-1">
        <nav class="nav flex-column">
          <router-link 
            to="/" 
            class="nav-link text-white mb-2"
            active-class="active"
            exact-active-class="active"
          >
            <i class="bi bi-speedometer2 me-2"></i>
            <span v-if="!sidebarCollapsed">Dashboard</span>
          </router-link>
          <router-link 
            v-if="can('view_users')"
            to="/users" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-people me-2"></i>
            <span v-if="!sidebarCollapsed">Manajemen User</span>
          </router-link>
          <router-link 
            v-if="can('view_roles')"
            to="/roles" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-shield-lock me-2"></i>
            <span v-if="!sidebarCollapsed">Manajemen Role</span>
          </router-link>
          <router-link 
            v-if="can('view_permissions')"
            to="/permissions" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-key me-2"></i>
            <span v-if="!sidebarCollapsed">Manajemen Permission</span>
          </router-link>
          <hr class="border-light opacity-25" v-if="!sidebarCollapsed && (can('view_angkatan') || can('view_santri'))">
          <small v-if="!sidebarCollapsed && (can('view_angkatan') || can('view_santri'))" class="text-white-50 px-2">DATA INDUK</small>
          <router-link 
            v-if="can('view_angkatan')"
            to="/angkatan" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-calendar-event me-2"></i>
            <span v-if="!sidebarCollapsed">Angkatan</span>
          </router-link>
          <router-link 
            v-if="can('view_santri')"
            to="/santri" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-person-badge me-2"></i>
            <span v-if="!sidebarCollapsed">Data Santri</span>
          </router-link>
          <hr class="border-light opacity-25" v-if="!sidebarCollapsed && (can('view_pos_keuangan') || can('view_komponen_spp'))">
          <small v-if="!sidebarCollapsed && (can('view_pos_keuangan') || can('view_komponen_spp'))" class="text-white-50 px-2">MASTER KEUANGAN</small>
          <router-link 
            v-if="can('view_pos_keuangan')"
            to="/pos-keuangan" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-wallet2 me-2"></i>
            <span v-if="!sidebarCollapsed">Pos Keuangan</span>
          </router-link>
          <router-link 
            v-if="can('view_komponen_spp')"
            to="/komponen-spp" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-card-checklist me-2"></i>
            <span v-if="!sidebarCollapsed">Komponen SPP</span>
          </router-link>
          <hr class="border-light opacity-25" v-if="!sidebarCollapsed && (can('view_tagihan') || can('view_pembayaran') || can('view_pemasukan') || can('view_pengeluaran') || can('view_laporan_saldo') || can('view_grafik_keuangan') || can('view_laporan_keuangan'))">
          <small v-if="!sidebarCollapsed && (can('view_tagihan') || can('view_pembayaran') || can('view_pemasukan') || can('view_pengeluaran') || can('view_laporan_saldo') || can('view_grafik_keuangan') || can('view_laporan_keuangan'))" class="text-white-50 px-2">TRANSAKSI & LAPORAN</small>
          <router-link 
            v-if="can('view_tagihan')"
            to="/generate-tagihan" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-file-earmark-plus me-2"></i>
            <span v-if="!sidebarCollapsed">Generate Tagihan</span>
          </router-link>
          <router-link 
            v-if="can('view_pembayaran')"
            to="/pembayaran-spp" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-cash-coin me-2"></i>
            <span v-if="!sidebarCollapsed">Pembayaran SPP</span>
          </router-link>
          <router-link 
            v-if="can('view_pemasukan')"
            to="/pemasukan-lain" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-arrow-down-circle me-2"></i>
            <span v-if="!sidebarCollapsed">Pemasukan Lain</span>
          </router-link>
          <router-link 
            v-if="can('view_pengeluaran')"
            to="/pengeluaran" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-arrow-up-circle me-2"></i>
            <span v-if="!sidebarCollapsed">Pengeluaran</span>
          </router-link>
          <router-link 
            v-if="can('view_laporan_saldo')"
            to="/laporan-saldo" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-clipboard-data me-2"></i>
            <span v-if="!sidebarCollapsed">Laporan Saldo Pos</span>
          </router-link>
          <router-link 
            v-if="can('view_grafik_keuangan')"
            to="/grafik-keuangan" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-bar-chart-line me-2"></i>
            <span v-if="!sidebarCollapsed">Grafik Keuangan</span>
          </router-link>
          <router-link 
            v-if="can('view_laporan_keuangan')"
            to="/laporan-keuangan" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-file-earmark-text me-2"></i>
            <span v-if="!sidebarCollapsed">Laporan Keuangan</span>
          </router-link>
          <hr class="border-light opacity-25" v-if="!sidebarCollapsed && (can('view_database') || can('view_users'))">
          <small v-if="!sidebarCollapsed && (can('view_database') || can('view_users'))" class="text-white-50 px-2">SISTEM</small>
          <router-link 
            v-if="can('view_database') || can('view_users')"
            to="/database" 
            class="nav-link text-white mb-2"
            active-class="active"
          >
            <i class="bi bi-database me-2"></i>
            <span v-if="!sidebarCollapsed">Database</span>
          </router-link>
        </nav>
      </div>

      <div class="sidebar-footer p-3">
        <!-- User Card -->
        <div v-if="!sidebarCollapsed" class="user-card p-3 mb-3">
          <div class="d-flex align-items-center mb-2">
            <div class="user-avatar me-3">
              <i class="bi bi-person-circle fs-2"></i>
            </div>
            <div class="user-info flex-grow-1">
              <div class="fw-bold text-truncate">{{ authStore.userData?.nama }}</div>
              <div class="small opacity-75">{{ authStore.userData?.roles?.nama }}</div>
            </div>
          </div>
        </div>

        <!-- Logout Button -->
        <button 
          v-if="!sidebarCollapsed"
          class="btn btn-logout w-100"
          @click="handleLogout"
        >
          <i class="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
        
        <!-- Collapsed Logout Icon -->
        <button 
          v-else
          class="btn btn-logout-icon w-100"
          @click="handleLogout"
          title="Logout"
        >
          <i class="bi bi-box-arrow-right"></i>
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="main-content flex-grow-1">
      <!-- Navbar -->
      <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm">
        <div class="container-fluid">
          <div class="d-flex align-items-center">
            <span class="navbar-brand mb-0 h5 fw-bold">{{ getMenuTitle }}</span>
          </div>
          
          <div class="d-flex align-items-center">
            <div class="user-info-navbar me-3 d-none d-md-block">
              <div class="text-end">
                <div class="fw-semibold small">{{ authStore.userData?.nama }}</div>
                <div class="text-muted" style="font-size: 0.75rem;">{{ authStore.userData?.roles?.nama }}</div>
              </div>
            </div>
            <div class="dropdown">
              <button
                class="btn btn-link text-decoration-none p-0"
                type="button"
                id="userDropdown"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <div class="user-avatar-nav">
                  <i class="bi bi-person-circle"></i>
                </div>
              </button>
              <ul class="dropdown-menu dropdown-menu-end shadow" aria-labelledby="userDropdown">
                <li><h6 class="dropdown-header">{{ authStore.userData?.nama }}</h6></li>
                <li><small class="dropdown-header text-muted">{{ authStore.userData?.roles?.nama }}</small></li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <a class="dropdown-item" href="#" @click.prevent="handleLogout">
                    <i class="bi bi-box-arrow-right me-2"></i>Logout
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <!-- Content Area -->
      <div class="p-4">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToast } from '../composables/useToast'
import { usePermission } from '../composables/usePermission'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { success } = useToast()
const { can } = usePermission()

const sidebarCollapsed = ref(false)

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const getMenuTitle = computed(() => {
  const titles = {
    dashboard: 'Dashboard',
    users: 'Manajemen User',
    roles: 'Manajemen Role',
    permissions: 'Manajemen Permission',
    angkatan: 'Angkatan',
    santri: 'Data Santri',
    'pos-keuangan': 'Pos Keuangan',
    'komponen-spp': 'Komponen SPP',
    'generate-tagihan': 'Generate Tagihan',
    'pembayaran-spp': 'Pembayaran SPP',
    'pemasukan-lain': 'Pemasukan Lain',
    'pengeluaran': 'Pengeluaran',
    'laporan-saldo': 'Laporan Saldo Pos',
    'grafik-keuangan': 'Grafik Keuangan',
    'laporan-keuangan': 'Laporan Keuangan',
    'database': 'Manajemen Database',
    pembayaran: 'Pembayaran',
    laporan: 'Laporan'
  }
  return titles[route.name] || 'Dashboard'
})

const handleLogout = () => {
  success('Logout berhasil!')
  authStore.logout()
  localStorage.removeItem('user')
  setTimeout(() => {
    router.push('/login')
  }, 500)
}
</script>

<style scoped>
.sidebar {
  min-height: 100vh;
  width: 280px;
  transition: width 0.3s;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #0652DD 0%, #0441b8 100%);
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.sidebar.collapsed {
  width: 80px;
}

.sidebar-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.sidebar-menu .nav-link {
  border-radius: 10px;
  padding: 12px 15px;
  transition: all 0.3s;
  font-weight: 500;
}

.sidebar-menu .nav-link:hover {
  background-color: rgba(255, 255, 255, 0.15);
  transform: translateX(5px);
}

.sidebar-menu .nav-link.active {
  background-color: rgba(255, 255, 255, 0.25);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.sidebar-menu .nav-link i {
  font-size: 1.1rem;
}

/* User Card */
.user-card {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.user-avatar {
  opacity: 0.9;
}

.user-info {
  min-width: 0;
}

/* Logout Button */
.btn-logout {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-weight: 500;
  padding: 10px 20px;
  border-radius: 10px;
  transition: all 0.3s;
}

.btn-logout:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.4);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.btn-logout-icon {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 10px;
  border-radius: 10px;
  transition: all 0.3s;
}

.btn-logout-icon:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.4);
  color: white;
  transform: scale(1.05);
}

.main-content {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.card {
  border: none;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Logo Styles */
.sidebar-logo {
  width: 45px;
  height: 45px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 5px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.logo-sidebar-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.logo-sidebar-collapsed {
  width: 40px;
  height: 40px;
  object-fit: contain;
  filter: brightness(0) invert(1);
}

.navbar-logo {
  width: 45px;
  height: 45px;
  background: white;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
  box-shadow: 0 2px 8px rgba(6, 82, 221, 0.15);
  border: 2px solid #f0f0f0;
}

.logo-navbar-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.user-avatar-nav {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #0652DD 0%, #0441b8 100%);
  color: white;
  font-size: 1.5rem;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(6, 82, 221, 0.2);
  cursor: pointer;
}

.user-avatar-nav:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(6, 82, 221, 0.3);
}

.user-info-navbar {
  padding: 0.5rem 1rem;
  background: #f8f9fa;
  border-radius: 10px;
  border: 1px solid #e0e0e0;
}

.dropdown-toggle::after {
  display: none;
}

.dropdown-menu {
  margin-top: 0.5rem !important;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 12px;
  overflow: hidden;
}

.dropdown-item {
  padding: 0.6rem 1.2rem;
  transition: all 0.2s;
}

.dropdown-item:hover {
  background-color: #f8f9fa;
  color: #0652DD;
}
</style>

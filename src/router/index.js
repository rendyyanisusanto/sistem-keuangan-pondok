import { createRouter, createWebHistory } from 'vue-router'
import Login from '../pages/Login.vue'
import Dashboard from '../pages/Dashboard.vue'
import DashboardHome from '../pages/DashboardHome.vue'
import ManajemenUser from '../pages/ManajemenUser.vue'
import ManajemenRole from '../pages/ManajemenRole.vue'
import ManajemenPermission from '../pages/ManajemenPermission.vue'
import Angkatan from '../pages/Angkatan.vue'
import DataSantri from '../pages/DataSantri.vue'
import PosKeuangan from '../pages/PosKeuangan.vue'
import KomponenSPP from '../pages/KomponenSPP.vue'
import GenerateTagihan from '../pages/GenerateTagihan.vue'
import PembayaranSPP from '../pages/PembayaranSPP.vue'
import PemasukanLain from '../pages/PemasukanLain.vue'
import PengeluaranPage from '../pages/PengeluaranPage.vue'
import LaporanSaldo from '../pages/LaporanSaldo.vue'
import GrafikKeuangan from '../pages/GrafikKeuangan.vue'
import LaporanKeuangan from '../pages/LaporanKeuangan.vue'
import DatabaseManagement from '../pages/DatabaseManagement.vue'
import Pembayaran from '../pages/Pembayaran.vue'
import Laporan from '../pages/Laporan.vue'

const routes = [
  { 
    path: '/login', 
    name: 'login', 
    component: Login,
    meta: { requiresAuth: false }
  },
  { 
    path: '/', 
    component: Dashboard,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: DashboardHome
      },
      {
        path: 'users',
        name: 'users',
        component: ManajemenUser
      },
      {
        path: 'roles',
        name: 'roles',
        component: ManajemenRole
      },
      {
        path: 'permissions',
        name: 'permissions',
        component: ManajemenPermission
      },
      {
        path: 'angkatan',
        name: 'angkatan',
        component: Angkatan
      },
      {
        path: 'santri',
        name: 'santri',
        component: DataSantri
      },
      {
        path: 'pos-keuangan',
        name: 'pos-keuangan',
        component: PosKeuangan
      },
      {
        path: 'komponen-spp',
        name: 'komponen-spp',
        component: KomponenSPP
      },
      {
        path: 'generate-tagihan',
        name: 'generate-tagihan',
        component: GenerateTagihan
      },
      {
        path: 'pembayaran-spp',
        name: 'pembayaran-spp',
        component: PembayaranSPP
      },
      {
        path: 'pemasukan-lain',
        name: 'pemasukan-lain',
        component: PemasukanLain
      },
      {
        path: 'pengeluaran',
        name: 'pengeluaran',
        component: PengeluaranPage
      },
      {
        path: 'laporan-saldo',
        name: 'laporan-saldo',
        component: LaporanSaldo
      },
      {
        path: 'grafik-keuangan',
        name: 'grafik-keuangan',
        component: GrafikKeuangan
      },
      {
        path: 'laporan-keuangan',
        name: 'laporan-keuangan',
        component: LaporanKeuangan
      },
      {
        path: 'database',
        name: 'database',
        component: DatabaseManagement
      },
      {
        path: 'pembayaran',
        name: 'pembayaran',
        component: Pembayaran
      },
      {
        path: 'laporan',
        name: 'laporan',
        component: Laporan
      }
    ]
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const isAuthenticated = !!localStorage.getItem('user')
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    // Redirect to login if not authenticated
    next('/login')
  } else if (to.path === '/login' && isAuthenticated) {
    // Redirect to dashboard if already logged in
    next('/')
  } else {
    next()
  }
})

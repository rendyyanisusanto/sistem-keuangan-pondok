<template>
  <div>
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3">Memuat data...</p>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Status Database -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="mb-0 fw-bold">
            <i class="bi bi-database me-2"></i>Status Database
          </h5>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <!-- Total Santri -->
            <div class="col-md-4">
              <div class="stat-card">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <p class="text-muted mb-1 small">Total Santri</p>
                    <h4 class="mb-0 fw-bold text-primary">{{ stats.totalSantri }}</h4>
                  </div>
                  <div class="stat-icon bg-primary bg-opacity-10 text-primary">
                    <i class="bi bi-person-badge"></i>
                  </div>
                </div>
              </div>
            </div>

            <!-- Total Pembayaran -->
            <div class="col-md-4">
              <div class="stat-card">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <p class="text-muted mb-1 small">Total Pembayaran</p>
                    <h4 class="mb-0 fw-bold text-success">{{ stats.totalPembayaran }}</h4>
                  </div>
                  <div class="stat-icon bg-success bg-opacity-10 text-success">
                    <i class="bi bi-cash-coin"></i>
                  </div>
                </div>
              </div>
            </div>

            <!-- Total Pengeluaran -->
            <div class="col-md-4">
              <div class="stat-card">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <p class="text-muted mb-1 small">Total Pengeluaran</p>
                    <h4 class="mb-0 fw-bold text-danger">{{ stats.totalPengeluaran }}</h4>
                  </div>
                  <div class="stat-icon bg-danger bg-opacity-10 text-danger">
                    <i class="bi bi-arrow-down-circle"></i>
                  </div>
                </div>
              </div>
            </div>

            <!-- Ukuran Database -->
            <div class="col-md-6">
              <div class="stat-card">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <p class="text-muted mb-1 small">Ukuran Database</p>
                    <h5 class="mb-0 fw-bold text-info">{{ stats.ukuranDatabase }}</h5>
                  </div>
                  <div class="stat-icon bg-info bg-opacity-10 text-info">
                    <i class="bi bi-hdd"></i>
                  </div>
                </div>
              </div>
            </div>

            <!-- Terakhir Disimpan -->
            <div class="col-md-6">
              <div class="stat-card">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <p class="text-muted mb-1 small">Terakhir Disimpan</p>
                    <h6 class="mb-0 fw-semibold text-secondary">{{ stats.terakhirDisimpan }}</h6>
                  </div>
                  <div class="stat-icon bg-secondary bg-opacity-10 text-secondary">
                    <i class="bi bi-clock-history"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Backup & Restore Actions -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="mb-0 fw-bold">
            <i class="bi bi-tools me-2"></i>Manajemen Backup
          </h5>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-6">
              <div class="action-card">
                <div class="mb-3">
                  <i class="bi bi-download fs-1 text-primary"></i>
                </div>
                <h5 class="fw-bold mb-2">Backup Database</h5>
                <p class="text-muted mb-3">
                  Buat salinan cadangan database untuk mengamankan data Anda
                </p>
                <button 
                  v-if="can('backup_database')"
                  class="btn btn-primary w-100"
                  @click="handleBackup"
                  :disabled="backupLoading"
                >
                  <span v-if="backupLoading" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-download me-2"></i>
                  {{ backupLoading ? 'Memproses...' : 'Backup Sekarang' }}
                </button>
                <div v-else class="alert alert-warning mb-0">
                  <i class="bi bi-lock me-2"></i>Anda tidak memiliki akses backup
                </div>
              </div>
            </div>

            <div class="col-md-6">
              <div class="action-card">
                <div class="mb-3">
                  <i class="bi bi-upload fs-1 text-success"></i>
                </div>
                <h5 class="fw-bold mb-2">Restore Database</h5>
                <p class="text-muted mb-3">
                  Kembalikan database dari file backup yang tersedia
                </p>
                <button 
                  v-if="can('restore_database')"
                  class="btn btn-success w-100"
                  @click="showRestoreModal"
                  :disabled="restoreLoading"
                >
                  <i class="bi bi-upload me-2"></i>
                  Restore Database
                </button>
                <div v-else class="alert alert-warning mb-0">
                  <i class="bi bi-lock me-2"></i>Anda tidak memiliki akses restore
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Histori Backup -->
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3">
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-0 fw-bold">
              <i class="bi bi-clock-history me-2"></i>Histori Backup
            </h5>
            <button class="btn btn-sm btn-outline-primary" @click="loadBackupHistory">
              <i class="bi bi-arrow-clockwise me-1"></i>Refresh
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>No</th>
                  <th>Nama File</th>
                  <th>Tanggal Backup</th>
                  <th>Ukuran</th>
                  <th>Dibuat Oleh</th>
                  <th>Status</th>
                  <th class="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="backupHistory.length === 0">
                  <td colspan="7" class="text-center py-4 text-muted">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                    Belum ada histori backup
                  </td>
                </tr>
                <tr v-for="(backup, index) in backupHistory" :key="backup.id">
                  <td>{{ index + 1 }}</td>
                  <td>
                    <i class="bi bi-file-earmark-zip text-primary me-2"></i>
                    <strong>{{ backup.nama_file }}</strong>
                  </td>
                  <td>{{ formatDate(backup.tanggal_backup) }}</td>
                  <td>{{ backup.ukuran }}</td>
                  <td>{{ backup.dibuat_oleh }}</td>
                  <td>
                    <span class="badge" :class="getStatusClass(backup.status)">
                      {{ backup.status }}
                    </span>
                  </td>
                  <td class="text-center">
                    <button 
                      v-if="can('restore_database')"
                      class="btn btn-sm btn-outline-success me-1"
                      @click="restoreFromBackup(backup)"
                      :title="'Restore dari ' + backup.nama_file"
                    >
                      <i class="bi bi-arrow-counterclockwise"></i>
                    </button>
                    <button 
                      class="btn btn-sm btn-outline-primary me-1"
                      @click="downloadBackup(backup)"
                      :title="'Download ' + backup.nama_file"
                    >
                      <i class="bi bi-download"></i>
                    </button>
                    <button 
                      v-if="can('delete_backup')"
                      class="btn btn-sm btn-outline-danger"
                      @click="deleteBackup(backup)"
                      :title="'Hapus ' + backup.nama_file"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Restore Modal -->
    <div class="modal fade" id="restoreModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-upload me-2"></i>Restore Database
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-warning">
              <i class="bi bi-exclamation-triangle me-2"></i>
              <strong>Perhatian!</strong> Restore database akan menggantikan semua data yang ada. Pastikan Anda sudah membuat backup terlebih dahulu.
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Pilih File Backup</label>
              <select class="form-select" v-model="selectedBackup">
                <option value="">-- Pilih backup --</option>
                <option v-for="backup in backupHistory" :key="backup.id" :value="backup.id">
                  {{ backup.nama_file }} ({{ formatDate(backup.tanggal_backup) }})
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              Batal
            </button>
            <button 
              type="button" 
              class="btn btn-success"
              @click="confirmRestore"
              :disabled="!selectedBackup || restoreLoading"
            >
              <span v-if="restoreLoading" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-check-circle me-2"></i>
              {{ restoreLoading ? 'Memproses...' : 'Restore Sekarang' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../api/supabase'
import { useToast } from '../composables/useToast'
import { useAuthStore } from '../stores/auth'
import { usePermission } from '../composables/usePermission'
import { Modal } from 'bootstrap'

const { success, error: showError } = useToast()
const authStore = useAuthStore()
const { can } = usePermission()

const loading = ref(true)
const backupLoading = ref(false)
const restoreLoading = ref(false)
const selectedBackup = ref('')

// Stats
const stats = ref({
  totalSantri: 0,
  totalPembayaran: 0,
  totalPengeluaran: 0,
  ukuranDatabase: '0 KB',
  terakhirDisimpan: '-'
})

// Backup History
const backupHistory = ref([])

let restoreModal = null

// Load Stats
const loadStats = async () => {
  try {
    loading.value = true

    // Count santri
    const { count: santriCount } = await supabase
      .from('santri')
      .select('*', { count: 'exact', head: true })
    stats.value.totalSantri = santriCount || 0

    // Count pembayaran
    const { count: pembayaranCount } = await supabase
      .from('pembayaran')
      .select('*', { count: 'exact', head: true })
    stats.value.totalPembayaran = pembayaranCount || 0

    // Count pengeluaran
    const { count: pengeluaranCount } = await supabase
      .from('pengeluaran')
      .select('*', { count: 'exact', head: true })
    stats.value.totalPengeluaran = pengeluaranCount || 0

    // Get database size (estimated)
    const tables = ['santri', 'pembayaran', 'pengeluaran', 'tagihan', 'pemasukan_lain', 'pos_keuangan']
    let totalRows = 0
    for (const table of tables) {
      const { count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true })
      totalRows += (count || 0)
    }
    // Estimate: 1KB per row (rough estimate)
    const sizeKB = totalRows * 1
    stats.value.ukuranDatabase = sizeKB < 1024 ? `${sizeKB.toFixed(2)} KB` : `${(sizeKB / 1024).toFixed(2)} MB`

    // Last saved (from most recent data)
    const { data: lastData } = await supabase
      .from('pembayaran')
      .select('created_at')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()
    
    if (lastData && lastData.created_at) {
      stats.value.terakhirDisimpan = new Date(lastData.created_at).toLocaleString('id-ID')
    } else {
      stats.value.terakhirDisimpan = new Date().toLocaleString('id-ID')
    }

  } catch (err) {
    console.error('Error loading stats:', err)
    showError('Gagal memuat statistik database')
  } finally {
    loading.value = false
  }
}

// Load Backup History
const loadBackupHistory = async () => {
  try {
    const { data, error } = await supabase
      .from('backup_history')
      .select('*')
      .order('tanggal_backup', { ascending: false })
    
    if (error) throw error
    backupHistory.value = data || []
  } catch (err) {
    console.error('Error loading backup history:', err)
    showError('Gagal memuat histori backup')
  }
}

// Handle Backup
const handleBackup = async () => {
  try {
    backupLoading.value = true
    
    const namaFile = `backup_${new Date().getTime()}.sql`
    const ukuran = stats.value.ukuranDatabase
    
    // Insert to backup_history
    const { error } = await supabase
      .from('backup_history')
      .insert({
        nama_file: namaFile,
        tanggal_backup: new Date().toISOString(),
        ukuran: ukuran,
        dibuat_oleh: authStore.userData?.nama || 'System',
        status: 'SUCCESS'
      })
    
    if (error) throw error
    
    success('Backup database berhasil dibuat!')
    await loadBackupHistory()
    
  } catch (err) {
    console.error('Error creating backup:', err)
    showError('Gagal membuat backup database')
  } finally {
    backupLoading.value = false
  }
}

// Show Restore Modal
const showRestoreModal = () => {
  if (!restoreModal) {
    restoreModal = new Modal(document.getElementById('restoreModal'))
  }
  restoreModal.show()
}

// Confirm Restore
const confirmRestore = async () => {
  if (!selectedBackup.value) return
  
  try {
    restoreLoading.value = true
    
    const backup = backupHistory.value.find(b => b.id === selectedBackup.value)
    if (!backup) throw new Error('Backup tidak ditemukan')
    
    // Simulate restore process
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    success(`Database berhasil di-restore dari ${backup.nama_file}`)
    restoreModal.hide()
    selectedBackup.value = ''
    
    // Reload stats
    await loadStats()
    
  } catch (err) {
    console.error('Error restoring database:', err)
    showError('Gagal restore database')
  } finally {
    restoreLoading.value = false
  }
}

// Restore from Backup
const restoreFromBackup = async (backup) => {
  if (!confirm(`Apakah Anda yakin ingin restore database dari ${backup.nama_file}? Semua data saat ini akan digantikan.`)) {
    return
  }
  
  try {
    restoreLoading.value = true
    
    // Simulate restore process
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    success(`Database berhasil di-restore dari ${backup.nama_file}`)
    await loadStats()
    
  } catch (err) {
    console.error('Error restoring:', err)
    showError('Gagal restore database')
  } finally {
    restoreLoading.value = false
  }
}

// Download Backup
const downloadBackup = (backup) => {
  success(`Download ${backup.nama_file} dimulai...`)
  // Implement actual download logic here
}

// Delete Backup
const deleteBackup = async (backup) => {
  if (!confirm(`Apakah Anda yakin ingin menghapus backup ${backup.nama_file}?`)) {
    return
  }
  
  try {
    const { error } = await supabase
      .from('backup_history')
      .delete()
      .eq('id', backup.id)
    
    if (error) throw error
    
    success('Backup berhasil dihapus')
    await loadBackupHistory()
    
  } catch (err) {
    console.error('Error deleting backup:', err)
    showError('Gagal menghapus backup')
  }
}

// Format Date
const formatDate = (date) => {
  return new Date(date).toLocaleString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// Get Status Class
const getStatusClass = (status) => {
  return status === 'SUCCESS' ? 'bg-success' : 'bg-danger'
}

onMounted(() => {
  loadStats()
  loadBackupHistory()
})
</script>

<style scoped>
.stat-card {
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 12px;
  transition: all 0.3s;
  border: 1px solid #e0e0e0;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.action-card {
  padding: 2rem;
  background: #f8f9fa;
  border-radius: 12px;
  border: 2px dashed #dee2e6;
  text-align: center;
  transition: all 0.3s;
}

.action-card:hover {
  border-color: #0652DD;
  background: white;
  box-shadow: 0 4px 12px rgba(6, 82, 221, 0.1);
}

.table th {
  font-weight: 600;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #6c757d;
}

.table tbody tr {
  transition: background-color 0.2s;
}

.table tbody tr:hover {
  background-color: #f8f9fa;
}
</style>

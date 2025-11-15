<template>
  <div class="container-fluid py-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-0"><i class="bi bi-file-earmark-text me-2"></i>Laporan Keuangan</h4>
        <p class="text-muted small mb-0">Laporan lengkap pemasukan, pengeluaran, dan tunggakan</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-success btn-sm" @click="exportExcel">
          <i class="bi bi-file-excel me-1"></i>Export Excel
        </button>
        <button class="btn btn-outline-danger btn-sm" @click="exportPDF">
          <i class="bi bi-file-pdf me-1"></i>Export PDF
        </button>
        <button class="btn btn-primary btn-sm" @click="loadData">
          <i class="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="card mb-4">
      <div class="card-header bg-light">
        <h6 class="mb-0"><i class="bi bi-funnel me-2"></i>Filter Laporan</h6>
      </div>
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label small">Dari Tanggal</label>
            <input 
              type="date" 
              class="form-control form-control-sm" 
              v-model="filterDari"
              @change="loadData"
            />
          </div>
          <div class="col-md-3">
            <label class="form-label small">Sampai Tanggal</label>
            <input 
              type="date" 
              class="form-control form-control-sm" 
              v-model="filterSampai"
              @change="loadData"
            />
          </div>
          <div class="col-md-3">
            <label class="form-label small">Angkatan</label>
            <select class="form-select form-select-sm" v-model="filterAngkatan" @change="loadData">
              <option value="">Semua Angkatan</option>
              <option v-for="angkatan in angkatanList" :key="angkatan.id" :value="angkatan.id">
                {{ angkatan.tahun }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label small">Status Pembayaran</label>
            <select class="form-select form-select-sm" v-model="filterStatus" @change="loadData">
              <option value="">Semua Status</option>
              <option value="LUNAS">Lunas</option>
              <option value="BELUM_BAYAR">Belum Bayar</option>
              <option value="CICILAN">Cicilan</option>
            </select>
          </div>
        </div>
        <div class="mt-3">
          <button class="btn btn-secondary btn-sm" @click="resetFilter">
            <i class="bi bi-x-circle me-1"></i>Reset Filter
          </button>
        </div>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary"></div>
      <p class="mt-2 text-muted">Memuat data laporan...</p>
    </div>

    <div v-else>
      <!-- Santri Belum Bayar -->
      <div class="card mb-4">
        <div class="card-header bg-warning text-dark">
          <h6 class="mb-0">
            <i class="bi bi-exclamation-triangle me-2"></i>
            Santri Belum Bayar ({{ santriTunggakan.length }} orang)
          </h6>
        </div>
        <div class="card-body">
          <div v-if="santriTunggakan.length === 0" class="text-center py-4 text-muted">
            <i class="bi bi-check-circle fs-1 mb-2"></i>
            <p class="mb-0">Semua santri sudah lunas!</p>
          </div>
          <div v-else class="table-responsive">
            <table class="table table-sm table-hover mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 50px">No</th>
                  <th>Nama Santri</th>
                  <th>Angkatan</th>
                  <th>Bulan</th>
                  <th class="text-end">Total Tagihan</th>
                  <th class="text-end">Sudah Bayar</th>
                  <th class="text-end">Sisa</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in santriTunggakan" :key="item.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ item.santri_nama }}</td>
                  <td>{{ item.angkatan_tahun }}</td>
                  <td>{{ formatBulan(item.bulan) }}</td>
                  <td class="text-end">{{ formatCurrency(item.total_tagihan) }}</td>
                  <td class="text-end text-success">{{ formatCurrency(item.total_bayar) }}</td>
                  <td class="text-end text-danger">
                    <strong>{{ formatCurrency(item.sisa_tagihan) }}</strong>
                  </td>
                  <td>
                    <span class="badge" :class="getStatusBadgeClass(item.status)">
                      {{ item.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
              <tfoot class="table-light">
                <tr>
                  <th colspan="4">Total Tunggakan:</th>
                  <th class="text-end">{{ formatCurrency(totalTunggakanTagihan) }}</th>
                  <th class="text-end">{{ formatCurrency(totalTunggakanBayar) }}</th>
                  <th class="text-end text-danger">{{ formatCurrency(totalTunggakanSisa) }}</th>
                  <th></th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <!-- Ringkasan Keuangan -->
      <div class="row mb-4">
        <div class="col-md-4">
          <div class="card border-success h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <h6 class="text-muted small mb-1">Total Pemasukan</h6>
                  <h4 class="text-success mb-1">{{ formatCurrency(totalPemasukan) }}</h4>
                  <small class="text-muted">{{ pembayaranList.length }} transaksi</small>
                </div>
                <i class="bi bi-arrow-down-circle fs-1 text-success opacity-25"></i>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card border-danger h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <h6 class="text-muted small mb-1">Total Pengeluaran</h6>
                  <h4 class="text-danger mb-1">{{ formatCurrency(totalPengeluaran) }}</h4>
                  <small class="text-muted">{{ pengeluaranList.length }} transaksi</small>
                </div>
                <i class="bi bi-arrow-up-circle fs-1 text-danger opacity-25"></i>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card border-primary h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <h6 class="text-muted small mb-1">Saldo Akhir</h6>
                  <h4 :class="saldoAkhir >= 0 ? 'text-primary' : 'text-danger'" class="mb-1">
                    {{ formatCurrency(saldoAkhir) }}
                  </h4>
                  <small class="text-muted">Periode: {{ filterDari }} - {{ filterSampai }}</small>
                </div>
                <i class="bi bi-wallet2 fs-1 text-primary opacity-25"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detail Pembayaran -->
      <div class="card mb-4">
        <div class="card-header bg-success text-white">
          <h6 class="mb-0"><i class="bi bi-cash-coin me-2"></i>Detail Pembayaran</h6>
        </div>
        <div class="card-body">
          <div v-if="pembayaranList.length === 0" class="text-center py-4 text-muted">
            Tidak ada data pembayaran pada periode ini
          </div>
          <div v-else class="table-responsive">
            <table class="table table-sm table-hover mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 50px">No</th>
                  <th>Tanggal</th>
                  <th>Santri</th>
                  <th>Bulan</th>
                  <th>Metode</th>
                  <th class="text-end">Jumlah</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in pembayaranList" :key="item.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ formatTanggal(item.tanggal) }}</td>
                  <td>{{ item.santri_nama }}</td>
                  <td>{{ formatBulan(item.bulan) }}</td>
                  <td>
                    <span class="badge bg-info">{{ item.metode_bayar }}</span>
                  </td>
                  <td class="text-end text-success">
                    <strong>{{ formatCurrency(item.total_bayar) }}</strong>
                  </td>
                  <td>
                    <small>{{ item.keterangan || '-' }}</small>
                  </td>
                </tr>
              </tbody>
              <tfoot class="table-light">
                <tr>
                  <th colspan="5">Total Pembayaran:</th>
                  <th class="text-end text-success">{{ formatCurrency(totalPemasukan) }}</th>
                  <th></th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <!-- Detail Pengeluaran -->
      <div class="card">
        <div class="card-header bg-danger text-white">
          <h6 class="mb-0"><i class="bi bi-arrow-up-circle me-2"></i>Detail Pengeluaran</h6>
        </div>
        <div class="card-body">
          <div v-if="pengeluaranList.length === 0" class="text-center py-4 text-muted">
            Tidak ada data pengeluaran pada periode ini
          </div>
          <div v-else class="table-responsive">
            <table class="table table-sm table-hover mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 50px">No</th>
                  <th>Tanggal</th>
                  <th>Pos Keuangan</th>
                  <th>Parent</th>
                  <th>Metode</th>
                  <th>Dibayar Oleh</th>
                  <th class="text-end">Jumlah</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in pengeluaranList" :key="item.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ formatTanggal(item.tanggal) }}</td>
                  <td>{{ item.pos_nama }}</td>
                  <td>
                    <span v-if="item.parent_nama" class="badge bg-secondary text-white">
                      {{ item.parent_nama }}
                    </span>
                    <span v-else class="text-muted">-</span>
                  </td>
                  <td>
                    <span class="badge bg-info">{{ item.metode }}</span>
                  </td>
                  <td>{{ item.dibayar_oleh }}</td>
                  <td class="text-end text-danger">
                    <strong>{{ formatCurrency(item.nominal) }}</strong>
                  </td>
                  <td>
                    <small>{{ item.keterangan || '-' }}</small>
                  </td>
                </tr>
              </tbody>
              <tfoot class="table-light">
                <tr>
                  <th colspan="6">Total Pengeluaran:</th>
                  <th class="text-end text-danger">{{ formatCurrency(totalPengeluaran) }}</th>
                  <th></th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../api/supabase'
import { useToast } from '../composables/useToast'

const { show: showToast } = useToast()

// Data
const loading = ref(false)
const angkatanList = ref([])
const santriTunggakan = ref([])
const pembayaranList = ref([])
const pengeluaranList = ref([])

// Filters
const filterDari = ref('')
const filterSampai = ref('')
const filterAngkatan = ref('')
const filterStatus = ref('')

// Computed
const totalTunggakanTagihan = computed(() => {
  return santriTunggakan.value.reduce((sum, item) => sum + parseFloat(item.total_tagihan || 0), 0)
})

const totalTunggakanBayar = computed(() => {
  return santriTunggakan.value.reduce((sum, item) => sum + parseFloat(item.total_bayar || 0), 0)
})

const totalTunggakanSisa = computed(() => {
  return santriTunggakan.value.reduce((sum, item) => sum + parseFloat(item.sisa_tagihan || 0), 0)
})

const totalPemasukan = computed(() => {
  return pembayaranList.value.reduce((sum, item) => sum + parseFloat(item.total_bayar || 0), 0)
})

const totalPengeluaran = computed(() => {
  return pengeluaranList.value.reduce((sum, item) => sum + parseFloat(item.nominal || 0), 0)
})

const saldoAkhir = computed(() => {
  return totalPemasukan.value - totalPengeluaran.value
})

// Initialize
onMounted(() => {
  initializeFilters()
  loadAngkatan()
  loadData()
})

function initializeFilters() {
  const now = new Date()
  filterDari.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
  filterSampai.value = now.toISOString().slice(0, 10)
}

function resetFilter() {
  initializeFilters()
  filterAngkatan.value = ''
  filterStatus.value = ''
  loadData()
}

async function loadAngkatan() {
  try {
    const { data, error } = await supabase
      .from('angkatan')
      .select('*')
      .order('tahun', { ascending: false })
    
    if (error) throw error
    angkatanList.value = data || []
  } catch (error) {
    console.error('Error loading angkatan:', error)
  }
}

async function loadData() {
  loading.value = true
  
  try {
    await Promise.all([
      loadSantriTunggakan(),
      loadPembayaran(),
      loadPengeluaran()
    ])
  } catch (error) {
    console.error('Error loading data:', error)
    showToast('Gagal memuat data laporan', 'error')
  } finally {
    loading.value = false
  }
}

async function loadSantriTunggakan() {
  try {
    let query = supabase
      .from('tagihan')
      .select(`
        id,
        bulan,
        total_tagihan,
        total_dibayar,
        sisa_tagihan,
        status,
        santri_id,
        santri!inner (
          id,
          nama,
          angkatan_id,
          angkatan!inner (
            id,
            tahun
          )
        )
      `)
      .neq('status', 'LUNAS')
      .order('bulan', { ascending: false })

    if (filterStatus.value) {
      query = query.eq('status', filterStatus.value)
    }

    const { data, error } = await query

    if (error) throw error

    console.log('Tunggakan data:', data)

    // Transform dan filter data
    let result = (data || []).map(item => ({
      id: item.id,
      bulan: item.bulan,
      total_tagihan: item.total_tagihan,
      total_bayar: item.total_dibayar,
      sisa_tagihan: item.sisa_tagihan,
      status: item.status,
      santri_nama: item.santri?.nama || '-',
      angkatan_tahun: item.santri?.angkatan?.tahun || '-',
      angkatan_id: item.santri?.angkatan_id
    }))

    // Filter by angkatan jika ada
    if (filterAngkatan.value) {
      result = result.filter(item => item.angkatan_id == filterAngkatan.value)
    }

    santriTunggakan.value = result
  } catch (error) {
    console.error('Error loading tunggakan:', error)
    santriTunggakan.value = []
  }
}

async function loadPembayaran() {
  try {
    let query = supabase
      .from('pembayaran')
      .select(`
        id,
        tanggal,
        total_bayar,
        metode,
        keterangan,
        tagihan_id,
        tagihan!inner (
          id,
          bulan,
          santri_id,
          santri!inner (
            id,
            nama
          )
        )
      `)
      .order('tanggal', { ascending: false })

    if (filterDari.value) {
      query = query.gte('tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      query = query.lte('tanggal', filterSampai.value + 'T23:59:59')
    }

    const { data, error } = await query

    if (error) throw error

    console.log('Pembayaran data:', data)

    // Transform data
    pembayaranList.value = (data || []).map(item => ({
      id: item.id,
      tanggal: item.tanggal,
      total_bayar: item.total_bayar,
      metode_bayar: item.metode,
      keterangan: item.keterangan,
      bulan: item.tagihan?.bulan || '-',
      santri_nama: item.tagihan?.santri?.nama || '-'
    }))
  } catch (error) {
    console.error('Error loading pembayaran:', error)
    pembayaranList.value = []
  }
}

async function loadPengeluaran() {
  try {
    let query = supabase
      .from('pengeluaran')
      .select(`
        id,
        tanggal,
        nominal,
        metode,
        dibayar_oleh,
        keterangan,
        pos_keuangan:pos_id (
          nama,
          parent:parent_id (
            nama
          )
        )
      `)
      .order('tanggal', { ascending: false })

    if (filterDari.value) {
      query = query.gte('tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      query = query.lte('tanggal', filterSampai.value + 'T23:59:59')
    }

    const { data, error } = await query

    if (error) throw error

    // Transform data
    pengeluaranList.value = (data || []).map(item => ({
      id: item.id,
      tanggal: item.tanggal,
      nominal: item.nominal,
      metode: item.metode,
      dibayar_oleh: item.dibayar_oleh,
      keterangan: item.keterangan,
      pos_nama: item.pos_keuangan?.nama || '-',
      parent_nama: item.pos_keuangan?.parent?.nama || null
    }))
  } catch (error) {
    console.error('Error loading pengeluaran:', error)
    pengeluaranList.value = []
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
}

function formatTanggal(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function formatBulan(bulan) {
  if (!bulan) return '-'
  const [year, month] = bulan.split('-')
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  return `${monthNames[parseInt(month) - 1]} ${year}`
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'LUNAS':
      return 'bg-success'
    case 'BELUM_BAYAR':
      return 'bg-danger'
    case 'CICILAN':
      return 'bg-warning text-dark'
    default:
      return 'bg-secondary'
  }
}

function exportExcel() {
  showToast('Fitur export Excel akan segera ditambahkan', 'info')
}

function exportPDF() {
  showToast('Fitur export PDF akan segera ditambahkan', 'info')
}
</script>

<style scoped>
.card {
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-responsive {
  max-height: 500px;
  overflow-y: auto;
}

.table thead {
  position: sticky;
  top: 0;
  z-index: 10;
}
</style>

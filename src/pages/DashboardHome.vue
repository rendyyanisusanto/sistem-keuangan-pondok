<template>
  <div>
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3">Memuat data...</p>
    </div>

    <!-- Dashboard Content -->
    <div v-else>
      <!-- Summary Cards -->
      <div class="row g-3 mb-4">
        <!-- Card Saldo -->
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <p class="text-muted mb-1 small">Saldo</p>
                  <h4 class="mb-0 fw-bold" :class="saldo >= 0 ? 'text-primary' : 'text-danger'">
                    {{ formatCurrency(saldo) }}
                  </h4>
                </div>
                <div class="icon-box bg-primary bg-opacity-10 text-primary">
                  <i class="bi bi-wallet2 fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Pemasukan -->
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <p class="text-muted mb-1 small">Pemasukan</p>
                  <h4 class="mb-0 fw-bold text-success">
                    {{ formatCurrency(totalPemasukan) }}
                  </h4>
                </div>
                <div class="icon-box bg-success bg-opacity-10 text-success">
                  <i class="bi bi-arrow-up-circle fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Pengeluaran -->
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <p class="text-muted mb-1 small">Pengeluaran</p>
                  <h4 class="mb-0 fw-bold text-danger">
                    {{ formatCurrency(totalPengeluaran) }}
                  </h4>
                </div>
                <div class="icon-box bg-danger bg-opacity-10 text-danger">
                  <i class="bi bi-arrow-down-circle fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Santri Belum Bayar -->
        <div class="col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <p class="text-muted mb-1 small">Santri Belum Bayar</p>
                  <h4 class="mb-0 fw-bold text-warning">
                    {{ santriBelumBayar }}
                  </h4>
                </div>
                <div class="icon-box bg-warning bg-opacity-10 text-warning">
                  <i class="bi bi-exclamation-triangle fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Saldo Per Pos -->
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3">
          <h5 class="mb-0 fw-bold">Saldo Per Pos Keuangan</h5>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>No</th>
                  <th>Nama Pos</th>
                  <th>Parent</th>
                  <th class="text-end">Pemasukan</th>
                  <th class="text-end">Pengeluaran</th>
                  <th class="text-end">Saldo</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="saldoPerPos.length === 0">
                  <td colspan="6" class="text-center py-4 text-muted">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                    Tidak ada data pos keuangan
                  </td>
                </tr>
                <tr v-for="(pos, index) in saldoPerPos" :key="pos.id">
                  <td>{{ index + 1 }}</td>
                  <td>
                    <div class="d-flex align-items-center">
                      <i class="bi bi-wallet2 me-2 text-primary"></i>
                      <strong>{{ pos.nama }}</strong>
                    </div>
                  </td>
                  <td>
                    <span v-if="pos.parent_nama" class="badge bg-secondary">
                      {{ pos.parent_nama }}
                    </span>
                    <span v-else class="text-muted">-</span>
                  </td>
                  <td class="text-end text-success fw-semibold">
                    {{ formatCurrency(pos.pemasukan) }}
                  </td>
                  <td class="text-end text-danger fw-semibold">
                    {{ formatCurrency(pos.pengeluaran) }}
                  </td>
                  <td class="text-end fw-bold" :class="pos.saldo >= 0 ? 'text-primary' : 'text-danger'">
                    {{ formatCurrency(pos.saldo) }}
                  </td>
                </tr>
              </tbody>
              <tfoot class="table-light fw-bold">
                <tr>
                  <td colspan="3" class="text-end">TOTAL</td>
                  <td class="text-end text-success">
                    {{ formatCurrency(totalPemasukan) }}
                  </td>
                  <td class="text-end text-danger">
                    {{ formatCurrency(totalPengeluaran) }}
                  </td>
                  <td class="text-end" :class="saldo >= 0 ? 'text-primary' : 'text-danger'">
                    {{ formatCurrency(saldo) }}
                  </td>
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

const { error: showError } = useToast()
const loading = ref(true)

// Data
const pembayaran = ref([])
const pemasukan = ref([])
const pengeluaran = ref([])
const tagihan = ref([])
const posKeuangan = ref([])

// Computed Summary
const totalPemasukan = computed(() => {
  const fromPembayaran = pembayaran.value.reduce((sum, item) => sum + (item.total_bayar || 0), 0)
  const fromPemasukan = pemasukan.value.reduce((sum, item) => sum + (item.nominal || 0), 0)
  return fromPembayaran + fromPemasukan
})

const totalPengeluaran = computed(() => {
  return pengeluaran.value.reduce((sum, item) => sum + (item.nominal || 0), 0)
})

const saldo = computed(() => totalPemasukan.value - totalPengeluaran.value)

const santriBelumBayar = computed(() => {
  // Hitung santri yang punya tagihan dengan status bukan LUNAS
  const uniqueSantri = new Set()
  tagihan.value.forEach(item => {
    if (item.status !== 'LUNAS') {
      uniqueSantri.add(item.santri_id)
    }
  })
  return uniqueSantri.size
})

// Computed Saldo Per Pos
const saldoPerPos = computed(() => {
  return posKeuangan.value.map(pos => {
    // Hitung pemasukan dari pembayaran_detail
    const pemasukanFromPembayaran = pembayaran.value
      .flatMap(p => p.pembayaran_detail || [])
      .filter(detail => detail.pos_id === pos.id)
      .reduce((sum, detail) => sum + (detail.nominal || 0), 0)
    
    // Hitung pemasukan dari pemasukan_lain
    const pemasukanFromLain = pemasukan.value
      .filter(p => p.pos_id === pos.id)
      .reduce((sum, item) => sum + (item.nominal || 0), 0)
    
    const totalPemasukanPos = pemasukanFromPembayaran + pemasukanFromLain
    
    // Hitung pengeluaran
    const totalPengeluaranPos = pengeluaran.value
      .filter(p => p.pos_id === pos.id)
      .reduce((sum, item) => sum + (item.nominal || 0), 0)
    
    const saldoPos = totalPemasukanPos - totalPengeluaranPos
    
    return {
      id: pos.id,
      nama: pos.nama,
      parent_nama: pos.parent?.nama || null,
      pemasukan: totalPemasukanPos,
      pengeluaran: totalPengeluaranPos,
      saldo: saldoPos
    }
  }).sort((a, b) => b.saldo - a.saldo) // Sort by saldo descending
})

// Format Currency
const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
}

// Load Data
const loadData = async () => {
  try {
    loading.value = true

    // Load pembayaran with detail
    const { data: pembayaranData, error: pembayaranError } = await supabase
      .from('pembayaran')
      .select(`
        *,
        pembayaran_detail(
          nominal,
          pos_id
        )
      `)
    
    if (pembayaranError) throw pembayaranError
    pembayaran.value = pembayaranData || []

    // Load pemasukan lain
    const { data: pemasukanData, error: pemasukanError } = await supabase
      .from('pemasukan_lain')
      .select('*')
    
    if (pemasukanError) throw pemasukanError
    pemasukan.value = pemasukanData || []

    // Load pengeluaran
    const { data: pengeluaranData, error: pengeluaranError } = await supabase
      .from('pengeluaran')
      .select('*')
    
    if (pengeluaranError) throw pengeluaranError
    pengeluaran.value = pengeluaranData || []

    // Load tagihan untuk hitung santri belum bayar
    const { data: tagihanData, error: tagihanError } = await supabase
      .from('tagihan')
      .select('santri_id, status')
    
    if (tagihanError) throw tagihanError
    tagihan.value = tagihanData || []

    // Load pos keuangan with parent
    const { data: posData, error: posError } = await supabase
      .from('pos_keuangan')
      .select(`
        id,
        nama,
        parent:parent_id(nama)
      `)
      .order('nama')
    
    if (posError) throw posError
    posKeuangan.value = posData || []

  } catch (err) {
    console.error('Error loading dashboard data:', err)
    showError('Gagal memuat data dashboard')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.icon-box {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card {
  transition: transform 0.3s, box-shadow 0.3s;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15) !important;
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

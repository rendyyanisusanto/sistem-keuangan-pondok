<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Generate Tagihan SPP</h4>
        <p class="text-muted mb-0">Generate tagihan bulanan untuk santri aktif</p>
      </div>
    </div>

    <!-- Form Generate -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row align-items-end">
          <div class="col-md-3">
            <label class="form-label">Bulan Tagihan</label>
            <input 
              type="month" 
              class="form-control" 
              v-model="selectedMonth"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Angkatan</label>
            <select class="form-select" v-model="selectedAngkatan">
              <option value="">Semua Angkatan</option>
              <option v-for="ang in angkatanList" :key="ang.id" :value="ang.id">
                {{ ang.tahun }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <button 
              class="btn btn-primary" 
              @click="generateTagihan"
              :disabled="generating || !selectedMonth"
            >
              <span v-if="generating">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Generating...
              </span>
              <span v-else>
                <i class="bi bi-gear me-2"></i>Generate Tagihan
              </span>
            </button>
          </div>
        </div>
        
        <div class="alert alert-info mt-3 mb-0">
          <i class="bi bi-info-circle me-2"></i>
          <strong>Info:</strong> Tagihan akan di-generate otomatis untuk semua santri dengan status <strong>AKTIF</strong>. 
          Nominal tagihan mengikuti komponen SPP yang aktif.
        </div>
      </div>
    </div>

    <!-- Summary Komponen SPP -->
    <div class="row mb-4">
      <div class="col-md-12">
        <div class="card">
          <div class="card-header bg-light">
            <h6 class="mb-0">Komponen SPP Aktif</h6>
          </div>
          <div class="card-body">
            <div v-if="komponenList.length === 0" class="text-muted text-center py-3">
              Tidak ada komponen SPP aktif
            </div>
            <table v-else class="table table-sm mb-0">
              <thead>
                <tr>
                  <th>Pos Keuangan</th>
                  <th class="text-end">Nominal</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="komponen in komponenList" :key="komponen.id">
                  <td>{{ komponen.pos?.nama }}</td>
                  <td class="text-end">{{ formatCurrency(komponen.nominal) }}</td>
                </tr>
              </tbody>
              <tfoot class="table-light">
                <tr>
                  <th>Total SPP/Bulan:</th>
                  <th class="text-end text-primary">{{ formatCurrency(totalSPP) }}</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- History Generate -->
    <div class="card">
      <div class="card-header bg-light d-flex justify-content-between align-items-center">
        <h6 class="mb-0">Riwayat Generate Tagihan</h6>
        <div class="d-flex gap-2">
          <input 
            type="month" 
            class="form-control form-control-sm" 
            v-model="filterMonth"
            style="width: 150px"
          >
          <button class="btn btn-sm btn-outline-secondary" @click="loadHistory">
            <i class="bi bi-arrow-clockwise"></i>
          </button>
        </div>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-4">
          <div class="spinner-border spinner-border-sm me-2"></div>
          Memuat data...
        </div>
        <div v-else-if="groupedHistory.length === 0" class="text-center py-4 text-muted">
          Belum ada riwayat generate tagihan
        </div>
        <div v-else>
          <div v-for="group in groupedHistory" :key="group.bulan" class="mb-4">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="mb-0">
                <i class="bi bi-calendar3 me-2"></i>
                {{ formatBulan(group.bulan) }}
              </h6>
              <span class="badge bg-secondary">{{ group.items.length }} Tagihan</span>
            </div>
            <div class="table-responsive">
              <table class="table table-sm table-hover">
                <thead class="table-light">
                  <tr>
                    <th style="width: 50px">No</th>
                    <th>Santri</th>
                    <th>Angkatan</th>
                    <th class="text-end">Total Tagihan</th>
                    <th class="text-end">Dibayar</th>
                    <th class="text-end">Sisa</th>
                    <th style="width: 120px">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(tagihan, index) in group.items" :key="tagihan.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ tagihan.santri?.nama }}</td>
                    <td>{{ tagihan.santri?.angkatan?.tahun }}</td>
                    <td class="text-end">{{ formatCurrency(tagihan.total_tagihan) }}</td>
                    <td class="text-end">{{ formatCurrency(tagihan.total_dibayar) }}</td>
                    <td class="text-end">{{ formatCurrency(tagihan.sisa_tagihan) }}</td>
                    <td>
                      <span 
                        class="badge" 
                        :class="{
                          'bg-danger': tagihan.status === 'BELUM_BAYAR',
                          'bg-warning text-dark': tagihan.status === 'SEBAGIAN',
                          'bg-success': tagihan.status === 'LUNAS'
                        }"
                      >
                        {{ formatStatus(tagihan.status) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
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

const selectedMonth = ref('')
const selectedAngkatan = ref('')
const filterMonth = ref('')
const angkatanList = ref([])
const komponenList = ref([])
const tagihanList = ref([])
const loading = ref(false)
const generating = ref(false)

const totalSPP = computed(() => {
  return komponenList.value.reduce((sum, k) => sum + parseFloat(k.nominal || 0), 0)
})

const groupedHistory = computed(() => {
  let filtered = tagihanList.value
  
  if (filterMonth.value) {
    const targetMonth = filterMonth.value + '-01'
    filtered = filtered.filter(t => t.bulan.startsWith(filterMonth.value))
  }
  
  const groups = {}
  filtered.forEach(tagihan => {
    const bulan = tagihan.bulan.substring(0, 7) // YYYY-MM
    if (!groups[bulan]) {
      groups[bulan] = []
    }
    groups[bulan].push(tagihan)
  })
  
  return Object.keys(groups)
    .sort((a, b) => b.localeCompare(a))
    .map(bulan => ({
      bulan,
      items: groups[bulan]
    }))
})

onMounted(() => {
  // Set default month to current month
  const now = new Date()
  selectedMonth.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  filterMonth.value = selectedMonth.value
  
  loadAngkatan()
  loadKomponen()
  loadHistory()
})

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

async function loadKomponen() {
  try {
    const { data, error } = await supabase
      .from('komponen_spp')
      .select(`
        *,
        pos:pos_id (id, nama, tipe)
      `)
      .eq('status', 'AKTIF')
      .order('id')

    if (error) throw error
    komponenList.value = data || []
  } catch (error) {
    console.error('Error loading komponen:', error)
  }
}

async function loadHistory() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('tagihan')
      .select(`
        *,
        santri:santri_id (
          id,
          nama,
          angkatan:angkatan_id (id, tahun)
        )
      `)
      .order('bulan', { ascending: false })
      .order('santri_id')

    if (error) throw error
    tagihanList.value = data || []
  } catch (error) {
    console.error('Error loading history:', error)
    showToast('Gagal memuat riwayat tagihan', 'error')
  } finally {
    loading.value = false
  }
}

async function generateTagihan() {
  if (!selectedMonth.value) {
    showToast('Pilih bulan tagihan', 'warning')
    return
  }
  
  if (komponenList.value.length === 0) {
    showToast('Tidak ada komponen SPP aktif', 'warning')
    return
  }
  
  const bulan = selectedMonth.value + '-01'
  
  const confirm = window.confirm(
    `Generate tagihan untuk bulan ${formatBulan(selectedMonth.value)}?\n\n` +
    `Total SPP: ${formatCurrency(totalSPP.value)}\n` +
    `Komponen: ${komponenList.value.length} item\n\n` +
    `Tagihan akan dibuat untuk semua santri AKTIF${selectedAngkatan.value ? ' di angkatan yang dipilih' : ''}.`
  )
  
  if (!confirm) return
  
  generating.value = true
  try {
    // Get santri aktif
    let query = supabase
      .from('santri')
      .select('id')
      .eq('status', 'AKTIF')
    
    if (selectedAngkatan.value) {
      query = query.eq('angkatan_id', selectedAngkatan.value)
    }
    
    const { data: santriList, error: santriError } = await query
    
    if (santriError) throw santriError
    
    if (!santriList || santriList.length === 0) {
      showToast('Tidak ada santri aktif untuk di-generate', 'warning')
      return
    }
    
    let successCount = 0
    let skipCount = 0
    
    for (const santri of santriList) {
      // Check if tagihan already exists
      const { data: existing } = await supabase
        .from('tagihan')
        .select('id')
        .eq('santri_id', santri.id)
        .eq('bulan', bulan)
        .single()
      
      if (existing) {
        skipCount++
        continue
      }
      
      // Insert tagihan
      const { data: newTagihan, error: tagihanError } = await supabase
        .from('tagihan')
        .insert({
          santri_id: santri.id,
          bulan: bulan,
          total_tagihan: totalSPP.value,
          total_dibayar: 0,
          sisa_tagihan: totalSPP.value,
          status: 'BELUM_BAYAR'
        })
        .select()
        .single()
      
      if (tagihanError) {
        console.error('Error creating tagihan:', tagihanError)
        continue
      }
      
      // Insert tagihan_detail untuk setiap komponen
      const details = komponenList.value.map(komponen => ({
        tagihan_id: newTagihan.id,
        pos_id: komponen.pos_id,
        komponen_spp_id: komponen.id,
        nominal: komponen.nominal,
        dibayar: 0
      }))
      
      const { error: detailError } = await supabase
        .from('tagihan_detail')
        .insert(details)
      
      if (detailError) {
        console.error('Error creating tagihan_detail:', detailError)
      } else {
        successCount++
      }
    }
    
    showToast(
      `Berhasil generate ${successCount} tagihan` + 
      (skipCount > 0 ? `, ${skipCount} sudah ada (dilewati)` : ''),
      'success'
    )
    
    loadHistory()
  } catch (error) {
    console.error('Error generating tagihan:', error)
    showToast(error.message || 'Gagal generate tagihan', 'error')
  } finally {
    generating.value = false
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
}

function formatBulan(yyyymm) {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ]
  const [year, month] = yyyymm.split('-')
  return `${months[parseInt(month) - 1]} ${year}`
}

function formatStatus(status) {
  const map = {
    'BELUM_BAYAR': 'Belum Bayar',
    'SEBAGIAN': 'Sebagian',
    'LUNAS': 'Lunas'
  }
  return map[status] || status
}
</script>

<style scoped>
.table-sm td {
  padding: 0.5rem;
}
</style>

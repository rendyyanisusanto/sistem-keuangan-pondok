<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Pembayaran SPP</h4>
        <p class="text-muted mb-0">Catat pembayaran SPP santri</p>
      </div>
    </div>

    <!-- Form Pembayaran -->
    <div class="row">
      <div class="col-md-8">
        <div class="card mb-4">
          <div class="card-header bg-primary text-white">
            <h6 class="mb-0">Form Pembayaran</h6>
          </div>
          <div class="card-body">
            <form @submit.prevent="submitPembayaran">
              <!-- Santri Selection -->
              <div class="mb-3">
                <label class="form-label">Pilih Santri <span class="text-danger">*</span></label>
                <select 
                  class="form-select" 
                  v-model="selectedSantriId"
                  @change="loadTagihanSantri"
                  required
                >
                  <option value="">-- Pilih Santri --</option>
                  <option v-for="santri in santriList" :key="santri.id" :value="santri.id">
                    {{ santri.nama }} - {{ santri.angkatan?.tahun }}
                  </option>
                </select>
              </div>

              <!-- Tagihan Selection -->
              <div class="mb-3" v-if="tagihanList.length > 0">
                <label class="form-label">Pilih Tagihan <span class="text-danger">*</span></label>
                <select 
                  class="form-select" 
                  v-model="selectedTagihanId"
                  @change="loadTagihanDetail"
                  required
                >
                  <option value="">-- Pilih Bulan Tagihan --</option>
                  <option 
                    v-for="tagihan in tagihanList" 
                    :key="tagihan.id" 
                    :value="tagihan.id"
                    :disabled="tagihan.status === 'LUNAS'"
                  >
                    {{ formatBulan(tagihan.bulan) }} - 
                    {{ formatCurrency(tagihan.sisa_tagihan) }} 
                    ({{ formatStatus(tagihan.status) }})
                  </option>
                </select>
              </div>

              <div v-if="selectedTagihanId" class="border-top pt-3">
                <!-- Tanggal -->
                <div class="mb-3">
                  <label class="form-label">Tanggal Bayar</label>
                  <input 
                    type="datetime-local" 
                    class="form-control" 
                    v-model="formData.tanggal"
                    required
                  >
                </div>

                <!-- Metode -->
                <div class="mb-3">
                  <label class="form-label">Metode Pembayaran <span class="text-danger">*</span></label>
                  <div>
                    <div class="form-check form-check-inline">
                      <input 
                        class="form-check-input" 
                        type="radio" 
                        id="metodeCash"
                        value="CASH"
                        v-model="formData.metode"
                      >
                      <label class="form-check-label" for="metodeCash">
                        <i class="bi bi-cash me-1"></i> Cash
                      </label>
                    </div>
                    <div class="form-check form-check-inline">
                      <input 
                        class="form-check-input" 
                        type="radio" 
                        id="metodeTransfer"
                        value="TRANSFER"
                        v-model="formData.metode"
                      >
                      <label class="form-check-label" for="metodeTransfer">
                        <i class="bi bi-bank me-1"></i> Transfer
                      </label>
                    </div>
                  </div>
                </div>

                <!-- Nominal Bayar -->
                <div class="mb-3">
                  <label class="form-label">Nominal Bayar <span class="text-danger">*</span></label>
                  <div class="input-group">
                    <span class="input-group-text">Rp</span>
                    <input 
                      type="number" 
                      class="form-control text-end" 
                      v-model.number="formData.total_bayar"
                      :max="currentTagihan?.sisa_tagihan"
                      min="0"
                      step="1000"
                      required
                    >
                  </div>
                  <small class="text-muted">
                    Max: {{ formatCurrency(currentTagihan?.sisa_tagihan || 0) }}
                  </small>
                </div>

                <!-- Keterangan -->
                <div class="mb-3">
                  <label class="form-label">Keterangan</label>
                  <textarea 
                    class="form-control" 
                    v-model="formData.keterangan"
                    rows="2"
                    placeholder="Opsional: catatan pembayaran"
                  ></textarea>
                </div>

                <!-- Submit -->
                <div class="d-grid gap-2">
                  <button 
                    type="submit" 
                    class="btn btn-primary btn-lg"
                    :disabled="submitting || !formData.total_bayar || formData.total_bayar <= 0"
                  >
                    <span v-if="submitting">
                      <span class="spinner-border spinner-border-sm me-2"></span>
                      Memproses...
                    </span>
                    <span v-else>
                      <i class="bi bi-check-circle me-2"></i>
                      Proses Pembayaran {{ formatCurrency(formData.total_bayar) }}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Summary Panel -->
      <div class="col-md-4">
        <!-- Info Tagihan -->
        <div class="card mb-3" v-if="currentTagihan">
          <div class="card-header bg-light">
            <h6 class="mb-0">Detail Tagihan</h6>
          </div>
          <div class="card-body">
            <table class="table table-sm table-borderless mb-0">
              <tr>
                <td>Bulan:</td>
                <td class="text-end"><strong>{{ formatBulan(currentTagihan.bulan) }}</strong></td>
              </tr>
              <tr>
                <td>Total Tagihan:</td>
                <td class="text-end">{{ formatCurrency(currentTagihan.total_tagihan) }}</td>
              </tr>
              <tr>
                <td>Sudah Dibayar:</td>
                <td class="text-end text-success">{{ formatCurrency(currentTagihan.total_dibayar) }}</td>
              </tr>
              <tr class="border-top">
                <td><strong>Sisa Tagihan:</strong></td>
                <td class="text-end"><strong class="text-danger">{{ formatCurrency(currentTagihan.sisa_tagihan) }}</strong></td>
              </tr>
            </table>
          </div>
        </div>

        <!-- Breakdown Pos -->
        <div class="card" v-if="tagihanDetail.length > 0">
          <div class="card-header bg-light">
            <h6 class="mb-0">Breakdown Per Pos</h6>
          </div>
          <div class="card-body p-0">
            <table class="table table-sm mb-0">
              <thead class="table-light">
                <tr>
                  <th>Pos</th>
                  <th class="text-end">Nominal</th>
                  <th class="text-end">Sisa</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="detail in tagihanDetail" :key="detail.id">
                  <td>
                    <small>{{ detail.pos?.nama }}</small>
                  </td>
                  <td class="text-end">
                    <small>{{ formatCurrency(detail.nominal) }}</small>
                  </td>
                  <td class="text-end">
                    <small :class="detail.nominal - detail.dibayar > 0 ? 'text-danger' : 'text-success'">
                      {{ formatCurrency(detail.nominal - detail.dibayar) }}
                    </small>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Riwayat Pembayaran -->
    <div class="card">
      <div class="card-header bg-light d-flex justify-content-between align-items-center">
        <h6 class="mb-0">Riwayat Pembayaran</h6>
        <div class="d-flex gap-2">
          <select class="form-select form-select-sm" v-model="filterSantri" style="width: 200px">
            <option value="">Semua Santri</option>
            <option v-for="santri in santriList" :key="santri.id" :value="santri.id">
              {{ santri.nama }}
            </option>
          </select>
          <button class="btn btn-sm btn-outline-secondary" @click="loadRiwayat">
            <i class="bi bi-arrow-clockwise"></i>
          </button>
        </div>
      </div>
      <div class="card-body">
        <div v-if="loadingRiwayat" class="text-center py-4">
          <div class="spinner-border spinner-border-sm me-2"></div>
          Memuat data...
        </div>
        <div v-else-if="filteredRiwayat.length === 0" class="text-center py-4 text-muted">
          Belum ada riwayat pembayaran
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover">
            <thead class="table-light">
              <tr>
                <th style="width: 50px">No</th>
                <th>Tanggal</th>
                <th>Santri</th>
                <th>Bulan Tagihan</th>
                <th>Metode</th>
                <th class="text-end">Nominal</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(bayar, index) in filteredRiwayat" :key="bayar.id">
                <td>{{ index + 1 }}</td>
                <td>{{ formatDateTime(bayar.tanggal) }}</td>
                <td>{{ bayar.santri?.nama }}</td>
                <td>{{ bayar.tagihan ? formatBulan(bayar.tagihan.bulan) : '-' }}</td>
                <td>
                  <span class="badge" :class="bayar.metode === 'CASH' ? 'bg-success' : 'bg-info'">
                    {{ bayar.metode }}
                  </span>
                </td>
                <td class="text-end"><strong>{{ formatCurrency(bayar.total_bayar) }}</strong></td>
                <td><small>{{ bayar.keterangan || '-' }}</small></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../api/supabase'
import { useToast } from '../composables/useToast'
import { useAuthStore } from '../stores/auth'

const { show: showToast } = useToast()
const authStore = useAuthStore()

const santriList = ref([])
const tagihanList = ref([])
const tagihanDetail = ref([])
const pembayaranList = ref([])
const selectedSantriId = ref('')
const selectedTagihanId = ref('')
const submitting = ref(false)
const loadingRiwayat = ref(false)
const filterSantri = ref('')

const formData = ref({
  tanggal: '',
  metode: 'CASH',
  total_bayar: 0,
  keterangan: ''
})

const currentTagihan = computed(() => {
  return tagihanList.value.find(t => t.id === selectedTagihanId.value)
})

const filteredRiwayat = computed(() => {
  if (!filterSantri.value) return pembayaranList.value
  return pembayaranList.value.filter(p => p.santri_id === filterSantri.value)
})

onMounted(() => {
  // Set default datetime
  const now = new Date()
  formData.value.tanggal = now.toISOString().slice(0, 16)
  
  loadSantri()
  loadRiwayat()
})

async function loadSantri() {
  try {
    const { data, error } = await supabase
      .from('santri')
      .select(`
        id,
        nama,
        angkatan:angkatan_id (id, tahun)
      `)
      .eq('status', 'AKTIF')
      .order('nama')

    if (error) throw error
    santriList.value = data || []
  } catch (error) {
    console.error('Error loading santri:', error)
  }
}

async function loadTagihanSantri() {
  if (!selectedSantriId.value) {
    tagihanList.value = []
    return
  }
  
  try {
    const { data, error } = await supabase
      .from('tagihan')
      .select('*')
      .eq('santri_id', selectedSantriId.value)
      .neq('status', 'LUNAS')
      .order('bulan', { ascending: false })

    if (error) throw error
    tagihanList.value = data || []
    
    if (tagihanList.value.length === 0) {
      showToast('Tidak ada tagihan untuk santri ini', 'info')
    }
  } catch (error) {
    console.error('Error loading tagihan:', error)
    showToast('Gagal memuat tagihan', 'error')
  }
}

async function loadTagihanDetail() {
  if (!selectedTagihanId.value) {
    tagihanDetail.value = []
    return
  }
  
  try {
    const { data, error } = await supabase
      .from('tagihan_detail')
      .select(`
        *,
        pos:pos_id (id, nama)
      `)
      .eq('tagihan_id', selectedTagihanId.value)
      .order('id')

    if (error) throw error
    tagihanDetail.value = data || []
  } catch (error) {
    console.error('Error loading tagihan detail:', error)
  }
}

async function submitPembayaran() {
  if (!selectedSantriId.value || !selectedTagihanId.value) {
    showToast('Pilih santri dan tagihan', 'warning')
    return
  }
  
  if (!formData.value.total_bayar || formData.value.total_bayar <= 0) {
    showToast('Nominal pembayaran harus lebih dari 0', 'warning')
    return
  }
  
  if (formData.value.total_bayar > currentTagihan.value.sisa_tagihan) {
    showToast('Nominal pembayaran melebihi sisa tagihan', 'warning')
    return
  }
  
  submitting.value = true
  try {
    // Insert pembayaran
    const { data: pembayaran, error: bayarError } = await supabase
      .from('pembayaran')
      .insert({
        santri_id: selectedSantriId.value,
        tagihan_id: selectedTagihanId.value,
        tanggal: formData.value.tanggal,
        metode: formData.value.metode,
        keterangan: formData.value.keterangan || null,
        total_bayar: formData.value.total_bayar,
        created_by: authStore.userData?.id
      })
      .select()
      .single()

    if (bayarError) throw bayarError

    // Split pembayaran ke setiap pos (proporsional)
    const details = tagihanDetail.value.map(detail => {
      const sisaDetail = detail.nominal - detail.dibayar
      const proporsi = sisaDetail / currentTagihan.value.sisa_tagihan
      const nominalBayar = Math.round(formData.value.total_bayar * proporsi)
      
      return {
        pembayaran_id: pembayaran.id,
        pos_id: detail.pos_id,
        tagihan_detail_id: detail.id,
        nominal: nominalBayar
      }
    })

    // Adjust rounding error pada item terakhir
    const totalSplit = details.reduce((sum, d) => sum + d.nominal, 0)
    const diff = formData.value.total_bayar - totalSplit
    if (diff !== 0 && details.length > 0) {
      details[details.length - 1].nominal += diff
    }

    const { error: detailError } = await supabase
      .from('pembayaran_detail')
      .insert(details)

    if (detailError) throw detailError

    showToast('Pembayaran berhasil dicatat', 'success')
    
    // Reset form
    selectedSantriId.value = ''
    selectedTagihanId.value = ''
    tagihanList.value = []
    tagihanDetail.value = []
    formData.value.total_bayar = 0
    formData.value.keterangan = ''
    
    loadRiwayat()
  } catch (error) {
    console.error('Error saving pembayaran:', error)
    showToast(error.message || 'Gagal menyimpan pembayaran', 'error')
  } finally {
    submitting.value = false
  }
}

async function loadRiwayat() {
  loadingRiwayat.value = true
  try {
    const { data, error } = await supabase
      .from('pembayaran')
      .select(`
        *,
        santri:santri_id (id, nama),
        tagihan:tagihan_id (id, bulan)
      `)
      .order('tanggal', { ascending: false })
      .limit(50)

    if (error) throw error
    pembayaranList.value = data || []
  } catch (error) {
    console.error('Error loading riwayat:', error)
  } finally {
    loadingRiwayat.value = false
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
}

function formatBulan(yyyymmdd) {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ]
  const [year, month] = yyyymmdd.split('-')
  return `${months[parseInt(month) - 1]} ${year}`
}

function formatDateTime(datetime) {
  return new Date(datetime).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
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
.table-borderless td {
  padding: 0.3rem 0.5rem;
}
</style>

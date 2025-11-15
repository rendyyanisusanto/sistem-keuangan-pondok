<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Pengeluaran</h4>
        <p class="text-muted mb-0">Catat pengeluaran operasional pondok</p>
      </div>
      <button class="btn btn-danger" @click="openModal('create')">
        <i class="bi bi-plus-lg me-2"></i>Tambah Pengeluaran
      </button>
    </div>

    <!-- Filter -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Dari Tanggal</label>
            <input type="date" class="form-control" v-model="filterDari">
          </div>
          <div class="col-md-3">
            <label class="form-label">Sampai Tanggal</label>
            <input type="date" class="form-control" v-model="filterSampai">
          </div>
          <div class="col-md-3">
            <label class="form-label">Pos Keuangan</label>
            <select class="form-select" v-model="filterPos">
              <option value="">Semua Pos</option>
              <option v-for="pos in posListPengeluaran" :key="pos.id" :value="pos.id">
                {{ pos.nama }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">&nbsp;</label>
            <button class="btn btn-primary w-100" @click="loadData">
              <i class="bi bi-search me-2"></i>Filter
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Summary -->
    <div class="row mb-4">
      <div class="col-md-4">
        <div class="card bg-danger text-white">
          <div class="card-body">
            <h6>Total Pengeluaran</h6>
            <h3>{{ formatCurrency(totalPengeluaran) }}</h3>
          </div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="card-body">
        <div v-if="loading" class="text-center py-4">
          <div class="spinner-border spinner-border-sm me-2"></div>
          Memuat data...
        </div>
        <div v-else-if="pengeluaranList.length === 0" class="text-center py-4 text-muted">
          Belum ada data pengeluaran
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover">
            <thead class="table-light">
              <tr>
                <th style="width: 50px">No</th>
                <th>Tanggal</th>
                <th>Pos Keuangan</th>
                <th>Keterangan</th>
                <th>Dibayar Oleh</th>
                <th>Metode</th>
                <th class="text-end">Nominal</th>
                <th style="width: 120px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in pengeluaranList" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>{{ formatDateTime(item.tanggal) }}</td>
                <td>
                  <span class="badge bg-secondary">{{ item.pos?.nama }}</span>
                  <br v-if="item.pos?.parent">
                  <small class="text-muted" v-if="item.pos?.parent">{{ item.pos.parent.nama }}</small>
                </td>
                <td>{{ item.keterangan || '-' }}</td>
                <td>{{ item.dibayar_oleh || '-' }}</td>
                <td>
                  <span class="badge" :class="item.metode === 'CASH' ? 'bg-success' : 'bg-primary'">
                    {{ item.metode }}
                  </span>
                </td>
                <td class="text-end"><strong class="text-danger">{{ formatCurrency(item.nominal) }}</strong></td>
                <td>
                  <button class="btn btn-sm btn-outline-primary me-1" @click="openModal('edit', item)">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button class="btn btn-sm btn-outline-danger" @click="deleteItem(item)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal fade" id="pengeluaranModal" tabindex="-1" data-bs-backdrop="static">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ modalMode === 'create' ? 'Tambah' : 'Edit' }} Pengeluaran</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label class="form-label">Tanggal <span class="text-danger">*</span></label>
                <input type="datetime-local" class="form-control" v-model="formData.tanggal" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Pos Keuangan <span class="text-danger">*</span></label>
                <select class="form-select" v-model="formData.pos_id" required>
                  <option value="">Pilih Pos Pengeluaran</option>
                  <optgroup v-for="parent in posGrouped" :key="parent.id" :label="parent.nama">
                    <option 
                      v-for="child in parent.children" 
                      :key="child.id" 
                      :value="child.id"
                    >
                      {{ child.nama }}
                    </option>
                  </optgroup>
                </select>
                <small class="text-muted">Pilih kategori pengeluaran (sub-pos)</small>
              </div>
              <div class="mb-3">
                <label class="form-label">Nominal <span class="text-danger">*</span></label>
                <div class="input-group">
                  <span class="input-group-text">Rp</span>
                  <input type="number" class="form-control text-end" v-model.number="formData.nominal" min="0" step="1000" required>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Dibayar Oleh</label>
                <input type="text" class="form-control" v-model="formData.dibayar_oleh" placeholder="Nama orang yang mengeluarkan">
              </div>
              <div class="mb-3">
                <label class="form-label">Metode</label>
                <div>
                  <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" value="CASH" v-model="formData.metode" id="cashOut">
                    <label class="form-check-label" for="cashOut">Cash</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" value="TRANSFER" v-model="formData.metode" id="transferOut">
                    <label class="form-check-label" for="transferOut">Transfer</label>
                  </div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Keterangan</label>
                <textarea class="form-control" v-model="formData.keterangan" rows="2" placeholder="Detail pengeluaran"></textarea>
              </div>
              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
                <button type="submit" class="btn btn-danger" :disabled="submitting">
                  <span v-if="submitting">
                    <span class="spinner-border spinner-border-sm me-2"></span>Menyimpan...
                  </span>
                  <span v-else>
                    <i class="bi bi-check-lg me-2"></i>Simpan
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import { supabase } from '../api/supabase'
import { useToast } from '../composables/useToast'
import { useAuthStore } from '../stores/auth'

const { show: showToast } = useToast()
const authStore = useAuthStore()

const pengeluaranList = ref([])
const posList = ref([])
const loading = ref(false)
const submitting = ref(false)
const modalMode = ref('create')
const modalInstance = ref(null)
const filterDari = ref('')
const filterSampai = ref('')
const filterPos = ref('')

const formData = ref({
  tanggal: '',
  pos_id: '',
  nominal: 0,
  dibayar_oleh: '',
  metode: 'CASH',
  keterangan: ''
})

const posListPengeluaran = computed(() => {
  return posList.value.filter(pos => pos.tipe === 'PENGELUARAN' && pos.status === 'AKTIF')
})

const posGrouped = computed(() => {
  // Group pos pengeluaran berdasarkan parent_id
  // Parent adalah pos PEMASUKAN, children adalah pos PENGELUARAN
  const grouped = {}
  
  posListPengeluaran.value.forEach(pos => {
    if (pos.parent_id) {
      if (!grouped[pos.parent_id]) {
        // Cari parent dari posList
        const parent = posList.value.find(p => p.id === pos.parent_id)
        grouped[pos.parent_id] = {
          id: pos.parent_id,
          nama: parent ? parent.nama : 'Lainnya',
          children: []
        }
      }
      grouped[pos.parent_id].children.push(pos)
    }
  })
  
  return Object.values(grouped)
})

const totalPengeluaran = computed(() => {
  return pengeluaranList.value.reduce((sum, item) => sum + parseFloat(item.nominal || 0), 0)
})

onMounted(() => {
  const now = new Date()
  formData.value.tanggal = now.toISOString().slice(0, 16)
  filterDari.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
  filterSampai.value = now.toISOString().slice(0, 10)
  
  loadPos()
  loadData()
  const modalEl = document.getElementById('pengeluaranModal')
  if (modalEl) modalInstance.value = new Modal(modalEl)
})

async function loadPos() {
  try {
    const { data, error } = await supabase
      .from('pos_keuangan')
      .select('*')
      .order('nama')

    if (error) throw error
    posList.value = data || []
  } catch (error) {
    console.error('Error loading pos:', error)
  }
}

async function loadData() {
  loading.value = true
  try {
    let query = supabase
      .from('pengeluaran')
      .select(`
        *,
        pos:pos_id (
          id, 
          nama, 
          parent_id,
          parent:parent_id (id, nama)
        )
      `)
      .order('tanggal', { ascending: false })

    if (filterDari.value) {
      query = query.gte('tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      query = query.lte('tanggal', filterSampai.value + 'T23:59:59')
    }
    if (filterPos.value) {
      query = query.eq('pos_id', filterPos.value)
    }

    const { data, error } = await query
    if (error) throw error
    pengeluaranList.value = data || []
  } catch (error) {
    console.error('Error loading pengeluaran:', error)
    showToast('Gagal memuat data', 'error')
  } finally {
    loading.value = false
  }
}

function openModal(mode, item = null) {
  modalMode.value = mode
  if (mode === 'create') {
    formData.value = {
      tanggal: new Date().toISOString().slice(0, 16),
      pos_id: '',
      nominal: 0,
      dibayar_oleh: '',
      metode: 'CASH',
      keterangan: ''
    }
  } else {
    formData.value = { 
      ...item, 
      tanggal: item.tanggal.slice(0, 16),
      pos_id: item.pos?.id || item.pos_id
    }
  }
  modalInstance.value?.show()
}

function closeModal() {
  modalInstance.value?.hide()
}

async function submitForm() {
  submitting.value = true
  try {
    const data = {
      tanggal: formData.value.tanggal,
      pos_id: formData.value.pos_id,
      nominal: formData.value.nominal,
      dibayar_oleh: formData.value.dibayar_oleh || null,
      metode: formData.value.metode,
      keterangan: formData.value.keterangan || null,
      created_by: authStore.userData?.id
    }

    if (modalMode.value === 'create') {
      const { error } = await supabase.from('pengeluaran').insert([data])
      if (error) throw error
      showToast('Pengeluaran berhasil ditambahkan', 'success')
    } else {
      const { error } = await supabase.from('pengeluaran').update(data).eq('id', formData.value.id)
      if (error) throw error
      showToast('Pengeluaran berhasil diperbarui', 'success')
    }

    closeModal()
    loadData()
  } catch (error) {
    console.error('Error saving:', error)
    showToast(error.message || 'Gagal menyimpan data', 'error')
  } finally {
    submitting.value = false
  }
}

async function deleteItem(item) {
  if (!confirm(`Yakin ingin menghapus pengeluaran ini?`)) return

  try {
    const { error } = await supabase.from('pengeluaran').delete().eq('id', item.id)
    if (error) throw error
    showToast('Pengeluaran berhasil dihapus', 'success')
    loadData()
  } catch (error) {
    console.error('Error deleting:', error)
    showToast(error.message || 'Gagal menghapus', 'error')
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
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
</script>

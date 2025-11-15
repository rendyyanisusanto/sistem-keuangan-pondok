<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Pemasukan Lain</h4>
        <p class="text-muted mb-0">Catat pemasukan selain SPP (Shodaqoh, Bantuan, Donasi, dll)</p>
      </div>
      <button class="btn btn-success" @click="openModal('create')">
        <i class="bi bi-plus-lg me-2"></i>Tambah Pemasukan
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
            <label class="form-label">Kategori</label>
            <input type="text" class="form-control" v-model="filterKategori" placeholder="Cari kategori...">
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
        <div class="card bg-success text-white">
          <div class="card-body">
            <h6>Total Pemasukan Lain</h6>
            <h3>{{ formatCurrency(totalPemasukan) }}</h3>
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
        <div v-else-if="pemasukanList.length === 0" class="text-center py-4 text-muted">
          Belum ada data pemasukan lain
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover">
            <thead class="table-light">
              <tr>
                <th style="width: 50px">No</th>
                <th>Tanggal</th>
                <th>Kategori</th>
                <th>Keterangan</th>
                <th>Metode</th>
                <th class="text-end">Nominal</th>
                <th style="width: 120px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in pemasukanList" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>{{ formatDateTime(item.tanggal) }}</td>
                <td><span class="badge bg-info">{{ item.kategori }}</span></td>
                <td>{{ item.keterangan || '-' }}</td>
                <td>
                  <span class="badge" :class="item.metode === 'CASH' ? 'bg-success' : 'bg-primary'">
                    {{ item.metode }}
                  </span>
                </td>
                <td class="text-end"><strong class="text-success">{{ formatCurrency(item.nominal) }}</strong></td>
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
    <div class="modal fade" id="pemasukanModal" tabindex="-1" data-bs-backdrop="static">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ modalMode === 'create' ? 'Tambah' : 'Edit' }} Pemasukan Lain</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label class="form-label">Tanggal <span class="text-danger">*</span></label>
                <input type="datetime-local" class="form-control" v-model="formData.tanggal" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Kategori <span class="text-danger">*</span></label>
                <input type="text" class="form-control" v-model="formData.kategori" required placeholder="Contoh: Shodaqoh, Bantuan, Donasi">
              </div>
              <div class="mb-3">
                <label class="form-label">Nominal <span class="text-danger">*</span></label>
                <div class="input-group">
                  <span class="input-group-text">Rp</span>
                  <input type="number" class="form-control text-end" v-model.number="formData.nominal" min="0" step="1000" required>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Metode</label>
                <div>
                  <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" value="CASH" v-model="formData.metode" id="cash">
                    <label class="form-check-label" for="cash">Cash</label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" value="TRANSFER" v-model="formData.metode" id="transfer">
                    <label class="form-check-label" for="transfer">Transfer</label>
                  </div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Keterangan</label>
                <textarea class="form-control" v-model="formData.keterangan" rows="2"></textarea>
              </div>
              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
                <button type="submit" class="btn btn-success" :disabled="submitting">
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

const pemasukanList = ref([])
const loading = ref(false)
const submitting = ref(false)
const modalMode = ref('create')
const modalInstance = ref(null)
const filterDari = ref('')
const filterSampai = ref('')
const filterKategori = ref('')

const formData = ref({
  tanggal: '',
  kategori: '',
  nominal: 0,
  metode: 'CASH',
  keterangan: ''
})

const totalPemasukan = computed(() => {
  return pemasukanList.value.reduce((sum, item) => sum + parseFloat(item.nominal || 0), 0)
})

onMounted(() => {
  const now = new Date()
  formData.value.tanggal = now.toISOString().slice(0, 16)
  filterDari.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
  filterSampai.value = now.toISOString().slice(0, 10)
  
  loadData()
  const modalEl = document.getElementById('pemasukanModal')
  if (modalEl) modalInstance.value = new Modal(modalEl)
})

async function loadData() {
  loading.value = true
  try {
    let query = supabase
      .from('pemasukan_lain')
      .select('*')
      .order('tanggal', { ascending: false })

    if (filterDari.value) {
      query = query.gte('tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      query = query.lte('tanggal', filterSampai.value + 'T23:59:59')
    }
    if (filterKategori.value) {
      query = query.ilike('kategori', `%${filterKategori.value}%`)
    }

    const { data, error } = await query
    if (error) throw error
    pemasukanList.value = data || []
  } catch (error) {
    console.error('Error loading pemasukan:', error)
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
      kategori: '',
      nominal: 0,
      metode: 'CASH',
      keterangan: ''
    }
  } else {
    formData.value = { ...item, tanggal: item.tanggal.slice(0, 16) }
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
      kategori: formData.value.kategori,
      nominal: formData.value.nominal,
      metode: formData.value.metode,
      keterangan: formData.value.keterangan || null,
      created_by: authStore.userData?.id
    }

    if (modalMode.value === 'create') {
      const { error } = await supabase.from('pemasukan_lain').insert([data])
      if (error) throw error
      showToast('Pemasukan berhasil ditambahkan', 'success')
    } else {
      const { error } = await supabase.from('pemasukan_lain').update(data).eq('id', formData.value.id)
      if (error) throw error
      showToast('Pemasukan berhasil diperbarui', 'success')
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
  if (!confirm(`Yakin ingin menghapus pemasukan ${item.kategori}?`)) return

  try {
    const { error } = await supabase.from('pemasukan_lain').delete().eq('id', item.id)
    if (error) throw error
    showToast('Pemasukan berhasil dihapus', 'success')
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

<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Komponen SPP</h4>
        <p class="text-muted mb-0">Kelola komponen pembayaran SPP</p>
      </div>
      <button class="btn btn-primary" @click="openModal('create')">
        <i class="bi bi-plus-lg me-2"></i>Tambah Komponen
      </button>
    </div>

    <!-- Search & Filter -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <input 
              type="text" 
              class="form-control" 
              placeholder="Cari komponen..."
              v-model="searchQuery"
            >
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="filterPos">
              <option value="">Semua Pos Keuangan</option>
              <option v-for="pos in posList" :key="pos.id" :value="pos.id">
                {{ pos.nama }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="filterStatus">
              <option value="">Semua Status</option>
              <option value="AKTIF">Aktif</option>
              <option value="NONAKTIF">Non-Aktif</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-hover align-middle">
            <thead class="table-light">
              <tr>
                <th style="width: 60px">No</th>
                <th>Pos Keuangan</th>
                <th style="width: 150px">Nominal</th>
                <th>Keterangan</th>
                <th style="width: 100px">Status</th>
                <th style="width: 120px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="6" class="text-center py-4">
                  <div class="spinner-border spinner-border-sm me-2"></div>
                  Memuat data...
                </td>
              </tr>
              <tr v-else-if="filteredKomponen.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">
                  Tidak ada data komponen SPP
                </td>
              </tr>
              <tr v-else v-for="(komponen, index) in filteredKomponen" :key="komponen.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <i 
                    :class="komponen.pos?.tipe === 'PEMASUKAN' ? 'bi-arrow-down-circle text-success' : 'bi-arrow-up-circle text-danger'"
                    class="me-2"
                  ></i>
                  <strong>{{ komponen.pos?.nama || '-' }}</strong>
                </td>
                <td class="text-end">
                  <strong class="text-primary">{{ formatCurrency(komponen.nominal) }}</strong>
                </td>
                <td>{{ komponen.keterangan || '-' }}</td>
                <td>
                  <span 
                    class="badge" 
                    :class="komponen.status === 'AKTIF' ? 'bg-success' : 'bg-secondary'"
                  >
                    {{ komponen.status }}
                  </span>
                </td>
                <td>
                  <button 
                    class="btn btn-sm btn-outline-primary me-1" 
                    @click="openModal('edit', komponen)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button 
                    class="btn btn-sm btn-outline-danger" 
                    @click="deleteKomponen(komponen)"
                    title="Hapus"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
            <tfoot v-if="filteredKomponen.length > 0" class="table-light">
              <tr>
                <th colspan="2" class="text-end">Total:</th>
                <th class="text-end text-primary">{{ formatCurrency(totalNominal) }}</th>
                <th colspan="3"></th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Form -->
    <div 
      class="modal fade" 
      id="komponenModal" 
      tabindex="-1" 
      data-bs-backdrop="static"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ modalMode === 'create' ? 'Tambah' : 'Edit' }} Komponen SPP
            </h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="closeModal"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label class="form-label">Pos Keuangan <span class="text-danger">*</span></label>
                <select 
                  class="form-select" 
                  v-model="formData.pos_id"
                  required
                >
                  <option value="">Pilih Pos Keuangan</option>
                  <option v-for="pos in posListAktif" :key="pos.id" :value="pos.id">
                    {{ pos.nama }} ({{ pos.tipe }})
                  </option>
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label">Nominal <span class="text-danger">*</span></label>
                <div class="input-group">
                  <span class="input-group-text">Rp</span>
                  <input 
                    type="number" 
                    class="form-control text-end" 
                    v-model.number="formData.nominal"
                    min="0"
                    step="1000"
                    required
                    placeholder="0"
                  >
                </div>
                <small class="text-muted">Preview: {{ formatCurrency(formData.nominal || 0) }}</small>
              </div>

              <div class="mb-3">
                <label class="form-label">Keterangan</label>
                <textarea 
                  class="form-control" 
                  v-model="formData.keterangan"
                  rows="2"
                  placeholder="Opsional: Deskripsi komponen"
                ></textarea>
              </div>

              <div class="mb-3">
                <label class="form-label">Status <span class="text-danger">*</span></label>
                <select class="form-select" v-model="formData.status" required>
                  <option value="AKTIF">Aktif</option>
                  <option value="NONAKTIF">Non-Aktif</option>
                </select>
              </div>

              <div class="d-flex justify-content-end gap-2">
                <button 
                  type="button" 
                  class="btn btn-secondary" 
                  @click="closeModal"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  class="btn btn-primary"
                  :disabled="submitting"
                >
                  <span v-if="submitting">
                    <span class="spinner-border spinner-border-sm me-2"></span>
                    Menyimpan...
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

const { show: showToast } = useToast()

const komponenList = ref([])
const posList = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const filterPos = ref('')
const filterStatus = ref('')
const modalMode = ref('create')
const modalInstance = ref(null)

const formData = ref({
  pos_id: '',
  nominal: 0,
  keterangan: '',
  status: 'AKTIF'
})

const posListAktif = computed(() => {
  return posList.value.filter(pos => pos.status === 'AKTIF')
})

const filteredKomponen = computed(() => {
  let result = komponenList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(komponen => 
      (komponen.pos?.nama && komponen.pos.nama.toLowerCase().includes(query)) ||
      (komponen.keterangan && komponen.keterangan.toLowerCase().includes(query))
    )
  }

  if (filterPos.value) {
    result = result.filter(komponen => komponen.pos_id === filterPos.value)
  }

  if (filterStatus.value) {
    result = result.filter(komponen => komponen.status === filterStatus.value)
  }

  return result
})

const totalNominal = computed(() => {
  return filteredKomponen.value.reduce((sum, komponen) => {
    return sum + (parseFloat(komponen.nominal) || 0)
  }, 0)
})

onMounted(() => {
  loadPos()
  loadKomponen()
  const modalEl = document.getElementById('komponenModal')
  if (modalEl) {
    modalInstance.value = new Modal(modalEl)
  }
})

async function loadPos() {
  try {
    const { data, error } = await supabase
      .from('pos_keuangan')
      .select('*')
      .order('nama', { ascending: true })

    if (error) throw error
    posList.value = data || []
  } catch (error) {
    console.error('Error loading pos:', error)
  }
}

async function loadKomponen() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('komponen_spp')
      .select(`
        *,
        pos:pos_id (id, nama, tipe, status)
      `)
      .order('id', { ascending: true })

    if (error) throw error
    komponenList.value = data || []
  } catch (error) {
    console.error('Error loading komponen:', error)
    showToast('Gagal memuat data komponen SPP', 'error')
  } finally {
    loading.value = false
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
}

function openModal(mode, komponen = null) {
  modalMode.value = mode
  if (mode === 'create') {
    formData.value = {
      pos_id: '',
      nominal: 0,
      keterangan: '',
      status: 'AKTIF'
    }
  } else {
    formData.value = { 
      ...komponen,
      pos_id: komponen.pos?.id || komponen.pos_id
    }
  }
  modalInstance.value?.show()
}

function closeModal() {
  modalInstance.value?.hide()
}

async function submitForm() {
  if (!formData.value.pos_id || !formData.value.nominal) {
    showToast('Pos Keuangan dan Nominal harus diisi', 'warning')
    return
  }

  if (formData.value.nominal <= 0) {
    showToast('Nominal harus lebih dari 0', 'warning')
    return
  }

  submitting.value = true
  try {
    const komponenData = {
      pos_id: formData.value.pos_id,
      nominal: formData.value.nominal,
      keterangan: formData.value.keterangan || null,
      status: formData.value.status
    }

    if (modalMode.value === 'create') {
      const { error } = await supabase
        .from('komponen_spp')
        .insert([komponenData])

      if (error) throw error
      showToast('Komponen SPP berhasil ditambahkan', 'success')
    } else {
      const { error } = await supabase
        .from('komponen_spp')
        .update(komponenData)
        .eq('id', formData.value.id)

      if (error) throw error
      showToast('Komponen SPP berhasil diperbarui', 'success')
    }

    closeModal()
    loadKomponen()
  } catch (error) {
    console.error('Error saving komponen:', error)
    showToast(error.message || 'Gagal menyimpan data', 'error')
  } finally {
    submitting.value = false
  }
}

async function deleteKomponen(komponen) {
  if (!confirm(`Yakin ingin menghapus komponen ini?`)) return

  try {
    const { error } = await supabase
      .from('komponen_spp')
      .delete()
      .eq('id', komponen.id)

    if (error) throw error

    showToast('Komponen SPP berhasil dihapus', 'success')
    loadKomponen()
  } catch (error) {
    console.error('Error deleting komponen:', error)
    showToast(error.message || 'Gagal menghapus komponen', 'error')
  }
}
</script>

<style scoped>
.btn-outline-primary:hover,
.btn-outline-danger:hover {
  transform: translateY(-1px);
}
</style>

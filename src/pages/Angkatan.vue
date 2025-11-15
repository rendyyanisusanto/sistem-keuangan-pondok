<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Data Angkatan</h4>
        <p class="text-muted mb-0">Kelola data angkatan santri</p>
      </div>
      <button class="btn btn-primary" @click="openModal('create')">
        <i class="bi bi-plus-lg me-2"></i>Tambah Angkatan
      </button>
    </div>

    <!-- Search -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row">
          <div class="col-md-6">
            <input 
              type="text" 
              class="form-control" 
              placeholder="Cari berdasarkan tahun atau keterangan..."
              v-model="searchQuery"
            >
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
                <th style="width: 80px">No</th>
                <th>Tahun</th>
                <th>Keterangan</th>
                <th style="width: 150px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="4" class="text-center py-4">
                  <div class="spinner-border spinner-border-sm me-2" role="status"></div>
                  Memuat data...
                </td>
              </tr>
              <tr v-else-if="filteredAngkatan.length === 0">
                <td colspan="4" class="text-center py-4 text-muted">
                  Tidak ada data angkatan
                </td>
              </tr>
              <tr v-else v-for="(angkatan, index) in filteredAngkatan" :key="angkatan.id">
                <td>{{ index + 1 }}</td>
                <td><strong>{{ angkatan.tahun }}</strong></td>
                <td>{{ angkatan.keterangan || '-' }}</td>
                <td>
                  <button 
                    class="btn btn-sm btn-outline-primary me-1" 
                    @click="openModal('edit', angkatan)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button 
                    class="btn btn-sm btn-outline-danger" 
                    @click="deleteAngkatan(angkatan)"
                    title="Hapus"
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

    <!-- Modal Form -->
    <div 
      class="modal fade" 
      id="angkatanModal" 
      tabindex="-1" 
      data-bs-backdrop="static"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ modalMode === 'create' ? 'Tambah' : 'Edit' }} Angkatan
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
                <label class="form-label">Tahun <span class="text-danger">*</span></label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="formData.tahun"
                  :min="2000"
                  :max="2100"
                  required
                  placeholder="Contoh: 2024"
                >
              </div>

              <div class="mb-3">
                <label class="form-label">Keterangan</label>
                <textarea 
                  class="form-control" 
                  v-model="formData.keterangan"
                  rows="3"
                  placeholder="Contoh: Angkatan 2024/2025"
                ></textarea>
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

const angkatanList = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const modalMode = ref('create')
const modalInstance = ref(null)

const formData = ref({
  tahun: new Date().getFullYear(),
  keterangan: ''
})

const filteredAngkatan = computed(() => {
  if (!searchQuery.value) return angkatanList.value
  
  const query = searchQuery.value.toLowerCase()
  return angkatanList.value.filter(angkatan => 
    angkatan.tahun.toString().includes(query) ||
    (angkatan.keterangan && angkatan.keterangan.toLowerCase().includes(query))
  )
})

onMounted(() => {
  loadAngkatan()
  const modalEl = document.getElementById('angkatanModal')
  if (modalEl) {
    modalInstance.value = new Modal(modalEl)
  }
})

async function loadAngkatan() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('angkatan')
      .select('*')
      .order('tahun', { ascending: false })

    if (error) throw error
    angkatanList.value = data || []
  } catch (error) {
    console.error('Error loading angkatan:', error)
    showToast('Gagal memuat data angkatan', 'error')
  } finally {
    loading.value = false
  }
}

function openModal(mode, angkatan = null) {
  modalMode.value = mode
  if (mode === 'create') {
    formData.value = {
      tahun: new Date().getFullYear(),
      keterangan: ''
    }
  } else {
    formData.value = { ...angkatan }
  }
  modalInstance.value?.show()
}

function closeModal() {
  modalInstance.value?.hide()
}

async function submitForm() {
  if (!formData.value.tahun) {
    showToast('Tahun harus diisi', 'warning')
    return
  }

  submitting.value = true
  try {
    if (modalMode.value === 'create') {
      const { error } = await supabase
        .from('angkatan')
        .insert([{
          tahun: formData.value.tahun,
          keterangan: formData.value.keterangan || null
        }])

      if (error) throw error
      showToast('Angkatan berhasil ditambahkan', 'success')
    } else {
      const { error } = await supabase
        .from('angkatan')
        .update({
          tahun: formData.value.tahun,
          keterangan: formData.value.keterangan || null
        })
        .eq('id', formData.value.id)

      if (error) throw error
      showToast('Angkatan berhasil diperbarui', 'success')
    }

    closeModal()
    loadAngkatan()
  } catch (error) {
    console.error('Error saving angkatan:', error)
    showToast(error.message || 'Gagal menyimpan data', 'error')
  } finally {
    submitting.value = false
  }
}

async function deleteAngkatan(angkatan) {
  if (!confirm(`Yakin ingin menghapus angkatan ${angkatan.tahun}?`)) return

  try {
    // Check if angkatan is used by santri
    const { data: santriData, error: checkError } = await supabase
      .from('santri')
      .select('id')
      .eq('angkatan_id', angkatan.id)
      .limit(1)

    if (checkError) throw checkError

    if (santriData && santriData.length > 0) {
      showToast('Angkatan tidak dapat dihapus karena masih digunakan oleh santri', 'warning')
      return
    }

    const { error } = await supabase
      .from('angkatan')
      .delete()
      .eq('id', angkatan.id)

    if (error) throw error

    showToast('Angkatan berhasil dihapus', 'success')
    loadAngkatan()
  } catch (error) {
    console.error('Error deleting angkatan:', error)
    showToast(error.message || 'Gagal menghapus angkatan', 'error')
  }
}
</script>

<style scoped>
.btn-outline-primary:hover {
  transform: translateY(-1px);
}

.btn-outline-danger:hover {
  transform: translateY(-1px);
}
</style>

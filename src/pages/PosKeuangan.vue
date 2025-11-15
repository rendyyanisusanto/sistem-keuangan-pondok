<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Pos Keuangan</h4>
        <p class="text-muted mb-0">Kelola kategori pemasukan dan pengeluaran</p>
      </div>
      <button class="btn btn-primary" @click="openModal('create')">
        <i class="bi bi-plus-lg me-2"></i>Tambah Pos Keuangan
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
              placeholder="Cari nama pos..."
              v-model="searchQuery"
            >
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="filterTipe">
              <option value="">Semua Tipe</option>
              <option value="PEMASUKAN">Pemasukan</option>
              <option value="PENGELUARAN">Pengeluaran</option>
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

    <!-- Tree View -->
    <div class="card">
      <div class="card-body">
        <div v-if="loading" class="text-center py-4">
          <div class="spinner-border spinner-border-sm me-2"></div>
          Memuat data...
        </div>
        <div v-else-if="filteredPosTree.length === 0" class="text-center py-4 text-muted">
          Tidak ada data pos keuangan
        </div>
        <div v-else class="pos-tree">
          <PosItem 
            v-for="pos in filteredPosTree" 
            :key="pos.id"
            :pos="pos"
            @edit="openModal('edit', $event)"
            @delete="deletePos($event)"
          />
        </div>
      </div>
    </div>

    <!-- Modal Form -->
    <div 
      class="modal fade" 
      id="posModal" 
      tabindex="-1" 
      data-bs-backdrop="static"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ modalMode === 'create' ? 'Tambah' : 'Edit' }} Pos Keuangan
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
                <label class="form-label">Nama Pos <span class="text-danger">*</span></label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="formData.nama"
                  required
                  placeholder="Contoh: SPP, Uang Makan"
                >
              </div>

              <div class="mb-3">
                <label class="form-label">Tipe <span class="text-danger">*</span></label>
                <div>
                  <div class="form-check form-check-inline">
                    <input 
                      class="form-check-input" 
                      type="radio" 
                      id="tipePemasukan"
                      value="PEMASUKAN"
                      v-model="formData.tipe"
                    >
                    <label class="form-check-label" for="tipePemasukan">
                      <i class="bi bi-arrow-down-circle text-success me-1"></i>
                      Pemasukan
                    </label>
                  </div>
                  <div class="form-check form-check-inline">
                    <input 
                      class="form-check-input" 
                      type="radio" 
                      id="tipePengeluaran"
                      value="PENGELUARAN"
                      v-model="formData.tipe"
                    >
                    <label class="form-check-label" for="tipePengeluaran">
                      <i class="bi bi-arrow-up-circle text-danger me-1"></i>
                      Pengeluaran
                    </label>
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Parent / Induk</label>
                <select class="form-select" v-model="formData.parent_id">
                  <option value="">Tidak Ada (Root / Utama)</option>
                  <option 
                    v-for="pos in posListFlat.filter(p => p.id !== formData.id)" 
                    :key="pos.id" 
                    :value="pos.id"
                  >
                    {{ '— '.repeat(pos.level || 0) }}{{ pos.nama }}
                  </option>
                </select>
                <small class="text-muted">Kosongkan jika pos ini tidak memiliki induk</small>
              </div>

              <div class="mb-3">
                <label class="form-label">Keterangan</label>
                <textarea 
                  class="form-control" 
                  v-model="formData.keterangan"
                  rows="2"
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
import PosItem from '../components/PosItem.vue'

const { show: showToast } = useToast()

const posList = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const filterTipe = ref('')
const filterStatus = ref('')
const modalMode = ref('create')
const modalInstance = ref(null)

const formData = ref({
  nama: '',
  tipe: 'PEMASUKAN',
  parent_id: '',
  keterangan: '',
  status: 'AKTIF'
})

// Flatten tree for dropdown
const posListFlat = computed(() => {
  const flatten = (items, level = 0) => {
    let result = []
    items.forEach(item => {
      result.push({ ...item, level })
      if (item.children && item.children.length > 0) {
        result = result.concat(flatten(item.children, level + 1))
      }
    })
    return result
  }
  return flatten(buildTree(posList.value))
})

const filteredPosTree = computed(() => {
  let filtered = posList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(pos => pos.nama.toLowerCase().includes(query))
  }

  if (filterTipe.value) {
    filtered = filtered.filter(pos => pos.tipe === filterTipe.value)
  }

  if (filterStatus.value) {
    filtered = filtered.filter(pos => pos.status === filterStatus.value)
  }

  return buildTree(filtered)
})

function buildTree(items, parentId = null) {
  return items
    .filter(item => item.parent_id === parentId)
    .map(item => ({
      ...item,
      children: buildTree(items, item.id)
    }))
}

onMounted(() => {
  loadPos()
  const modalEl = document.getElementById('posModal')
  if (modalEl) {
    modalInstance.value = new Modal(modalEl)
  }
})

async function loadPos() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('pos_keuangan')
      .select('*')
      .order('nama', { ascending: true })

    if (error) throw error
    posList.value = data || []
  } catch (error) {
    console.error('Error loading pos:', error)
    showToast('Gagal memuat data pos keuangan', 'error')
  } finally {
    loading.value = false
  }
}

function openModal(mode, pos = null) {
  modalMode.value = mode
  if (mode === 'create') {
    formData.value = {
      nama: '',
      tipe: 'PEMASUKAN',
      parent_id: '',
      keterangan: '',
      status: 'AKTIF'
    }
  } else {
    formData.value = { 
      ...pos,
      parent_id: pos.parent_id || ''
    }
  }
  modalInstance.value?.show()
}

function closeModal() {
  modalInstance.value?.hide()
}

async function submitForm() {
  if (!formData.value.nama || !formData.value.tipe) {
    showToast('Nama dan Tipe harus diisi', 'warning')
    return
  }

  submitting.value = true
  try {
    const posData = {
      nama: formData.value.nama,
      tipe: formData.value.tipe,
      parent_id: formData.value.parent_id || null,
      keterangan: formData.value.keterangan || null,
      status: formData.value.status
    }

    if (modalMode.value === 'create') {
      const { error } = await supabase
        .from('pos_keuangan')
        .insert([posData])

      if (error) throw error
      showToast('Pos keuangan berhasil ditambahkan', 'success')
    } else {
      const { error } = await supabase
        .from('pos_keuangan')
        .update(posData)
        .eq('id', formData.value.id)

      if (error) throw error
      showToast('Pos keuangan berhasil diperbarui', 'success')
    }

    closeModal()
    loadPos()
  } catch (error) {
    console.error('Error saving pos:', error)
    showToast(error.message || 'Gagal menyimpan data', 'error')
  } finally {
    submitting.value = false
  }
}

async function deletePos(pos) {
  if (!confirm(`Yakin ingin menghapus pos "${pos.nama}"?`)) return

  try {
    // Check for children
    const hasChildren = posList.value.some(p => p.parent_id === pos.id)
    if (hasChildren) {
      showToast('Pos tidak dapat dihapus karena memiliki sub-pos', 'warning')
      return
    }

    // Check if used in komponen_spp
    const { data: komponenData, error: checkError } = await supabase
      .from('komponen_spp')
      .select('id')
      .eq('pos_id', pos.id)
      .limit(1)

    if (checkError) throw checkError

    if (komponenData && komponenData.length > 0) {
      showToast('Pos tidak dapat dihapus karena digunakan dalam komponen SPP', 'warning')
      return
    }

    const { error } = await supabase
      .from('pos_keuangan')
      .delete()
      .eq('id', pos.id)

    if (error) throw error

    showToast('Pos keuangan berhasil dihapus', 'success')
    loadPos()
  } catch (error) {
    console.error('Error deleting pos:', error)
    showToast(error.message || 'Gagal menghapus pos', 'error')
  }
}
</script>

<style scoped>
.pos-tree {
  max-height: 600px;
  overflow-y: auto;
}
</style>

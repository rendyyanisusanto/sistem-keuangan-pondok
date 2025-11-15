<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Data Santri</h4>
        <p class="text-muted mb-0">Kelola data santri dan informasi wali</p>
      </div>
      <button class="btn btn-primary" @click="openModal('create')">
        <i class="bi bi-plus-lg me-2"></i>Tambah Santri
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
              placeholder="Cari nama santri atau wali..."
              v-model="searchQuery"
            >
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="filterAngkatan">
              <option value="">Semua Angkatan</option>
              <option v-for="ang in angkatanList" :key="ang.id" :value="ang.id">
                {{ ang.tahun }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="filterStatus">
              <option value="">Semua Status</option>
              <option value="AKTIF">Aktif</option>
              <option value="KELUAR">Keluar</option>
              <option value="LULUS">Lulus</option>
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
                <th style="width: 80px">Foto</th>
                <th>Nama Santri</th>
                <th>Angkatan</th>
                <th>Nama Wali</th>
                <th>No HP</th>
                <th>Status</th>
                <th style="width: 150px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8" class="text-center py-4">
                  <div class="spinner-border spinner-border-sm me-2"></div>
                  Memuat data...
                </td>
              </tr>
              <tr v-else-if="filteredSantri.length === 0">
                <td colspan="8" class="text-center py-4 text-muted">
                  Tidak ada data santri
                </td>
              </tr>
              <tr v-else v-for="(santri, index) in filteredSantri" :key="santri.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <img 
                    :src="santri.foto || '/default-avatar.png'" 
                    class="rounded-circle"
                    style="width: 50px; height: 50px; object-fit: cover;"
                    :alt="santri.nama"
                    @error="(e) => e.target.src = '/default-avatar.png'"
                  >
                </td>
                <td><strong>{{ santri.nama }}</strong></td>
                <td>{{ santri.angkatan?.tahun || '-' }}</td>
                <td>{{ santri.nama_wali || '-' }}</td>
                <td>{{ santri.no_hp || '-' }}</td>
                <td>
                  <span 
                    class="badge" 
                    :class="{
                      'bg-success': santri.status === 'AKTIF',
                      'bg-danger': santri.status === 'KELUAR',
                      'bg-info': santri.status === 'LULUS'
                    }"
                  >
                    {{ santri.status }}
                  </span>
                </td>
                <td>
                  <button 
                    class="btn btn-sm btn-outline-info me-1" 
                    @click="openModal('view', santri)"
                    title="Lihat Detail"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                  <button 
                    class="btn btn-sm btn-outline-primary me-1" 
                    @click="openModal('edit', santri)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button 
                    class="btn btn-sm btn-outline-danger" 
                    @click="deleteSantri(santri)"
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
      id="santriModal" 
      tabindex="-1" 
      data-bs-backdrop="static"
    >
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ modalMode === 'create' ? 'Tambah' : modalMode === 'edit' ? 'Edit' : 'Detail' }} Santri
            </h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="closeModal"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="row">
                <!-- Foto -->
                <div class="col-md-12 mb-3">
                  <label class="form-label">Foto Santri</label>
                  <div class="d-flex align-items-center gap-3">
                    <img 
                      :src="previewImage || formData.foto || '/default-avatar.png'" 
                      class="rounded-circle"
                      style="width: 100px; height: 100px; object-fit: cover; border: 3px solid #dee2e6"
                      alt="Preview"
                      @error="(e) => e.target.src = '/default-avatar.png'"
                    >
                    <div v-if="modalMode !== 'view'">
                      <input 
                        type="file" 
                        class="form-control mb-2" 
                        accept="image/*"
                        @change="handleFileUpload"
                        ref="fileInput"
                      >
                      <small class="text-muted">Format: JPG, PNG (Max 2MB)</small>
                    </div>
                  </div>
                </div>

                <!-- Nama -->
                <div class="col-md-6 mb-3">
                  <label class="form-label">Nama Santri <span class="text-danger">*</span></label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="formData.nama"
                    :readonly="modalMode === 'view'"
                    required
                  >
                </div>

                <!-- Angkatan -->
                <div class="col-md-6 mb-3">
                  <label class="form-label">Angkatan <span class="text-danger">*</span></label>
                  <select 
                    class="form-select" 
                    v-model="formData.angkatan_id"
                    :disabled="modalMode === 'view'"
                    required
                  >
                    <option value="">Pilih Angkatan</option>
                    <option v-for="ang in angkatanList" :key="ang.id" :value="ang.id">
                      {{ ang.tahun }} - {{ ang.keterangan }}
                    </option>
                  </select>
                </div>

                <!-- Alamat -->
                <div class="col-md-12 mb-3">
                  <label class="form-label">Alamat</label>
                  <textarea 
                    class="form-control" 
                    v-model="formData.alamat"
                    :readonly="modalMode === 'view'"
                    rows="2"
                  ></textarea>
                </div>

                <!-- Nama Wali -->
                <div class="col-md-6 mb-3">
                  <label class="form-label">Nama Wali</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="formData.nama_wali"
                    :readonly="modalMode === 'view'"
                  >
                </div>

                <!-- No HP -->
                <div class="col-md-6 mb-3">
                  <label class="form-label">No HP / WhatsApp</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="formData.no_hp"
                    :readonly="modalMode === 'view'"
                    placeholder="08xxxxxxxxxx"
                  >
                </div>

                <!-- Status -->
                <div class="col-md-6 mb-3">
                  <label class="form-label">Status <span class="text-danger">*</span></label>
                  <select 
                    class="form-select" 
                    v-model="formData.status"
                    :disabled="modalMode === 'view'"
                    required
                  >
                    <option value="AKTIF">Aktif</option>
                    <option value="KELUAR">Keluar</option>
                    <option value="LULUS">Lulus</option>
                  </select>
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2" v-if="modalMode !== 'view'">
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
              <div class="d-flex justify-content-end" v-else>
                <button 
                  type="button" 
                  class="btn btn-secondary" 
                  @click="closeModal"
                >
                  Tutup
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

const santriList = ref([])
const angkatanList = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const filterAngkatan = ref('')
const filterStatus = ref('')
const modalMode = ref('create')
const modalInstance = ref(null)
const fileInput = ref(null)
const previewImage = ref(null)
const uploadedFile = ref(null)

const formData = ref({
  nama: '',
  angkatan_id: '',
  alamat: '',
  nama_wali: '',
  foto: '',
  no_hp: '',
  status: 'AKTIF'
})

const filteredSantri = computed(() => {
  let result = santriList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(santri => 
      santri.nama.toLowerCase().includes(query) ||
      (santri.nama_wali && santri.nama_wali.toLowerCase().includes(query))
    )
  }

  if (filterAngkatan.value) {
    result = result.filter(santri => santri.angkatan_id === filterAngkatan.value)
  }

  if (filterStatus.value) {
    result = result.filter(santri => santri.status === filterStatus.value)
  }

  return result
})

onMounted(() => {
  loadAngkatan()
  loadSantri()
  const modalEl = document.getElementById('santriModal')
  if (modalEl) {
    modalInstance.value = new Modal(modalEl)
  }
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

async function loadSantri() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('santri')
      .select(`
        *,
        angkatan:angkatan_id (id, tahun, keterangan)
      `)
      .order('nama', { ascending: true })

    if (error) throw error
    santriList.value = data || []
  } catch (error) {
    console.error('Error loading santri:', error)
    showToast('Gagal memuat data santri', 'error')
  } finally {
    loading.value = false
  }
}

function handleFileUpload(event) {
  const file = event.target.files[0]
  if (!file) return

  if (file.size > 2 * 1024 * 1024) {
    showToast('Ukuran file maksimal 2MB', 'warning')
    event.target.value = ''
    return
  }

  if (!file.type.startsWith('image/')) {
    showToast('File harus berupa gambar', 'warning')
    event.target.value = ''
    return
  }

  uploadedFile.value = file

  const reader = new FileReader()
  reader.onload = (e) => {
    previewImage.value = e.target.result
  }
  reader.readAsDataURL(file)
}

function openModal(mode, santri = null) {
  modalMode.value = mode
  previewImage.value = null
  uploadedFile.value = null

  if (mode === 'create') {
    formData.value = {
      nama: '',
      angkatan_id: '',
      alamat: '',
      nama_wali: '',
      foto: '',
      no_hp: '',
      status: 'AKTIF'
    }
  } else {
    formData.value = { 
      ...santri,
      angkatan_id: santri.angkatan?.id || santri.angkatan_id
    }
  }

  if (fileInput.value) {
    fileInput.value.value = ''
  }

  modalInstance.value?.show()
}

function closeModal() {
  modalInstance.value?.hide()
  previewImage.value = null
  uploadedFile.value = null
}

async function uploadPhoto() {
  if (!uploadedFile.value) return formData.value.foto

  try {
    const fileExt = uploadedFile.value.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const filePath = `santri/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('upload_data')
      .upload(filePath, uploadedFile.value)

    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('upload_data')
      .getPublicUrl(filePath)

    return publicUrl
  } catch (error) {
    console.error('Error uploading photo:', error)
    showToast('Gagal upload foto, data akan disimpan tanpa foto', 'warning')
    return formData.value.foto
  }
}

async function submitForm() {
  if (!formData.value.nama || !formData.value.angkatan_id) {
    showToast('Nama dan Angkatan harus diisi', 'warning')
    return
  }

  submitting.value = true
  try {
    let fotoUrl = formData.value.foto

    if (uploadedFile.value) {
      fotoUrl = await uploadPhoto()
    }

    const santriData = {
      nama: formData.value.nama,
      angkatan_id: formData.value.angkatan_id,
      alamat: formData.value.alamat || null,
      nama_wali: formData.value.nama_wali || null,
      foto: fotoUrl || null,
      no_hp: formData.value.no_hp || null,
      status: formData.value.status
    }

    if (modalMode.value === 'create') {
      const { error } = await supabase
        .from('santri')
        .insert([santriData])

      if (error) throw error
      showToast('Data santri berhasil ditambahkan', 'success')
    } else {
      const { error } = await supabase
        .from('santri')
        .update(santriData)
        .eq('id', formData.value.id)

      if (error) throw error
      showToast('Data santri berhasil diperbarui', 'success')
    }

    closeModal()
    loadSantri()
  } catch (error) {
    console.error('Error saving santri:', error)
    showToast(error.message || 'Gagal menyimpan data', 'error')
  } finally {
    submitting.value = false
  }
}

async function deleteSantri(santri) {
  if (!confirm(`Yakin ingin menghapus data santri "${santri.nama}"?`)) return

  try {
    const { error } = await supabase
      .from('santri')
      .delete()
      .eq('id', santri.id)

    if (error) throw error

    showToast('Data santri berhasil dihapus', 'success')
    loadSantri()
  } catch (error) {
    console.error('Error deleting santri:', error)
    showToast(error.message || 'Gagal menghapus data', 'error')
  }
}
</script>

<style scoped>
.btn-outline-info:hover,
.btn-outline-primary:hover,
.btn-outline-danger:hover {
  transform: translateY(-1px);
}
</style>

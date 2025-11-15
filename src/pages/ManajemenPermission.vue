<template>
  <div>
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-0">Manajemen Permission</h4>
        <p class="text-muted mb-0">Kelola hak akses sistem</p>
      </div>
      <button class="btn btn-primary" @click="showModal('create')">
        <i class="bi bi-plus-circle me-2"></i>Tambah Permission
      </button>
    </div>

    <!-- Search -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-6">
            <input
              type="text"
              class="form-control"
              placeholder="Cari permission..."
              v-model="searchQuery"
              @input="loadData"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="card-body">
        <div v-if="loading" class="text-center py-4">
          <div class="spinner-border text-primary" role="status"></div>
        </div>

        <div v-else-if="items.length === 0" class="text-center py-4 text-muted">
          <i class="bi bi-inbox fs-1 d-block mb-2"></i>
          Tidak ada data
        </div>

        <div v-else class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th style="width: 50px">No</th>
                <th>Nama Permission</th>
                <th>Keterangan</th>
                <th style="width: 120px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in items" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <span class="badge bg-primary">{{ item.nama }}</span>
                </td>
                <td>{{ item.keterangan || '-' }}</td>
                <td>
                  <button
                    class="btn btn-sm btn-warning me-1"
                    @click="showModal('edit', item)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button
                    class="btn btn-sm btn-danger"
                    @click="handleDelete(item.id, item.nama)"
                    title="Delete"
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

    <!-- Modal -->
    <div class="modal fade" id="permissionModal" tabindex="-1" ref="modalElement">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ modalTitle }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <form @submit.prevent="handleSubmit">
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Nama Permission <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  v-model="form.nama"
                  placeholder="contoh: manage_users"
                  required
                />
                <small class="text-muted">Gunakan underscore (_) untuk spasi</small>
              </div>
              <div class="mb-3">
                <label class="form-label">Keterangan</label>
                <textarea
                  class="form-control"
                  v-model="form.keterangan"
                  rows="3"
                  placeholder="Deskripsi permission..."
                ></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="closeModal">
                Batal
              </button>
              <button type="submit" class="btn btn-primary" :disabled="submitting">
                <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
                {{ submitting ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../api/supabase'
import { useToast } from '../composables/useToast'
import { Modal } from 'bootstrap'

const { success, error } = useToast()

const items = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const modalElement = ref(null)
const modalInstance = ref(null)
const modalMode = ref('create')
const form = ref({
  id: null,
  nama: '',
  keterangan: ''
})

const modalTitle = computed(() => {
  return modalMode.value === 'create' ? 'Tambah Permission' : 'Edit Permission'
})

const loadData = async () => {
  try {
    loading.value = true

    let query = supabase.from('permissions').select('*').order('id', { ascending: true })

    if (searchQuery.value) {
      query = query.or(`nama.ilike.%${searchQuery.value}%,keterangan.ilike.%${searchQuery.value}%`)
    }

    const { data, error: err } = await query

    if (err) throw err
    items.value = data || []
  } catch (err) {
    error('Gagal memuat data: ' + err.message)
  } finally {
    loading.value = false
  }
}

const showModal = (mode, item = null) => {
  modalMode.value = mode

  if (mode === 'create') {
    form.value = {
      id: null,
      nama: '',
      keterangan: ''
    }
  } else {
    form.value = { ...item }
  }

  modalInstance.value.show()
}

const closeModal = () => {
  modalInstance.value.hide()
}

const handleSubmit = async () => {
  try {
    submitting.value = true

    if (modalMode.value === 'create') {
      const { error: err } = await supabase
        .from('permissions')
        .insert([{ nama: form.value.nama, keterangan: form.value.keterangan }])

      if (err) throw err
      success('Permission berhasil ditambahkan!')
    } else {
      const { id, ...updateData } = form.value
      const { error: err } = await supabase
        .from('permissions')
        .update(updateData)
        .eq('id', id)

      if (err) throw err
      success('Permission berhasil diupdate!')
    }

    closeModal()
    loadData()
  } catch (err) {
    error('Gagal menyimpan data: ' + err.message)
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (id, nama) => {
  if (!confirm(`Apakah Anda yakin ingin menghapus permission "${nama}"?\n\nPeringatan: Permission yang sedang digunakan tidak dapat dihapus.`)) return

  try {
    const { error: err } = await supabase
      .from('permissions')
      .delete()
      .eq('id', id)

    if (err) throw err

    success('Permission berhasil dihapus!')
    loadData()
  } catch (err) {
    if (err.code === '23503') {
      error('Permission tidak dapat dihapus karena masih digunakan oleh role.')
    } else {
      error('Gagal menghapus data: ' + err.message)
    }
  }
}

onMounted(() => {
  modalInstance.value = new Modal(modalElement.value)
  loadData()
})
</script>

<template>
  <div>
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-0">Manajemen User</h4>
        <p class="text-muted mb-0">Kelola user dan assign role</p>
      </div>
      <button class="btn btn-primary" @click="showModal('create')">
        <i class="bi bi-plus-circle me-2"></i>Tambah User
      </button>
    </div>

    <!-- Search & Filter -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-6">
            <input
              type="text"
              class="form-control"
              placeholder="Cari user..."
              v-model="searchQuery"
              @input="loadData"
            />
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="filterRole" @change="loadData">
              <option value="">Semua Role</option>
              <option v-for="role in allRoles" :key="role.id" :value="role.id">
                {{ role.nama }}
              </option>
            </select>
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="filterStatus" @change="loadData">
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
                <th>Username</th>
                <th>Nama</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th style="width: 150px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in items" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <i class="bi bi-person-circle me-1"></i>
                  <strong>{{ item.username }}</strong>
                </td>
                <td>{{ item.nama }}</td>
                <td>{{ item.email || '-' }}</td>
                <td>
                  <span class="badge bg-info">{{ item.roles?.nama || '-' }}</span>
                </td>
                <td>
                  <span
                    class="badge"
                    :class="item.status === 'AKTIF' ? 'bg-success' : 'bg-danger'"
                  >
                    {{ item.status }}
                  </span>
                </td>
                <td>
                  <small class="text-muted">
                    {{ formatDateTime(item.last_login) }}
                  </small>
                </td>
                <td>
                  <button
                    class="btn btn-sm btn-info me-1"
                    @click="showModal('view', item)"
                    title="Detail"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                  <button
                    class="btn btn-sm btn-warning me-1"
                    @click="showModal('edit', item)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button
                    class="btn btn-sm btn-danger"
                    @click="handleDelete(item.id, item.username)"
                    title="Delete"
                    :disabled="item.id === 1"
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
    <div class="modal fade" id="userModal" tabindex="-1" ref="modalElement">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ modalTitle }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <form @submit.prevent="handleSubmit">
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Username <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="form.username"
                    placeholder="Username..."
                    :disabled="modalMode === 'view' || modalMode === 'edit'"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Nama Lengkap <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="form.nama"
                    placeholder="Nama lengkap..."
                    :disabled="modalMode === 'view'"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Email</label>
                  <input
                    type="email"
                    class="form-control"
                    v-model="form.email"
                    placeholder="email@example.com"
                    :disabled="modalMode === 'view'"
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Role <span class="text-danger">*</span></label>
                  <select
                    class="form-select"
                    v-model="form.role_id"
                    :disabled="modalMode === 'view'"
                    required
                  >
                    <option value="">Pilih Role</option>
                    <option v-for="role in allRoles" :key="role.id" :value="role.id">
                      {{ role.nama }}
                    </option>
                  </select>
                </div>
                <div class="col-md-6" v-if="modalMode !== 'view'">
                  <label class="form-label">
                    Password 
                    <span v-if="modalMode === 'create'" class="text-danger">*</span>
                    <span v-else class="text-muted">(kosongkan jika tidak diubah)</span>
                  </label>
                  <div class="input-group">
                    <input
                      :type="showPassword ? 'text' : 'password'"
                      class="form-control"
                      v-model="form.password"
                      placeholder="Password..."
                      :required="modalMode === 'create'"
                    />
                    <button
                      class="btn btn-outline-secondary"
                      type="button"
                      @click="showPassword = !showPassword"
                    >
                      <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                    </button>
                  </div>
                  <small class="text-muted">Minimum 8 karakter</small>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Status <span class="text-danger">*</span></label>
                  <select
                    class="form-select"
                    v-model="form.status"
                    :disabled="modalMode === 'view'"
                    required
                  >
                    <option value="AKTIF">Aktif</option>
                    <option value="NONAKTIF">Non-Aktif</option>
                  </select>
                </div>
              </div>

              <div v-if="modalMode === 'view'" class="mt-3">
                <hr />
                <div class="row">
                  <div class="col-md-6">
                    <small class="text-muted">Dibuat pada:</small>
                    <div>{{ formatDateTime(form.created_at) }}</div>
                  </div>
                  <div class="col-md-6">
                    <small class="text-muted">Last Login:</small>
                    <div>{{ formatDateTime(form.last_login) }}</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer" v-if="modalMode !== 'view'">
              <button type="button" class="btn btn-secondary" @click="closeModal">
                Batal
              </button>
              <button type="submit" class="btn btn-primary" :disabled="submitting">
                <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
                {{ submitting ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
            <div class="modal-footer" v-else>
              <button type="button" class="btn btn-secondary" @click="closeModal">
                Tutup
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
import { hashPassword } from '../utils/helpers'
import { formatDateTime } from '../utils/helpers'
import { Modal } from 'bootstrap'

const { success, error } = useToast()

const items = ref([])
const allRoles = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const filterRole = ref('')
const filterStatus = ref('')
const showPassword = ref(false)
const modalElement = ref(null)
const modalInstance = ref(null)
const modalMode = ref('create')
const form = ref({
  id: null,
  username: '',
  password: '',
  nama: '',
  email: '',
  role_id: '',
  status: 'AKTIF',
  created_at: null,
  last_login: null
})

const modalTitle = computed(() => {
  const titles = {
    create: 'Tambah User',
    edit: 'Edit User',
    view: 'Detail User'
  }
  return titles[modalMode.value]
})

const loadData = async () => {
  try {
    loading.value = true

    let query = supabase
      .from('users')
      .select('*, roles(nama)')
      .order('id', { ascending: true })

    if (searchQuery.value) {
      query = query.or(`username.ilike.%${searchQuery.value}%,nama.ilike.%${searchQuery.value}%,email.ilike.%${searchQuery.value}%`)
    }

    if (filterRole.value) {
      query = query.eq('role_id', filterRole.value)
    }

    if (filterStatus.value) {
      query = query.eq('status', filterStatus.value)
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

const loadRoles = async () => {
  try {
    const { data, error: err } = await supabase
      .from('roles')
      .select('*')
      .order('id', { ascending: true })

    if (err) throw err
    allRoles.value = data || []
  } catch (err) {
    error('Gagal memuat roles: ' + err.message)
  }
}

const showModal = (mode, item = null) => {
  modalMode.value = mode
  showPassword.value = false

  if (mode === 'create') {
    form.value = {
      id: null,
      username: '',
      password: '',
      nama: '',
      email: '',
      role_id: '',
      status: 'AKTIF',
      created_at: null,
      last_login: null
    }
  } else {
    form.value = { ...item, password: '' }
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
      // Hash password
      const hashedPassword = await hashPassword(form.value.password)

      const { error: err } = await supabase
        .from('users')
        .insert([{
          username: form.value.username,
          password: hashedPassword,
          nama: form.value.nama,
          email: form.value.email,
          role_id: form.value.role_id,
          status: form.value.status
        }])

      if (err) throw err
      success('User berhasil ditambahkan!')
    } else {
      const updateData = {
        nama: form.value.nama,
        email: form.value.email,
        role_id: form.value.role_id,
        status: form.value.status
      }

      // Hash password jika diisi
      if (form.value.password) {
        updateData.password = await hashPassword(form.value.password)
      }

      const { error: err } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', form.value.id)

      if (err) throw err
      success('User berhasil diupdate!')
    }

    closeModal()
    loadData()
  } catch (err) {
    if (err.code === '23505') {
      error('Username sudah digunakan!')
    } else {
      error('Gagal menyimpan data: ' + err.message)
    }
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (id, username) => {
  if (id === 1) {
    error('User SuperAdmin tidak dapat dihapus!')
    return
  }

  if (!confirm(`Apakah Anda yakin ingin menghapus user "${username}"?`)) return

  try {
    const { error: err } = await supabase
      .from('users')
      .delete()
      .eq('id', id)

    if (err) throw err

    success('User berhasil dihapus!')
    loadData()
  } catch (err) {
    error('Gagal menghapus data: ' + err.message)
  }
}

onMounted(() => {
  modalInstance.value = new Modal(modalElement.value)
  loadData()
  loadRoles()
})
</script>

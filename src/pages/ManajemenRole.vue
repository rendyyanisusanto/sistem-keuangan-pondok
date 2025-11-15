<template>
  <div>
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-0">Manajemen Role</h4>
        <p class="text-muted mb-0">Kelola role dan assign permissions</p>
      </div>
      <button class="btn btn-primary" @click="showModal('create')">
        <i class="bi bi-plus-circle me-2"></i>Tambah Role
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
              placeholder="Cari role..."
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
                <th>Nama Role</th>
                <th>Keterangan</th>
                <th>Permissions</th>
                <th style="width: 120px">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in items" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <span class="badge bg-info">{{ item.nama }}</span>
                </td>
                <td>{{ item.keterangan || '-' }}</td>
                <td>
                  <span
                    v-for="perm in item.permissions"
                    :key="perm.id"
                    class="badge bg-secondary me-1 mb-1"
                  >
                    {{ perm.nama }}
                  </span>
                  <span v-if="!item.permissions || item.permissions.length === 0" class="text-muted">
                    Tidak ada permissions
                  </span>
                </td>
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
    <div class="modal fade" id="roleModal" tabindex="-1" ref="modalElement">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ modalTitle }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <form @submit.prevent="handleSubmit">
            <div class="modal-body">
              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Nama Role <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      v-model="form.nama"
                      placeholder="Nama role..."
                      required
                    />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Keterangan</label>
                    <input
                      type="text"
                      class="form-control"
                      v-model="form.keterangan"
                      placeholder="Deskripsi role..."
                    />
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label d-block">Permissions</label>
                <div class="border rounded p-3" style="max-height: 300px; overflow-y: auto;">
                  <div v-if="allPermissions.length === 0" class="text-muted">
                    Loading permissions...
                  </div>
                  <div v-else class="row g-2">
                    <div
                      v-for="permission in allPermissions"
                      :key="permission.id"
                      class="col-md-6"
                    >
                      <div class="form-check">
                        <input
                          class="form-check-input"
                          type="checkbox"
                          :value="permission.id"
                          v-model="form.selectedPermissions"
                          :id="`perm-${permission.id}`"
                        />
                        <label class="form-check-label" :for="`perm-${permission.id}`">
                          <strong>{{ permission.nama }}</strong>
                          <br />
                          <small class="text-muted">{{ permission.keterangan }}</small>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <small class="text-muted">
                  {{ form.selectedPermissions.length }} permission(s) dipilih
                </small>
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
const allPermissions = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const modalElement = ref(null)
const modalInstance = ref(null)
const modalMode = ref('create')
const form = ref({
  id: null,
  nama: '',
  keterangan: '',
  selectedPermissions: []
})

const modalTitle = computed(() => {
  return modalMode.value === 'create' ? 'Tambah Role' : 'Edit Role'
})

const loadData = async () => {
  try {
    loading.value = true

    let query = supabase
      .from('roles')
      .select(`
        *,
        role_permissions(
          permissions(*)
        )
      `)
      .order('id', { ascending: true })

    if (searchQuery.value) {
      query = query.or(`nama.ilike.%${searchQuery.value}%,keterangan.ilike.%${searchQuery.value}%`)
    }

    const { data, error: err } = await query

    if (err) throw err

    // Transform data
    items.value = (data || []).map(role => ({
      ...role,
      permissions: role.role_permissions?.map(rp => rp.permissions).filter(Boolean) || []
    }))
  } catch (err) {
    error('Gagal memuat data: ' + err.message)
  } finally {
    loading.value = false
  }
}

const loadPermissions = async () => {
  try {
    const { data, error: err } = await supabase
      .from('permissions')
      .select('*')
      .order('nama', { ascending: true })

    if (err) throw err
    allPermissions.value = data || []
  } catch (err) {
    error('Gagal memuat permissions: ' + err.message)
  }
}

const showModal = async (mode, item = null) => {
  modalMode.value = mode

  if (mode === 'create') {
    form.value = {
      id: null,
      nama: '',
      keterangan: '',
      selectedPermissions: []
    }
  } else {
    // Load role permissions
    const { data: rolePerms } = await supabase
      .from('role_permissions')
      .select('permission_id')
      .eq('role_id', item.id)

    form.value = {
      ...item,
      selectedPermissions: rolePerms?.map(rp => rp.permission_id) || []
    }
  }

  modalInstance.value.show()
}

const closeModal = () => {
  modalInstance.value.hide()
}

const handleSubmit = async () => {
  try {
    submitting.value = true

    let roleId = form.value.id

    if (modalMode.value === 'create') {
      // Insert role
      const { data: newRole, error: roleErr } = await supabase
        .from('roles')
        .insert([{ nama: form.value.nama, keterangan: form.value.keterangan }])
        .select()
        .single()

      if (roleErr) throw roleErr
      roleId = newRole.id
      success('Role berhasil ditambahkan!')
    } else {
      // Update role
      const { error: roleErr } = await supabase
        .from('roles')
        .update({ nama: form.value.nama, keterangan: form.value.keterangan })
        .eq('id', roleId)

      if (roleErr) throw roleErr

      // Delete existing permissions
      await supabase.from('role_permissions').delete().eq('role_id', roleId)

      success('Role berhasil diupdate!')
    }

    // Insert role permissions
    if (form.value.selectedPermissions.length > 0) {
      const rolePermissions = form.value.selectedPermissions.map(permId => ({
        role_id: roleId,
        permission_id: permId
      }))

      const { error: rpErr } = await supabase
        .from('role_permissions')
        .insert(rolePermissions)

      if (rpErr) throw rpErr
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
  if (id === 1) {
    error('Role SuperAdmin tidak dapat dihapus!')
    return
  }

  if (!confirm(`Apakah Anda yakin ingin menghapus role "${nama}"?\n\nPeringatan: Role yang sedang digunakan tidak dapat dihapus.`)) return

  try {
    // Delete role permissions first
    await supabase.from('role_permissions').delete().eq('role_id', id)

    // Delete role
    const { error: err } = await supabase
      .from('roles')
      .delete()
      .eq('id', id)

    if (err) throw err

    success('Role berhasil dihapus!')
    loadData()
  } catch (err) {
    if (err.code === '23503') {
      error('Role tidak dapat dihapus karena masih digunakan oleh user.')
    } else {
      error('Gagal menghapus data: ' + err.message)
    }
  }
}

onMounted(() => {
  modalInstance.value = new Modal(modalElement.value)
  loadData()
  loadPermissions()
})
</script>

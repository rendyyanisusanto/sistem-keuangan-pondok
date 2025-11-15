<template>
  <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="toast show"
      :class="`border-${getBootstrapClass(toast.type)}`"
      role="alert"
    >
      <div class="toast-header" :class="`bg-${getBootstrapClass(toast.type)} text-white`">
        <i class="bi me-2" :class="getIcon(toast.type)"></i>
        <strong class="me-auto">{{ getTitle(toast.type) }}</strong>
        <button
          type="button"
          class="btn-close btn-close-white"
          @click="remove(toast.id)"
        ></button>
      </div>
      <div class="toast-body">
        {{ toast.message }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { useToast } from '../composables/useToast'

const { toasts, remove } = useToast()

const getBootstrapClass = (type) => {
  const classes = {
    success: 'success',
    error: 'danger',
    warning: 'warning',
    info: 'info'
  }
  return classes[type] || 'info'
}

const getIcon = (type) => {
  const icons = {
    success: 'bi-check-circle-fill',
    error: 'bi-x-circle-fill',
    warning: 'bi-exclamation-triangle-fill',
    info: 'bi-info-circle-fill'
  }
  return icons[type] || 'bi-info-circle-fill'
}

const getTitle = (type) => {
  const titles = {
    success: 'Berhasil',
    error: 'Error',
    warning: 'Peringatan',
    info: 'Informasi'
  }
  return titles[type] || 'Informasi'
}
</script>

<style scoped>
.toast {
  min-width: 300px;
  margin-bottom: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.toast-header {
  border: none;
}
</style>

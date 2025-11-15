<template>
  <div class="pos-item" :style="{ paddingLeft: `${level * 30}px` }">
    <div class="d-flex align-items-center justify-content-between py-2 border-bottom">
      <div class="d-flex align-items-center gap-2 flex-grow-1">
        <button 
          v-if="pos.children && pos.children.length > 0"
          class="btn btn-sm btn-link p-0 text-secondary"
          @click="toggleExpand"
        >
          <i :class="expanded ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
        </button>
        <span v-else class="ms-4"></span>

        <i 
          :class="pos.tipe === 'PEMASUKAN' ? 'bi-arrow-down-circle text-success' : 'bi-arrow-up-circle text-danger'"
        ></i>
        
        <div>
          <strong>{{ pos.nama }}</strong>
          <span 
            class="badge ms-2" 
            :class="pos.status === 'AKTIF' ? 'bg-success' : 'bg-secondary'"
          >
            {{ pos.status }}
          </span>
          <br>
          <small class="text-muted" v-if="pos.keterangan">{{ pos.keterangan }}</small>
        </div>
      </div>

      <div class="btn-group btn-group-sm">
        <button 
          class="btn btn-outline-primary" 
          @click="$emit('edit', pos)"
          title="Edit"
        >
          <i class="bi bi-pencil"></i>
        </button>
        <button 
          class="btn btn-outline-danger" 
          @click="$emit('delete', pos)"
          title="Hapus"
        >
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </div>

    <div v-if="expanded && pos.children && pos.children.length > 0" class="children">
      <PosItem 
        v-for="child in pos.children" 
        :key="child.id"
        :pos="child"
        :level="level + 1"
        @edit="$emit('edit', $event)"
        @delete="$emit('delete', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  pos: {
    type: Object,
    required: true
  },
  level: {
    type: Number,
    default: 0
  }
})

defineEmits(['edit', 'delete'])

const expanded = ref(true)

function toggleExpand() {
  expanded.value = !expanded.value
}
</script>

<style scoped>
.pos-item {
  transition: background-color 0.2s;
}

.pos-item:hover {
  background-color: #f8f9fa;
}

.btn-link {
  text-decoration: none;
}

.children {
  border-left: 2px solid #dee2e6;
  margin-left: 20px;
}
</style>

<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-1">Laporan Saldo Per Pos</h4>
        <p class="text-muted mb-0">Rekap pemasukan, pengeluaran, dan saldo per pos keuangan</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-success" @click="printWeb">
          <i class="bi bi-printer me-2"></i>Print Web
        </button>
        <button class="btn btn-outline-danger" @click="printPDF">
          <i class="bi bi-file-pdf me-2"></i>Export PDF
        </button>
        <button class="btn btn-outline-primary" @click="loadData">
          <i class="bi bi-arrow-clockwise me-2"></i>Refresh
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-success">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-muted mb-1">Total Pemasukan</h6>
                <h4 class="text-success mb-0">{{ formatCurrency(totalPemasukan) }}</h4>
              </div>
              <i class="bi bi-arrow-down-circle fs-1 text-success opacity-25"></i>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-danger">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-muted mb-1">Total Pengeluaran</h6>
                <h4 class="text-danger mb-0">{{ formatCurrency(totalPengeluaran) }}</h4>
              </div>
              <i class="bi bi-arrow-up-circle fs-1 text-danger opacity-25"></i>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-primary">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-muted mb-1">Saldo Total</h6>
                <h4 class="text-primary mb-0">{{ formatCurrency(totalSaldo) }}</h4>
              </div>
              <i class="bi bi-wallet2 fs-1 text-primary opacity-25"></i>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-info">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-muted mb-1">Jumlah Pos</h6>
                <h4 class="text-info mb-0">{{ saldoList.length }}</h4>
              </div>
              <i class="bi bi-list-ul fs-1 text-info opacity-25"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-md-3">
            <label class="form-label small">Dari Tanggal</label>
            <input 
              type="date" 
              class="form-control" 
              v-model="filterDari"
              @change="loadDataWithFilter"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label small">Sampai Tanggal</label>
            <input 
              type="date" 
              class="form-control" 
              v-model="filterSampai"
              @change="loadDataWithFilter"
            >
          </div>
          <div class="col-md-2">
            <label class="form-label small">Cari Pos</label>
            <input 
              type="text" 
              class="form-control" 
              placeholder="Nama pos..."
              v-model="searchQuery"
            >
          </div>
          <div class="col-md-2">
            <label class="form-label small">Saldo</label>
            <select class="form-select" v-model="filterSaldo">
              <option value="">Semua</option>
              <option value="positif">Positif</option>
              <option value="negatif">Negatif</option>
              <option value="nol">Nol</option>
            </select>
          </div>
          <div class="col-md-2">
            <button class="btn btn-secondary w-100" @click="resetFilter">
              <i class="bi bi-x-circle me-2"></i>Reset
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Table Pemasukan -->
    <div class="card mb-4">
      <div class="card-header bg-success text-white">
        <h6 class="mb-0"><i class="bi bi-arrow-down-circle me-2"></i>Pos Pemasukan</h6>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-4">
          <div class="spinner-border spinner-border-sm me-2"></div>
          Memuat data...
        </div>
        <div v-else-if="saldoPemasukan.length === 0" class="text-center py-4 text-muted">
          Tidak ada data pos pemasukan
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th style="width: 50px">No</th>
                <th>Nama Pos</th>
                <th class="text-end">Pemasukan</th>
                <th class="text-end">Pengeluaran</th>
                <th class="text-end">Saldo</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in saldoPemasukan" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <strong>{{ item.nama }}</strong>
                  <br v-if="item.children && item.children.length > 0">
                  <small class="text-muted" v-if="item.children && item.children.length > 0">
                    {{ item.children.length }} sub-kategori
                  </small>
                </td>
                <td class="text-end text-success">{{ formatCurrency(item.pemasukan) }}</td>
                <td class="text-end text-danger">{{ formatCurrency(item.pengeluaran) }}</td>
                <td class="text-end">
                  <strong :class="getSaldoClass(item.saldo)">
                    {{ formatCurrency(item.saldo) }}
                  </strong>
                </td>
              </tr>
              <!-- Sub-pos -->
              <template v-for="parent in saldoPemasukan" :key="'parent-' + parent.id">
                <tr 
                  v-for="(child, idx) in parent.children" 
                  :key="child.id"
                  class="table-secondary"
                >
                  <td></td>
                  <td class="ps-4">
                    <small>└─ {{ child.nama }}</small>
                  </td>
                  <td class="text-end"><small>{{ formatCurrency(child.pemasukan) }}</small></td>
                  <td class="text-end text-danger"><small>{{ formatCurrency(child.pengeluaran) }}</small></td>
                  <td class="text-end">
                    <small :class="getSaldoClass(child.saldo)">
                      {{ formatCurrency(child.saldo) }}
                    </small>
                  </td>
                </tr>
              </template>
            </tbody>
            <tfoot class="table-light">
              <tr>
                <th colspan="2">Subtotal Pemasukan:</th>
                <th class="text-end text-success">{{ formatCurrency(subtotalPemasukanIn) }}</th>
                <th class="text-end text-danger">{{ formatCurrency(subtotalPemasukanOut) }}</th>
                <th class="text-end">{{ formatCurrency(subtotalPemasukanSaldo) }}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>

    <!-- Table Pengeluaran (untuk informasi) -->
    <div class="card">
      <div class="card-header bg-danger text-white">
        <h6 class="mb-0"><i class="bi bi-arrow-up-circle me-2"></i>Pos Pengeluaran (Tracking)</h6>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-4">
          <div class="spinner-border spinner-border-sm me-2"></div>
          Memuat data...
        </div>
        <div v-else-if="saldoPengeluaran.length === 0" class="text-center py-4 text-muted">
          Tidak ada data pos pengeluaran
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th style="width: 50px">No</th>
                <th>Nama Pos</th>
                <th>Parent</th>
                <th class="text-end">Total Pengeluaran</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in saldoPengeluaran" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>{{ item.nama }}</td>
                <td>
                  <span v-if="item.parent_nama" class="badge bg-secondary">
                    {{ item.parent_nama }}
                  </span>
                  <span v-else class="text-muted">-</span>
                </td>
                <td class="text-end text-danger">
                  <strong>{{ formatCurrency(item.pengeluaran) }}</strong>
                </td>
              </tr>
            </tbody>
            <tfoot class="table-light">
              <tr>
                <th colspan="3">Total Pengeluaran:</th>
                <th class="text-end text-danger">{{ formatCurrency(subtotalPengeluaran) }}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../api/supabase'
import { useToast } from '../composables/useToast'
import { useAuthStore } from '../stores/auth'

const { show: showToast } = useToast()
const authStore = useAuthStore()

// Dynamic import untuk jsPDF (optional dependency)
let jsPDFModule = null
let autoTableLoaded = false

async function loadPDFLibraries() {
  try {
    jsPDFModule = await import('jspdf')
    await import('jspdf-autotable')
    autoTableLoaded = true
    return true
  } catch (error) {
    console.warn('jsPDF libraries not available:', error)
    return false
  }
}

const saldoList = ref([])
const loading = ref(false)
const searchQuery = ref('')
const filterTipe = ref('')
const filterSaldo = ref('')
const filterDari = ref('')
const filterSampai = ref('')

const saldoPemasukan = computed(() => {
  // Ambil semua parent (PEMASUKAN tanpa parent_id)
  let items = saldoList.value.filter(item => item.tipe === 'PEMASUKAN' && !item.parent_id)
  
  // Map parent dengan children dan hitung total
  const result = items.map(parent => {
    // Ambil semua children dari parent ini
    let children = saldoList.value.filter(item => item.parent_id === parent.id)
    
    // Filter children berdasarkan search query jika ada
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      children = children.filter(child => 
        child.nama.toLowerCase().includes(query) || 
        parent.nama.toLowerCase().includes(query)
      )
    }
    
    // Total pengeluaran parent = SUM pengeluaran children (pos PENGELUARAN)
    const totalPengeluaranChildren = children.reduce((sum, child) => {
      return sum + parseFloat(child.pengeluaran || 0)
    }, 0)
    
    // Saldo parent = pemasukan parent - total pengeluaran children
    const saldoReal = parseFloat(parent.pemasukan || 0) - totalPengeluaranChildren
    
    return {
      ...parent,
      pengeluaran: totalPengeluaranChildren, // Override dengan total children
      saldo: saldoReal, // Override dengan saldo real
      children
    }
  })
  
  // Filter berdasarkan search query (parent)
  let filtered = result
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = result.filter(item => 
      item.nama.toLowerCase().includes(query) || 
      item.children.length > 0 // Tampilkan parent jika punya children yang cocok
    )
  }
  
  // Filter berdasarkan saldo
  if (filterSaldo.value === 'positif') {
    filtered = filtered.filter(item => item.saldo > 0)
  } else if (filterSaldo.value === 'negatif') {
    filtered = filtered.filter(item => item.saldo < 0)
  } else if (filterSaldo.value === 'nol') {
    filtered = filtered.filter(item => item.saldo === 0)
  }
  
  return filtered
})

const saldoPengeluaran = computed(() => {
  let items = saldoList.value.filter(item => item.tipe === 'PENGELUARAN')
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    items = items.filter(item => {
      // Cari berdasarkan nama pos atau nama parent
      const matchNama = item.nama.toLowerCase().includes(query)
      const matchParent = item.parent_nama && item.parent_nama.toLowerCase().includes(query)
      return matchNama || matchParent
    })
  }
  
  return items
})

const totalPemasukan = computed(() => {
  return saldoList.value
    .filter(item => item.tipe === 'PEMASUKAN' && !item.parent_id)
    .reduce((sum, item) => sum + parseFloat(item.pemasukan || 0), 0)
})

const totalPengeluaran = computed(() => {
  // Total pengeluaran hanya dari pos tipe PENGELUARAN
  return saldoList.value
    .filter(item => item.tipe === 'PENGELUARAN')
    .reduce((sum, item) => sum + parseFloat(item.pengeluaran || 0), 0)
})

const totalSaldo = computed(() => {
  return totalPemasukan.value - totalPengeluaran.value
})

const subtotalPemasukanIn = computed(() => {
  return saldoPemasukan.value.reduce((sum, item) => sum + parseFloat(item.pemasukan || 0), 0)
})

const subtotalPemasukanOut = computed(() => {
  // Total pengeluaran = sudah dihitung di parent (dari SUM children)
  // Jadi cukup ambil dari parent.pengeluaran (yang sudah di-override)
  return saldoPemasukan.value.reduce((sum, item) => sum + parseFloat(item.pengeluaran || 0), 0)
})

const subtotalPemasukanSaldo = computed(() => {
  return subtotalPemasukanIn.value - subtotalPemasukanOut.value
})

const subtotalPengeluaran = computed(() => {
  return saldoPengeluaran.value.reduce((sum, item) => sum + parseFloat(item.pengeluaran || 0), 0)
})

onMounted(() => {
  // Set default date range (current month)
  const now = new Date()
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  
  filterDari.value = firstDay.toISOString().slice(0, 10)
  filterSampai.value = lastDay.toISOString().slice(0, 10)
  
  loadData()
})

async function loadData() {
  loading.value = true
  try {
    // Query view untuk data dasar
    const { data, error } = await supabase
      .from('v_rekap_saldo_pos')
      .select('*')

    if (error) throw error
    
    // Jika ada filter date range, recalculate saldo berdasarkan transaksi di range tersebut
    if (filterDari.value || filterSampai.value) {
      await recalculateSaldoByDateRange(data)
    } else {
      saldoList.value = data || []
    }
  } catch (error) {
    console.error('Error loading saldo:', error)
    showToast('Gagal memuat data saldo', 'error')
  } finally {
    loading.value = false
  }
}

async function recalculateSaldoByDateRange(baseData) {
  try {
    // Query pembayaran_detail dengan date range
    let queryPembayaran = supabase
      .from('pembayaran_detail')
      .select('pos_id, nominal, pembayaran!inner(tanggal)')
    
    if (filterDari.value) {
      queryPembayaran = queryPembayaran.gte('pembayaran.tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      queryPembayaran = queryPembayaran.lte('pembayaran.tanggal', filterSampai.value + 'T23:59:59')
    }
    
    const { data: pembayaranData, error: pembayaranError } = await queryPembayaran
    if (pembayaranError) throw pembayaranError
    
    // Query pengeluaran dengan date range
    let queryPengeluaran = supabase
      .from('pengeluaran')
      .select('pos_id, nominal, tanggal')
    
    if (filterDari.value) {
      queryPengeluaran = queryPengeluaran.gte('tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      queryPengeluaran = queryPengeluaran.lte('tanggal', filterSampai.value + 'T23:59:59')
    }
    
    const { data: pengeluaranData, error: pengeluaranError } = await queryPengeluaran
    if (pengeluaranError) throw pengeluaranError
    
    // Recalculate per pos
    const saldoMap = {}
    
    // Hitung pemasukan
    pembayaranData.forEach(item => {
      if (!saldoMap[item.pos_id]) {
        saldoMap[item.pos_id] = { pemasukan: 0, pengeluaran: 0 }
      }
      saldoMap[item.pos_id].pemasukan += parseFloat(item.nominal || 0)
    })
    
    // Hitung pengeluaran
    pengeluaranData.forEach(item => {
      if (!saldoMap[item.pos_id]) {
        saldoMap[item.pos_id] = { pemasukan: 0, pengeluaran: 0 }
      }
      saldoMap[item.pos_id].pengeluaran += parseFloat(item.nominal || 0)
    })
    
    // Update baseData dengan nilai yang dihitung
    saldoList.value = baseData.map(pos => ({
      ...pos,
      pemasukan: saldoMap[pos.id]?.pemasukan || 0,
      pengeluaran: saldoMap[pos.id]?.pengeluaran || 0,
      saldo: (saldoMap[pos.id]?.pemasukan || 0) - (saldoMap[pos.id]?.pengeluaran || 0)
    }))
    
  } catch (error) {
    console.error('Error recalculating:', error)
    saldoList.value = baseData || []
  }
}

async function loadDataWithFilter() {
  await loadData()
}

function resetFilter() {
  // Reset ke current month
  const now = new Date()
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  
  filterDari.value = firstDay.toISOString().slice(0, 10)
  filterSampai.value = lastDay.toISOString().slice(0, 10)
  searchQuery.value = ''
  filterSaldo.value = ''
  
  loadData()
}

function getSaldoClass(saldo) {
  if (saldo > 0) return 'text-success'
  if (saldo < 0) return 'text-danger'
  return 'text-muted'
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
}

function formatDate() {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

function printWeb() {
  // Generate HTML untuk print
  const printContent = generatePrintHTML()
  
  // Buka window baru untuk print
  const printWindow = window.open('', '_blank')
  printWindow.document.write(printContent)
  printWindow.document.close()
  
  // Tunggu load, lalu print
  printWindow.onload = () => {
    printWindow.print()
  }
}

async function printPDF() {
  try {
    await generatePDFWithLibrary()
  } catch (error) {
    console.warn('jsPDF not installed, using browser print instead:', error)
    // Fallback ke browser print dialog
    const printContent = generatePrintHTML()
    const printWindow = window.open('', '_blank')
    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.onload = () => {
      printWindow.print()
    }
    showToast('Gunakan "Save as PDF" di dialog print', 'info')
  }
}

// Ganti fungsi generatePDFWithLibrary Anda dengan isi file ini (atau salin fungsi ini ke komponen)
async function generatePDFWithLibrary() {
  try {
    // Import jsPDF (default export) dan autoTable (beberapa bundler mengekspor default, beberapa tidak)
    const jsPDFModule = await import('jspdf')
    const jsPDF = jsPDFModule.default || jsPDFModule.jsPDF || jsPDFModule

    // Import jspdf-autotable and try to grab default export or named export
    const autoTableModule = await import('jspdf-autotable')
    const autoTable = autoTableModule.default || autoTableModule // this is the standalone function

    // Create document
    const doc = new jsPDF('p', 'mm', 'a4')
    const pageWidth = doc.internal.pageSize.getWidth()
    const today = formatDate()
    const dateRange = `Periode: ${filterDari.value || 'Awal'} s/d ${filterSampai.value || 'Sekarang'}`

    // Header
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('LAPORAN SALDO PER POS KEUANGAN', pageWidth / 2, 20, { align: 'center' })

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text('Sistem Keuangan Pondok Pesantren', pageWidth / 2, 27, { align: 'center' })
    doc.text(dateRange, pageWidth / 2, 33, { align: 'center' })
    doc.text(`Tanggal Cetak: ${today}`, pageWidth / 2, 39, { align: 'center' })

    // Summary boxes (same as before)
    doc.setFontSize(9)
    const summaryY = 48
    const boxWidth = 60
    const boxHeight = 12

    doc.setFillColor(34, 197, 94)
    doc.rect(15, summaryY, boxWidth, boxHeight, 'F')
    doc.setTextColor(255, 255, 255)
    doc.text('Total Pemasukan', 17, summaryY + 5)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(formatCurrency(totalPemasukan.value), 17, summaryY + 10)

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setFillColor(239, 68, 68)
    doc.rect(78, summaryY, boxWidth, boxHeight, 'F')
    doc.text('Total Pengeluaran', 80, summaryY + 5)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(formatCurrency(totalPengeluaran.value), 80, summaryY + 10)

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setFillColor(59, 130, 246)
    doc.rect(141, summaryY, boxWidth, boxHeight, 'F')
    doc.text('Saldo Total', 143, summaryY + 5)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(formatCurrency(totalSaldo.value), 143, summaryY + 10)
    doc.setTextColor(0, 0, 0)

    // Table Pos Pemasukan
    let startY = summaryY + 20

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setFillColor(34, 197, 94)
    doc.rect(15, startY, pageWidth - 30, 7, 'F')
    doc.setTextColor(255, 255, 255)
    doc.text('POS PEMASUKAN', 17, startY + 5)
    doc.setTextColor(0, 0, 0)

    startY += 10

    const pemasukanRows = []
    saldoPemasukan.value.forEach(parent => {
      pemasukanRows.push([
        { content: parent.nama, styles: { fontStyle: 'bold' } },
        { content: formatCurrency(parent.pemasukan), styles: { halign: 'right', textColor: [34, 197, 94] } },
        { content: formatCurrency(parent.pengeluaran), styles: { halign: 'right', textColor: [239, 68, 68] } },
        { content: formatCurrency(parent.saldo), styles: { halign: 'right', fontStyle: 'bold' } }
      ])

      parent.children.forEach(child => {
        pemasukanRows.push([
          { content: `  └─ ${child.nama}`, styles: { fontSize: 8, fillColor: [248, 249, 250] } },
          { content: formatCurrency(child.pemasukan), styles: { halign: 'right', fontSize: 8, fillColor: [248, 249, 250] } },
          { content: formatCurrency(child.pengeluaran), styles: { halign: 'right', fontSize: 8, textColor: [239, 68, 68], fillColor: [248, 249, 250] } },
          { content: formatCurrency(child.saldo), styles: { halign: 'right', fontSize: 8, fillColor: [248, 249, 250] } }
        ])
      })
    })

    // Panggil autoTable sebagai fungsi standalone agar kompatibel dengan berbagai bundler
    await autoTable(doc, {
      startY: startY,
      head: [['Nama Pos', 'Pemasukan', 'Pengeluaran', 'Saldo']],
      body: pemasukanRows,
      foot: [[
        'Subtotal:',
        { content: formatCurrency(subtotalPemasukanIn.value), styles: { halign: 'right', textColor: [34, 197, 94] } },
        { content: formatCurrency(subtotalPemasukanOut.value), styles: { halign: 'right', textColor: [239, 68, 68] } },
        { content: formatCurrency(subtotalPemasukanSaldo.value), styles: { halign: 'right' } }
      ]],
      theme: 'grid',
      headStyles: { fillColor: [51, 51, 51], fontSize: 9 },
      footStyles: { fillColor: [248, 249, 250], textColor: [0, 0, 0], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 35 },
        2: { cellWidth: 35 },
        3: { cellWidth: 35 }
      },
      margin: { left: 15, right: 15 }
    })

    // Table Pos Pengeluaran
    let lastAutoTable = doc.lastAutoTable
    startY = lastAutoTable ? lastAutoTable.finalY + 10 : startY + 10

    if (startY > 250) {
      doc.addPage()
      startY = 20
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setFillColor(239, 68, 68)
    doc.rect(15, startY, pageWidth - 30, 7, 'F')
    doc.setTextColor(255, 255, 255)
    doc.text('POS PENGELUARAN (TRACKING)', 17, startY + 5)
    doc.setTextColor(0, 0, 0)

    startY += 10

    const pengeluaranRows = saldoPengeluaran.value.map(item => [
      item.nama,
      item.parent_nama || '-',
      { content: formatCurrency(item.pengeluaran), styles: { halign: 'right', textColor: [239, 68, 68], fontStyle: 'bold' } }
    ])

    await autoTable(doc, {
      startY: startY,
      head: [['Nama Pos', 'Parent', 'Total Pengeluaran']],
      body: pengeluaranRows,
      foot: [[
        { content: 'Total:', colSpan: 2 },
        { content: formatCurrency(subtotalPengeluaran.value), styles: { halign: 'right', textColor: [239, 68, 68] } }
      ]],
      theme: 'grid',
      headStyles: { fillColor: [51, 51, 51], fontSize: 9 },
      footStyles: { fillColor: [248, 249, 250], textColor: [0, 0, 0], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 70 },
        1: { cellWidth: 60 },
        2: { cellWidth: 55 }
      },
      margin: { left: 15, right: 15 }
    })

    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 250
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text(`Dicetak oleh: ${authStore.userData?.nama || 'Admin'}`, pageWidth - 15, finalY, { align: 'right' })
    doc.text(`© ${new Date().getFullYear()} Sistem Keuangan Pondok Pesantren`, pageWidth - 15, finalY + 4, { align: 'right' })

    // Save PDF
    const filename = `Laporan-Saldo-${filterDari.value}-${filterSampai.value}.pdf`
    doc.save(filename)

    showToast('PDF berhasil didownload', 'success')
  } catch (error) {
    console.error('Error generating PDF:', error)
    showToast('Gagal generate PDF: ' + (error.message || String(error)), 'error')
  }
}
function generatePrintHTML() {
  const today = formatDate()
  
  // Generate rows untuk pos pemasukan
  let pemasukanRows = ''
  let no = 1
  
  saldoPemasukan.value.forEach(parent => {
    pemasukanRows += `
      <tr>
        <td style="text-align: center; border: 1px solid #ddd; padding: 8px;">${no++}</td>
        <td style="border: 1px solid #ddd; padding: 8px;"><strong>${parent.nama}</strong></td>
        <td style="text-align: right; border: 1px solid #ddd; padding: 8px; color: green;">${formatCurrency(parent.pemasukan)}</td>
        <td style="text-align: right; border: 1px solid #ddd; padding: 8px; color: red;">${formatCurrency(parent.pengeluaran)}</td>
        <td style="text-align: right; border: 1px solid #ddd; padding: 8px;"><strong>${formatCurrency(parent.saldo)}</strong></td>
      </tr>
    `
    
    // Children
    parent.children.forEach(child => {
      pemasukanRows += `
        <tr style="background-color: #f8f9fa;">
          <td style="border: 1px solid #ddd; padding: 8px;"></td>
          <td style="border: 1px solid #ddd; padding: 8px; padding-left: 24px;"><small>└─ ${child.nama}</small></td>
          <td style="text-align: right; border: 1px solid #ddd; padding: 8px;"><small>${formatCurrency(child.pemasukan)}</small></td>
          <td style="text-align: right; border: 1px solid #ddd; padding: 8px; color: red;"><small>${formatCurrency(child.pengeluaran)}</small></td>
          <td style="text-align: right; border: 1px solid #ddd; padding: 8px;"><small>${formatCurrency(child.saldo)}</small></td>
        </tr>
      `
    })
  })
  
  // Generate rows untuk pos pengeluaran
  let pengeluaranRows = ''
  let noPengeluaran = 1
  
  saldoPengeluaran.value.forEach(item => {
    pengeluaranRows += `
      <tr>
        <td style="text-align: center; border: 1px solid #ddd; padding: 8px;">${noPengeluaran++}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.nama}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.parent_nama || '-'}</td>
        <td style="text-align: right; border: 1px solid #ddd; padding: 8px; color: red;"><strong>${formatCurrency(item.pengeluaran)}</strong></td>
      </tr>
    `
  })
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Laporan Saldo Per Pos - ${today}</title>
      <style>
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
          @page { margin: 2cm; }
        }
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #333;
          padding-bottom: 10px;
        }
        .summary {
          display: flex;
          justify-content: space-around;
          margin: 20px 0;
          padding: 15px;
          background: #f8f9fa;
          border-radius: 5px;
        }
        .summary-item {
          text-align: center;
        }
        .summary-item h3 {
          margin: 0;
          font-size: 24px;
        }
        .summary-item p {
          margin: 5px 0 0 0;
          color: #666;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
          page-break-inside: auto;
        }
        tr {
          page-break-inside: avoid;
          page-break-after: auto;
        }
        th {
          background-color: #333;
          color: white;
          padding: 10px;
          text-align: left;
          border: 1px solid #ddd;
        }
        .section-title {
          background-color: #28a745;
          color: white;
          padding: 10px;
          margin-top: 30px;
          border-radius: 5px;
          font-weight: bold;
        }
        .section-title.danger {
          background-color: #dc3545;
        }
        tfoot td {
          background-color: #f8f9fa;
          font-weight: bold;
          padding: 10px;
          border: 1px solid #ddd;
        }
        .footer {
          margin-top: 40px;
          text-align: right;
          font-size: 12px;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>LAPORAN SALDO PER POS KEUANGAN</h1>
        <p>Sistem Keuangan Pondok Pesantren</p>
        <p>Tanggal Cetak: ${today}</p>
      </div>
      
      <div class="summary">
        <div class="summary-item">
          <p>Total Pemasukan</p>
          <h3 style="color: green;">${formatCurrency(totalPemasukan.value)}</h3>
        </div>
        <div class="summary-item">
          <p>Total Pengeluaran</p>
          <h3 style="color: red;">${formatCurrency(totalPengeluaran.value)}</h3>
        </div>
        <div class="summary-item">
          <p>Saldo Total</p>
          <h3 style="color: blue;">${formatCurrency(totalSaldo.value)}</h3>
        </div>
      </div>
      
      <div class="section-title">POS PEMASUKAN</div>
      <table>
        <thead>
          <tr>
            <th style="width: 50px; text-align: center;">No</th>
            <th>Nama Pos</th>
            <th style="text-align: right;">Pemasukan</th>
            <th style="text-align: right;">Pengeluaran</th>
            <th style="text-align: right;">Saldo</th>
          </tr>
        </thead>
        <tbody>
          ${pemasukanRows}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="text-align: left;">Subtotal:</td>
            <td style="text-align: right; color: green;">${formatCurrency(subtotalPemasukanIn.value)}</td>
            <td style="text-align: right; color: red;">${formatCurrency(subtotalPemasukanOut.value)}</td>
            <td style="text-align: right;">${formatCurrency(subtotalPemasukanSaldo.value)}</td>
          </tr>
        </tfoot>
      </table>
      
      <div class="section-title danger">POS PENGELUARAN (TRACKING)</div>
      <table>
        <thead>
          <tr>
            <th style="width: 50px; text-align: center;">No</th>
            <th>Nama Pos</th>
            <th>Parent</th>
            <th style="text-align: right;">Total Pengeluaran</th>
          </tr>
        </thead>
        <tbody>
          ${pengeluaranRows}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="text-align: left;">Total:</td>
            <td style="text-align: right; color: red;">${formatCurrency(subtotalPengeluaran.value)}</td>
          </tr>
        </tfoot>
      </table>
      
      <div class="footer">
        <p>Dicetak oleh: ${authStore.userData?.nama || 'Admin'}</p>
        <p>Sistem Keuangan Pondok Pesantren © ${new Date().getFullYear()}</p>
      </div>
    </body>
    </html>
  `
}
</script>

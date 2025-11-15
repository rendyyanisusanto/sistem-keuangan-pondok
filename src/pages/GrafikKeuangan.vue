<template>
  <div class="container-fluid py-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-0"><i class="bi bi-bar-chart-line me-2"></i>Grafik Keuangan</h4>
        <p class="text-muted small mb-0">Visualisasi data keuangan pesantren</p>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-md-3">
            <label class="form-label small">Dari Tanggal:</label>
            <input 
              type="date" 
              class="form-control form-control-sm" 
              v-model="filterDari"
              @change="loadData"
            />
          </div>
          <div class="col-md-3">
            <label class="form-label small">Sampai Tanggal:</label>
            <input 
              type="date" 
              class="form-control form-control-sm" 
              v-model="filterSampai"
              @change="loadData"
            />
          </div>
          <div class="col-md-3">
            <button class="btn btn-sm btn-secondary" @click="resetFilter">
              <i class="bi bi-arrow-clockwise me-1"></i>
              Reset (Bulan Ini)
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-2 text-muted">Memuat data grafik...</p>
    </div>

    <!-- Charts -->
    <div v-else>
      <!-- Row 1: Summary Cards -->
      <div class="row mb-4">
        <div class="col-md-3">
          <div class="card border-success">
            <div class="card-body text-center">
              <h6 class="text-muted small mb-2">Total Pemasukan</h6>
              <h4 class="text-success mb-0">{{ formatCurrency(totalPemasukan) }}</h4>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-danger">
            <div class="card-body text-center">
              <h6 class="text-muted small mb-2">Total Pengeluaran</h6>
              <h4 class="text-danger mb-0">{{ formatCurrency(totalPengeluaran) }}</h4>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-primary">
            <div class="card-body text-center">
              <h6 class="text-muted small mb-2">Saldo</h6>
              <h4 :class="totalSaldo >= 0 ? 'text-primary' : 'text-danger'" class="mb-0">
                {{ formatCurrency(totalSaldo) }}
              </h4>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-info">
            <div class="card-body text-center">
              <h6 class="text-muted small mb-2">Periode</h6>
              <p class="mb-0 small text-info">
                {{ filterDari }} s/d {{ filterSampai }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: Bar Chart & Donut Chart -->
      <div class="row mb-4">
        <!-- Pemasukan vs Pengeluaran (Bar) -->
        <div class="col-md-6">
          <div class="card h-100">
            <div class="card-header bg-primary text-white">
              <h6 class="mb-0"><i class="bi bi-bar-chart me-2"></i>Pemasukan vs Pengeluaran</h6>
            </div>
            <div class="card-body">
              <canvas ref="barChart" style="max-height: 350px;"></canvas>
            </div>
          </div>
        </div>

        <!-- Pengeluaran per Pos (Donut) -->
        <div class="col-md-6">
          <div class="card h-100">
            <div class="card-header bg-danger text-white">
              <h6 class="mb-0"><i class="bi bi-pie-chart me-2"></i>Pengeluaran per Pos</h6>
            </div>
            <div class="card-body d-flex align-items-center justify-content-center">
              <canvas ref="donutChart" style="max-height: 350px;"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 3: Line Chart (Full Width) -->
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header bg-info text-white">
              <h6 class="mb-0"><i class="bi bi-graph-up me-2"></i>Tren Keuangan 12 Bulan Terakhir</h6>
            </div>
            <div class="card-body">
              <canvas ref="lineChart" style="max-height: 350px;"></canvas>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { supabase } from '../api/supabase'
import { useToast } from '../composables/useToast'
import { Chart, registerables } from 'chart.js'

// Register Chart.js components
Chart.register(...registerables)

const { show: showToast, success, error: showError } = useToast()
const toast = { success, error: showError }

// Chart instances
let barChartInstance = null
let donutChartInstance = null
let lineChartInstance = null

// Refs
const barChart = ref(null)
const donutChart = ref(null)
const lineChart = ref(null)
const loading = ref(false)

// Data
const totalPemasukan = ref(0)
const totalPengeluaran = ref(0)
const totalSaldo = ref(0)

// Filter
const filterDari = ref('')
const filterSampai = ref('')

// Format currency
function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value || 0)
}

// Initialize filters to current month
function initializeFilters() {
  const now = new Date()
  filterDari.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
  filterSampai.value = now.toISOString().slice(0, 10)
}

function resetFilter() {
  initializeFilters()
  loadData()
}

// Load data and create charts
async function loadData() {
  loading.value = true
  
  try {

    // Fetch data pemasukan (join dengan pembayaran untuk dapat tanggal)
    let queryPemasukan = supabase
      .from('pembayaran_detail')
      .select('nominal, pos_id, pos_keuangan(nama, parent_id), pembayaran(tanggal)')
    
    if (filterDari.value) {
      queryPemasukan = queryPemasukan.gte('pembayaran.tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      queryPemasukan = queryPemasukan.lte('pembayaran.tanggal', filterSampai.value + 'T23:59:59')
    }

    const { data: pemasukanData, error: pemasukanError } = await queryPemasukan
    if (pemasukanError) throw pemasukanError

    // Fetch data pengeluaran
    let queryPengeluaran = supabase
      .from('pengeluaran')
      .select('nominal, tanggal, pos_id, pos_keuangan(nama, parent_id)')
    
    if (filterDari.value) {
      queryPengeluaran = queryPengeluaran.gte('tanggal', filterDari.value + 'T00:00:00')
    }
    if (filterSampai.value) {
      queryPengeluaran = queryPengeluaran.lte('tanggal', filterSampai.value + 'T23:59:59')
    }

    const { data: pengeluaranData, error: pengeluaranError } = await queryPengeluaran
    if (pengeluaranError) throw pengeluaranError

    console.log('Pemasukan Data:', pemasukanData)
    console.log('Pengeluaran Data:', pengeluaranData)

    // Calculate totals
    totalPemasukan.value = (pemasukanData || []).reduce((sum, item) => sum + parseFloat(item.nominal || 0), 0)
    totalPengeluaran.value = (pengeluaranData || []).reduce((sum, item) => sum + parseFloat(item.nominal || 0), 0)
    totalSaldo.value = totalPemasukan.value - totalPengeluaran.value

    console.log('Total Pemasukan:', totalPemasukan.value)
    console.log('Total Pengeluaran:', totalPengeluaran.value)

    // Stop loading FIRST to show canvas elements
    loading.value = false

    // Wait for DOM update to ensure canvas elements are rendered
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))

    // Create charts
    createBarChart(totalPemasukan.value, totalPengeluaran.value)
    createDonutChart(pengeluaranData)
    await createLineChart()

  } catch (error) {
    console.error('Error loading data:', error)
    toast.error('Gagal memuat data grafik')
    loading.value = false
  }
}

// 1. Bar Chart - Pemasukan vs Pengeluaran
function createBarChart(pemasukan, pengeluaran) {
  if (!barChart.value) {
    console.error('barChart ref not found')
    return
  }

  // Destroy existing chart
  if (barChartInstance) {
    barChartInstance.destroy()
  }

  console.log('Creating bar chart with:', pemasukan, pengeluaran)

  try {
    const ctx = barChart.value.getContext('2d')
    barChartInstance = new Chart(ctx, {
      type: 'bar',
    data: {
      labels: ['Pemasukan', 'Pengeluaran'],
      datasets: [{
        label: 'Jumlah (Rp)',
        data: [pemasukan, pengeluaran],
        backgroundColor: [
          'rgba(34, 197, 94, 0.7)',
          'rgba(239, 68, 68, 0.7)'
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(239, 68, 68)'
        ],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return formatCurrency(context.parsed.y)
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return 'Rp ' + (value / 1000000).toFixed(1) + 'jt'
            }
          }
        }
      }
    }
  })
  } catch (error) {
    console.error('Error creating bar chart:', error)
  }
}

// 2. Donut Chart - Pengeluaran per Pos Utama
function createDonutChart(pengeluaranData) {
  if (!donutChart.value) {
    console.error('donutChart ref not found')
    return
  }

  // Destroy existing chart
  if (donutChartInstance) {
    donutChartInstance.destroy()
  }

  console.log('Creating donut chart with data:', pengeluaranData)
  console.log('Type of pengeluaranData:', typeof pengeluaranData, Array.isArray(pengeluaranData))

  // Group by parent pos (pos utama)
  const posMap = {}
  
  if (Array.isArray(pengeluaranData)) {
    pengeluaranData.forEach(item => {
      const posNama = item.pos_keuangan?.nama || 'Lainnya'
      if (!posMap[posNama]) {
        posMap[posNama] = 0
      }
      posMap[posNama] += parseFloat(item.nominal || 0)
    })
  }

  const labels = Object.keys(posMap)
  const values = Object.values(posMap)

  console.log('Donut chart labels:', labels)
  console.log('Donut chart values:', values)
  console.log('About to check labels.length')

  // Jika tidak ada data, jangan buat chart
  if (labels.length === 0) {
    console.warn('No data for donut chart')
    return
  }

  console.log('Generating colors...')

  // Generate colors
  const colors = [
    'rgba(239, 68, 68, 0.7)',
    'rgba(249, 115, 22, 0.7)',
    'rgba(234, 179, 8, 0.7)',
    'rgba(34, 197, 94, 0.7)',
    'rgba(59, 130, 246, 0.7)',
    'rgba(168, 85, 247, 0.7)',
    'rgba(236, 72, 153, 0.7)',
  ]

  console.log('About to create donut chart, colors:', colors)
  console.log('donutChart.value:', donutChart.value)

  try {
    console.log('Getting canvas context...')
    const ctx = donutChart.value.getContext('2d')
    console.log('Creating Chart instance...')
    donutChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderColor: '#fff',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 10,
            font: {
              size: 11
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || ''
              const value = formatCurrency(context.parsed)
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = ((context.parsed / total) * 100).toFixed(1)
              return `${label}: ${value} (${percentage}%)`
            }
          }
        }
      }
    }
  })
  } catch (error) {
    console.error('Error creating donut chart:', error)
  }
}

// 3. Line Chart - Tren 12 Bulan
async function createLineChart() {
  if (!lineChart.value) {
    console.error('lineChart ref not found')
    return
  }

  // Destroy existing chart
  if (lineChartInstance) {
    lineChartInstance.destroy()
  }

  console.log('Creating line chart...')

  try {
    // Get data for last 12 months
    const months = []
    const now = new Date()
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push({
        label: date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
        startDate: new Date(date.getFullYear(), date.getMonth(), 1).toISOString().slice(0, 10),
        endDate: new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().slice(0, 10)
      })
    }

    const pemasukanPerBulan = []
    const pengeluaranPerBulan = []
    const saldoPerBulan = []

    // Fetch data for each month
    for (const month of months) {
      // Pemasukan (join dengan pembayaran untuk tanggal)
      const { data: pemasukanData } = await supabase
        .from('pembayaran_detail')
        .select('nominal, pembayaran!inner(tanggal)')
        .gte('pembayaran.tanggal', month.startDate + 'T00:00:00')
        .lte('pembayaran.tanggal', month.endDate + 'T23:59:59')
      
      const pemasukan = pemasukanData?.reduce((sum, item) => sum + parseFloat(item.nominal || 0), 0) || 0

      // Pengeluaran
      const { data: pengeluaranData } = await supabase
        .from('pengeluaran')
        .select('nominal')
        .gte('tanggal', month.startDate + 'T00:00:00')
        .lte('tanggal', month.endDate + 'T23:59:59')
      
      const pengeluaran = pengeluaranData?.reduce((sum, item) => sum + parseFloat(item.nominal || 0), 0) || 0

      pemasukanPerBulan.push(pemasukan)
      pengeluaranPerBulan.push(pengeluaran)
      saldoPerBulan.push(pemasukan - pengeluaran)
    }

    const ctx = lineChart.value.getContext('2d')
    lineChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months.map(m => m.label),
        datasets: [
          {
            label: 'Pemasukan',
            data: pemasukanPerBulan,
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.3,
            fill: true
          },
          {
            label: 'Pengeluaran',
            data: pengeluaranPerBulan,
            borderColor: 'rgb(239, 68, 68)',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            tension: 0.3,
            fill: true
          },
          {
            label: 'Saldo',
            data: saldoPerBulan,
            borderColor: 'rgb(59, 130, 246)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.3,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return context.dataset.label + ': ' + formatCurrency(context.parsed.y)
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return 'Rp ' + (value / 1000000).toFixed(1) + 'jt'
              }
            }
          }
        }
      }
    })

  } catch (error) {
    console.error('Error creating line chart:', error)
  }
}

onMounted(() => {
  initializeFilters()
  loadData()
})
</script>

<style scoped>
.card {
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-header {
  border-radius: 8px 8px 0 0;
}

canvas {
  width: 100% !important;
  height: auto !important;
}
</style>

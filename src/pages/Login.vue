<template>
  <div class="login-page min-vh-100 d-flex">
    <!-- Left Side - Branding -->
    <div class="left-side d-none d-lg-flex flex-column justify-content-center align-items-center text-white p-5">
      <div class="logo-container mb-4">
        <img src="/logo.png" alt="Logo" class="logo-image" />
      </div>
      <h2 class="fw-bold mb-3">Sistem Keuangan</h2>
      <h4 class="mb-4">Pondok Pesantren</h4>
      <p class="text-center opacity-75 mb-0">
        Kelola keuangan santri, pembayaran SPP, dan laporan keuangan dengan mudah
      </p>
    </div>

    <!-- Right Side - Login Form -->
    <div class="right-side d-flex align-items-center justify-content-center flex-grow-1">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-8 col-lg-6">
            <div class="card border-0 shadow-lg">
              <div class="card-body p-5">
                <!-- Mobile Logo -->
                <div class="text-center mb-4 d-lg-none">
                  <div class="logo-mobile-container mx-auto mb-3">
                    <img src="/logo.png" alt="Logo" class="logo-mobile" />
                  </div>
                  <h4 class="fw-bold text-primary">Sistem Keuangan</h4>
                  <p class="text-muted small">Pondok Pesantren</p>
                </div>

                <div class="text-center mb-4">
                  <h3 class="fw-bold mb-2">Selamat Datang!</h3>
                  <p class="text-muted">Silakan login untuk melanjutkan</p>
                </div>

                <form @submit.prevent="handleLogin">
                  <div class="mb-3">
                    <label for="username" class="form-label fw-semibold">Username</label>
                    <div class="input-group">
                      <span class="input-group-text bg-light border-end-0">
                        <i class="bi bi-person"></i>
                      </span>
                      <input
                        type="text"
                        class="form-control border-start-0 ps-0"
                        id="username"
                        v-model="form.username"
                        placeholder="Masukkan username"
                        required
                        :disabled="loading"
                      />
                    </div>
                  </div>

                  <div class="mb-4">
                    <label for="password" class="form-label fw-semibold">Password</label>
                    <div class="input-group">
                      <span class="input-group-text bg-light border-end-0">
                        <i class="bi bi-lock"></i>
                      </span>
                      <input
                        type="password"
                        class="form-control border-start-0 ps-0"
                        id="password"
                        v-model="form.password"
                        placeholder="Masukkan password"
                        required
                        :disabled="loading"
                      />
                    </div>
                  </div>

                  <div v-if="error" class="alert alert-danger py-2 mb-3">
                    <i class="bi bi-exclamation-circle me-2"></i>{{ error }}
                  </div>

                  <button
                    type="submit"
                    class="btn btn-primary-custom w-100 py-3 fw-semibold"
                    :disabled="loading"
                  >
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="bi bi-box-arrow-in-right me-2"></i>
                    {{ loading ? 'Memproses...' : 'Login Sekarang' }}
                  </button>
                </form>
              </div>
            </div>

            <div class="text-center mt-4 text-muted">
              <small>
                <i class="bi bi-shield-check me-1"></i>
                &copy; 2025 Sistem Keuangan Pondok Pesantren
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToast } from '../composables/useToast'

const router = useRouter()
const authStore = useAuthStore()
const { success, error: showError } = useToast()

const form = ref({
  username: '',
  password: ''
})

const error = ref('')
const loading = ref(false)

const handleLogin = async () => {
  try {
    error.value = ''
    loading.value = true
    
    await authStore.login(form.value.username, form.value.password)
    
    // Save to localStorage
    localStorage.setItem('user', JSON.stringify(authStore.user))
    
    // Show success message
    success('Login berhasil! Mengalihkan ke dashboard...')
    
    // Redirect to dashboard
    setTimeout(() => {
      router.push('/')
    }, 500)
  } catch (err) {
    error.value = err.message || 'Login gagal. Silakan coba lagi.'
    showError(err.message || 'Login gagal. Silakan coba lagi.')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  background: #f8f9fa;
}

/* Left Side - Branding */
.left-side {
  width: 45%;
  background: linear-gradient(180deg, #0652DD 0%, #0441b8 100%);
  position: relative;
  overflow: hidden;
}

.left-side::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  animation: pulse 15s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(1.1) rotate(5deg); }
}

.logo-container {
  position: relative;
  z-index: 1;
  animation: float 3s ease-in-out infinite;
}

.logo-image {
  width: 150px;
  height: 150px;
  object-fit: contain;
  filter: drop-shadow(0 10px 30px rgba(0, 0, 0, 0.3));
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.logo-mobile-container {
  width: 100px;
  height: 100px;
  background: white;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(6, 82, 221, 0.2);
  padding: 10px;
}

.logo-mobile {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Right Side - Form */
.right-side {
  background: #f8f9fa;
}

.card {
  border-radius: 20px;
  overflow: hidden;
}

.card-body {
  background: white;
}

.input-group-text {
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  color: #6c757d;
}

.form-control {
  border: 1px solid #dee2e6;
  padding: 0.75rem 1rem;
  font-size: 1rem;
}

.form-control:focus {
  border-color: #0652DD;
  box-shadow: 0 0 0 0.2rem rgba(6, 82, 221, 0.15);
}

.input-group .form-control.border-start-0:focus {
  border-left-color: #dee2e6;
}

.input-group:focus-within .input-group-text {
  border-color: #0652DD;
  background: rgba(6, 82, 221, 0.05);
  color: #0652DD;
}

.btn-primary-custom {
  background: linear-gradient(135deg, #0652DD 0%, #0441b8 100%);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 1.1rem;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(6, 82, 221, 0.3);
}

.btn-primary-custom:hover:not(:disabled) {
  background: linear-gradient(135deg, #0441b8 0%, #0652DD 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(6, 82, 221, 0.4);
}

.btn-primary-custom:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.alert-danger {
  border-radius: 10px;
  border-left: 4px solid #dc3545;
}

/* Responsive */
@media (max-width: 991px) {
  .left-side {
    display: none !important;
  }
}
</style>

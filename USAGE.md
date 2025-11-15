# Dokumentasi Penggunaan Komponen dan Utilities

## Toast Notification

### Import
```javascript
import { useToast } from '@/composables/useToast'
```

### Penggunaan
```javascript
const { success, error, warning, info } = useToast()

// Success notification
success('Data berhasil disimpan!')

// Error notification
error('Terjadi kesalahan saat menyimpan data')

// Warning notification
warning('Perhatian: Data akan dihapus permanen')

// Info notification
info('Proses sedang berjalan...')

// Custom duration (default 3000ms)
success('Berhasil!', 5000)
```

## Helper Functions

### Import
```javascript
import { 
  formatCurrency, 
  formatDate, 
  formatDateTime,
  hasPermission,
  isValidEmail,
  generatePassword
} from '@/utils/helpers'
```

### Penggunaan

#### Format Currency
```javascript
const amount = 1500000
const formatted = formatCurrency(amount)
// Output: Rp1.500.000
```

#### Format Date
```javascript
const date = '2025-11-14'
const formatted = formatDate(date)
// Output: 14 November 2025
```

#### Format DateTime
```javascript
const datetime = '2025-11-14T10:30:00'
const formatted = formatDateTime(datetime)
// Output: 14 November 2025, 10:30
```

#### Check Permission
```javascript
const user = authStore.userData
const canManageUsers = hasPermission(user, 'manage_users')
// SuperAdmin always returns true
```

#### Validate Email
```javascript
const email = 'user@example.com'
const isValid = isValidEmail(email)
// Output: true
```

#### Generate Password
```javascript
const password = generatePassword(12)
// Output: random password dengan panjang 12 karakter
```

## Supabase Client

### Import
```javascript
import { supabase } from '@/api/supabase'
```

### Query Data
```javascript
// Get all data
const { data, error } = await supabase
  .from('users')
  .select('*')

// Get with filter
const { data, error } = await supabase
  .from('users')
  .select('*, roles(*)')
  .eq('status', 'AKTIF')

// Get single record
const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)
  .single()
```

### Insert Data
```javascript
const { data, error } = await supabase
  .from('users')
  .insert([
    { 
      username: 'newuser',
      password: 'password123',
      nama: 'New User',
      role_id: 2,
      status: 'AKTIF'
    }
  ])
  .select()
```

### Update Data
```javascript
const { data, error } = await supabase
  .from('users')
  .update({ nama: 'Updated Name' })
  .eq('id', userId)
```

### Delete Data
```javascript
const { data, error } = await supabase
  .from('users')
  .delete()
  .eq('id', userId)
```

## Auth Store

### Import
```javascript
import { useAuthStore } from '@/stores/auth'
```

### Penggunaan
```javascript
const authStore = useAuthStore()

// Login
await authStore.login(username, password)

// Logout
authStore.logout()

// Check authentication
authStore.checkAuth()

// Get current user
const user = authStore.user
const userData = authStore.userData

// Check if authenticated
const isLoggedIn = authStore.isAuthenticated

// Check if superadmin
const isSuperAdmin = authStore.isSuperAdmin
```

## Router Guard

Router sudah dikonfigurasi dengan navigation guard. Untuk menambahkan route baru:

```javascript
{
  path: '/new-page',
  name: 'newpage',
  component: () => import('../pages/NewPage.vue'),
  meta: { requiresAuth: true } // Memerlukan login
}
```

Atau untuk halaman publik:
```javascript
{
  path: '/public-page',
  name: 'publicpage',
  component: () => import('../pages/PublicPage.vue'),
  meta: { requiresAuth: false } // Tidak memerlukan login
}
```

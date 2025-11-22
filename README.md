# ☕ CoffeeShop Backend API

Backend API untuk sistem manajemen coffee shop yang dibangun dengan Node.js, Express.js, dan Supabase sebagai database.

## 📋 Daftar Isi

- [Fitur](#-fitur)
- [Teknologi](#-teknologi)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Struktur Project](#-struktur-project)
- [Dokumentasi API](#-dokumentasi-api)
- [Contoh Penggunaan](#-contoh-penggunaan)
- [Error Handling](#-error-handling)
- [Autentikasi](#-autentikasi)

## ✨ Fitur

- 🔐 **Autentikasi & Authorization** - Sistem login/register dengan JWT dan role-based access control
- 📦 **Manajemen Produk** - CRUD untuk produk kopi dengan kategori
- 🛒 **Sistem Pemesanan** - Pembuatan order dengan validasi stock dan perhitungan otomatis
- 📊 **Manajemen Order** - Tracking status order untuk customer, staff, dan admin
- 🏷️ **Kategori Produk** - Pengelolaan kategori produk
- 👥 **Multi-role** - Support untuk Customer, Staff, dan Admin dengan permission berbeda

## 🛠 Teknologi

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Supabase** - Database (PostgreSQL) dan Backend-as-a-Service
- **JWT** - JSON Web Token untuk autentikasi
- **bcryptjs** - Password hashing
- **CORS** - Cross-Origin Resource Sharing
- **dotenv** - Environment variables management

## 📦 Instalasi

### Prerequisites

- Node.js (v14 atau lebih tinggi)
- npm atau yarn
- Akun Supabase (untuk database)

### Langkah-langkah Instalasi

1. **Clone repository atau download project**
   ```bash
   git clone <repository-url>
   cd backend-coffee
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   
   Buat file `.env` di root directory dengan konten berikut:
   ```env
   PORT=3000
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   SUPABASE_URL=your-supabase-project-url
   SUPABASE_SERVICE_KEY=your-supabase-service-role-key
   ```

4. **Setup Database di Supabase**
   
   Pastikan Anda sudah membuat tabel-tabel berikut di Supabase:
   - `users` - untuk menyimpan data user
   - `categories` - untuk kategori produk
   - `products` - untuk produk kopi
   - `orders` - untuk data pesanan
   - `order_items` - untuk detail item dalam pesanan

5. **Jalankan server**
   ```bash
   # Development mode (dengan auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Verifikasi instalasi**
   
   Buka browser atau gunakan curl:
   ```bash
   curl http://localhost:3000/api/health
   ```
   
   Response yang diharapkan:
   ```json
   {
     "message": "CoffeeShop API is running!",
     "timestamp": "2024-01-01T00:00:00.000Z"
   }
   ```

## ⚙️ Konfigurasi

### Environment Variables

| Variable | Deskripsi | Required |
|----------|-----------|----------|
| `PORT` | Port untuk menjalankan server (default: 3000) | No |
| `JWT_SECRET` | Secret key untuk JWT token | Yes |
| `SUPABASE_URL` | URL project Supabase Anda | Yes |
| `SUPABASE_SERVICE_KEY` | Service role key dari Supabase | Yes |

### Database Schema

Pastikan struktur tabel di Supabase sesuai dengan kebutuhan API. Berikut adalah contoh struktur minimal:

**Tabel: users**
- `id` (uuid, primary key)
- `username` (text, unique)
- `email` (text, unique)
- `password_hash` (text)
- `full_name` (text)
- `phone` (text)
- `role` (text: 'customer', 'staff', 'admin')
- `created_at` (timestamp)

**Tabel: categories**
- `id` (uuid, primary key)
- `name` (text)
- `description` (text)
- `image_url` (text)
- `is_active` (boolean)
- `created_at` (timestamp)

**Tabel: products**
- `id` (uuid, primary key)
- `name` (text)
- `description` (text)
- `price` (numeric)
- `stock` (integer)
- `category_id` (uuid, foreign key)
- `image_url` (text)
- `is_available` (boolean)
- `created_at` (timestamp)

**Tabel: orders**
- `id` (uuid, primary key)
- `user_id` (uuid, foreign key)
- `total_amount` (numeric)
- `payment_method` (text)
- `status` (text: 'pending', 'processing', 'ready', 'completed', 'cancelled')
- `order_type` (text: 'dine_in', 'takeaway', 'delivery')
- `table_number` (integer)
- `notes` (text)
- `created_at` (timestamp)

**Tabel: order_items**
- `id` (uuid, primary key)
- `order_id` (uuid, foreign key)
- `product_id` (uuid, foreign key)
- `quantity` (integer)
- `unit_price` (numeric)
- `subtotal` (numeric)
- `special_instructions` (text)

## 📁 Struktur Project

```
backend-coffee/
├── config/
│   └── supabase.js          # Konfigurasi Supabase client
├── controllers/
│   ├── authController.js     # Controller untuk autentikasi
│   ├── productController.js  # Controller untuk produk
│   ├── orderController.js    # Controller untuk order
│   └── categoryController.js  # Controller untuk kategori
├── middleware/
│   └── auth.js               # Middleware autentikasi & authorization
├── routes/
│   ├── auth.js               # Routes untuk autentikasi
│   ├── products.js           # Routes untuk produk
│   ├── orders.js             # Routes untuk order
│   └── categories.js          # Routes untuk kategori
├── views/
│   └── index.html            # Frontend demo untuk testing
├── server.js                 # Entry point aplikasi
├── package.json              # Dependencies dan scripts
└── README.md                 # Dokumentasi
```

## 📚 Dokumentasi API

Base URL: `http://localhost:3000/api`

### 🔐 Autentikasi (`/api/auth`)

#### Register User
**POST** `/api/auth/register`

Mendaftarkan user baru.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "phone": "08123456789",
  "role": "customer"
}
```

**Response Success (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "customer",
    "full_name": "John Doe"
  },
  "token": "jwt-token-here"
}
```

**Response Error (400):**
```json
{
  "error": "Username or email already exists"
}
```

---

#### Login User
**POST** `/api/auth/login`

Login dengan username atau email.

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

**Response Success (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "customer",
    "full_name": "John Doe"
  },
  "token": "jwt-token-here"
}
```

**Response Error (401):**
```json
{
  "error": "Invalid credentials"
}
```

---

#### Get Profile
**GET** `/api/auth/profile`

Mendapatkan profil user yang sedang login.

**Headers:**
```
Authorization: Bearer <token>
```

**Response Success (200):**
```json
{
  "user": {
    "id": "uuid",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "customer",
    "full_name": "John Doe",
    "phone": "08123456789",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 📦 Produk (`/api/products`)

#### Get All Products
**GET** `/api/products`

Mendapatkan daftar semua produk.

**Query Parameters:**
- `category_id` (optional) - Filter by category
- `available` (optional) - Filter by availability (`true`/`false`)

**Example:**
```
GET /api/products?category_id=uuid&available=true
```

**Response Success (200):**
```json
{
  "products": [
    {
      "id": "uuid",
      "name": "Espresso",
      "description": "Strong coffee",
      "price": 25000,
      "stock": 100,
      "category_id": "uuid",
      "image_url": "https://...",
      "is_available": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "categories": {
        "id": "uuid",
        "name": "Hot Coffee",
        "description": "Hot coffee drinks"
      }
    }
  ]
}
```

---

#### Get Product by ID
**GET** `/api/products/:id`

Mendapatkan detail produk berdasarkan ID.

**Response Success (200):**
```json
{
  "product": {
    "id": "uuid",
    "name": "Espresso",
    "description": "Strong coffee",
    "price": 25000,
    "stock": 100,
    "category_id": "uuid",
    "image_url": "https://...",
    "is_available": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "categories": {
      "id": "uuid",
      "name": "Hot Coffee",
      "description": "Hot coffee drinks"
    }
  }
}
```

---

#### Create Product
**POST** `/api/products`

Membuat produk baru. **Hanya untuk Admin dan Staff.**

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Cappuccino",
  "description": "Espresso with steamed milk",
  "price": 30000,
  "stock": 50,
  "category_id": "uuid",
  "image_url": "https://...",
  "is_available": true
}
```

**Response Success (201):**
```json
{
  "message": "Product created successfully",
  "product": {
    "id": "uuid",
    "name": "Cappuccino",
    ...
  }
}
```

---

#### Update Product
**PUT** `/api/products/:id`

Mengupdate produk. **Hanya untuk Admin dan Staff.**

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Cappuccino Updated",
  "price": 32000,
  "stock": 60
}
```

**Response Success (200):**
```json
{
  "message": "Product updated successfully",
  "product": {
    "id": "uuid",
    "name": "Cappuccino Updated",
    ...
  }
}
```

---

### 🛒 Order (`/api/orders`)

#### Create Order
**POST** `/api/orders`

Membuat pesanan baru. **Memerlukan autentikasi.**

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2,
      "special_instructions": "Extra sugar"
    },
    {
      "product_id": "uuid",
      "quantity": 1
    }
  ],
  "payment_method": "cash",
  "order_type": "dine_in",
  "table_number": 5,
  "notes": "Please serve quickly"
}
```

**Response Success (201):**
```json
{
  "message": "Order created successfully",
  "order": {
    "id": "uuid",
    "user_id": "uuid",
    "total_amount": 80000,
    "status": "pending",
    "order_type": "dine_in",
    "table_number": 5,
    "created_at": "2024-01-01T00:00:00.000Z",
    "order_items": [
      {
        "id": "uuid",
        "product_id": "uuid",
        "quantity": 2,
        "unit_price": 30000,
        "subtotal": 60000,
        "products": {
          "id": "uuid",
          "name": "Cappuccino",
          "price": 30000
        }
      }
    ]
  }
}
```

---

#### Get My Orders
**GET** `/api/orders/my-orders`

Mendapatkan daftar pesanan user yang sedang login.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional) - Filter by status
- `limit` (optional) - Jumlah data per page (default: 10)
- `page` (optional) - Nomor halaman (default: 1)

**Response Success (200):**
```json
{
  "orders": [
    {
      "id": "uuid",
      "total_amount": 80000,
      "status": "pending",
      "created_at": "2024-01-01T00:00:00.000Z",
      "order_items": [...]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5
  }
}
```

---

#### Get All Orders
**GET** `/api/orders`

Mendapatkan semua pesanan. **Hanya untuk Admin dan Staff.**

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional) - Filter by status
- `limit` (optional) - Jumlah data per page (default: 10)
- `page` (optional) - Nomor halaman (default: 1)

---

#### Update Order Status
**PATCH** `/api/orders/:id/status`

Mengupdate status pesanan. **Hanya untuk Admin dan Staff.**

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "processing"
}
```

**Status yang valid:**
- `pending`
- `processing`
- `ready`
- `completed`
- `cancelled`

**Response Success (200):**
```json
{
  "message": "Order status updated successfully",
  "order": {
    "id": "uuid",
    "status": "processing",
    ...
  }
}
```

---

### 🏷️ Kategori (`/api/categories`)

#### Get All Categories
**GET** `/api/categories`

Mendapatkan daftar semua kategori.

**Query Parameters:**
- `active` (optional) - Filter by active status (`true`/`false`)

**Response Success (200):**
```json
{
  "categories": [
    {
      "id": "uuid",
      "name": "Hot Coffee",
      "description": "Hot coffee drinks",
      "image_url": "https://...",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

#### Create Category
**POST** `/api/categories`

Membuat kategori baru. **Hanya untuk Admin.**

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Cold Coffee",
  "description": "Cold coffee drinks",
  "image_url": "https://..."
}
```

**Response Success (201):**
```json
{
  "message": "Category created successfully",
  "category": {
    "id": "uuid",
    "name": "Cold Coffee",
    ...
  }
}
```

---

## 💡 Contoh Penggunaan

### Menggunakan cURL

#### 1. Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "password123",
    "full_name": "John Doe",
    "role": "customer"
  }'
```

#### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "password": "password123"
  }'
```

#### 3. Get Products (Public)
```bash
curl http://localhost:3000/api/products
```

#### 4. Create Order (Authenticated)
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "items": [
      {
        "product_id": "product-uuid",
        "quantity": 2
      }
    ],
    "payment_method": "cash",
    "order_type": "dine_in"
  }'
```

### Menggunakan JavaScript (Fetch API)

```javascript
// Login
const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    username: 'johndoe',
    password: 'password123'
  })
});

const loginData = await loginResponse.json();
const token = loginData.token;

// Get Products
const productsResponse = await fetch('http://localhost:3000/api/products');
const productsData = await productsResponse.json();
console.log(productsData.products);

// Create Order
const orderResponse = await fetch('http://localhost:3000/api/orders', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    items: [
      {
        product_id: 'product-uuid',
        quantity: 2
      }
    ],
    payment_method: 'cash',
    order_type: 'dine_in'
  })
});

const orderData = await orderResponse.json();
console.log(orderData);
```

## 🔒 Autentikasi

API menggunakan JWT (JSON Web Token) untuk autentikasi. Setelah login atau register, Anda akan menerima token yang harus disertakan di header setiap request yang memerlukan autentikasi.

### Format Header
```
Authorization: Bearer <your-jwt-token>
```

### Role-Based Access Control

- **Customer**: Dapat membuat order dan melihat order sendiri
- **Staff**: Semua akses customer + dapat melihat semua order dan update status order
- **Admin**: Semua akses staff + dapat membuat/update produk dan kategori

## ⚠️ Error Handling

API mengembalikan error dalam format JSON dengan status code HTTP yang sesuai:

### Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid credentials atau missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

### Format Error Response

```json
{
  "error": "Error message here"
}
```

### Contoh Error Responses

**401 Unauthorized:**
```json
{
  "error": "Invalid credentials"
}
```

**403 Forbidden:**
```json
{
  "error": "Insufficient permissions"
}
```

**400 Bad Request:**
```json
{
  "error": "Items are required and must be a non-empty array"
}
```

## 🧪 Testing

Anda dapat menggunakan file `views/index.html` untuk testing API secara visual. Buka file tersebut di browser setelah server berjalan.

Atau gunakan tools seperti:
- **Postman** - API testing tool
- **Thunder Client** - VS Code extension
- **curl** - Command line tool
- **Insomnia** - API client

## 📝 Notes

- Pastikan JWT_SECRET di `.env` menggunakan string yang kuat dan unik
- Jangan commit file `.env` ke repository
- Service key Supabase memiliki akses penuh ke database, jaga kerahasiaannya
- Token JWT memiliki expiry time 24 jam
- Password di-hash menggunakan bcrypt dengan salt rounds 10

## 🤝 Kontribusi

Jika Anda ingin berkontribusi pada project ini, silakan:
1. Fork repository
2. Buat branch untuk fitur baru
3. Commit perubahan
4. Push ke branch
5. Buat Pull Request

## 📄 License

Project ini menggunakan license MIT.

## 👤 Author

CoffeeShop Backend Team

---

**Happy Coding! ☕**


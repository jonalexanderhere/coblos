# 🗳️ Sistem Pemilihan Digital OSIS

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://www.netlify.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **Sistem pemilihan digital yang modern, aman, dan real-time untuk pemilihan Ketua dan Wakil Ketua OSIS**

## ✨ Fitur Utama

### 🎯 **Pemilihan Digital**
- **Interface Modern** - Desain glassmorphism dengan animasi smooth
- **3 Paslon Kandidat** - Sistem pasangan ketua dan wakil ketua
- **Validasi Real-time** - Pengecekan data pemilih secara otomatis
- **Konfirmasi Voting** - Modal konfirmasi untuk memastikan pilihan

### 📊 **Visualisasi Data**
- **Chart Interaktif** - Grafik doughnut real-time dengan Chart.js
- **Statistik Live** - Update otomatis setiap detik
- **Tabel Pemilih** - Daftar lengkap dengan timestamp
- **Export Data** - Download hasil dalam format JSON/CSV

### 🔄 **Real-time & Sync**
- **Cross-Device Sync** - Sinkronisasi otomatis antar device
- **Multi-Tab Support** - Bekerja di multiple browser tab
- **Performance Optimized** - Throttling dan debouncing untuk performa optimal
- **Memory Management** - Monitoring dan cleanup otomatis

### 🛡️ **Keamanan & Validasi**
- **Data Validation** - Validasi input nama dan kelas
- **Test Data Filter** - Otomatis menghapus data test
- **Local Storage** - Data tersimpan aman di browser
- **Type Safety** - Full TypeScript dengan strict checking

## 🚀 Teknologi

### **Frontend**
- **TypeScript** - Type safety dan modern JavaScript
- **HTML5** - Semantic markup dan accessibility
- **CSS3** - Modern styling dengan glassmorphism
- **Chart.js** - Interactive data visualization

### **Architecture**
- **Modular Design** - Separation of concerns
- **Real-time Manager** - Event-driven updates
- **Performance Monitor** - Optimization tracking
- **DOM Batcher** - Efficient rendering

### **Development**
- **ES2022** - Latest JavaScript features
- **Strict TypeScript** - Comprehensive type checking
- **Performance API** - Browser performance monitoring
- **Netlify Ready** - Easy deployment configuration

## 📁 Struktur Project

```
📦 sistem-pemilihan-osis/
├── 📁 src/                    # TypeScript source files
│   ├── 📄 app.ts             # Main application
│   ├── 📄 voting.ts          # Voting system logic
│   ├── 📄 ui.ts              # UI management
│   ├── 📄 storage.ts         # Data storage
│   ├── 📄 realtime.ts        # Real-time management
│   ├── 📄 performance.ts     # Performance monitoring
│   ├── 📄 types.ts           # TypeScript definitions
│   └── 📄 data.ts            # Static data
├── 📁 dist/                   # Compiled JavaScript
├── 📄 index.html             # Main HTML file
├── 📄 styles.css             # CSS styling
├── 📄 package.json           # Dependencies
├── 📄 tsconfig.json          # TypeScript config
├── 📄 netlify.toml           # Netlify deployment
├── 📄 _redirects             # SPA routing
└── 📄 README.md              # Documentation
```

## 🛠️ Instalasi & Setup

### **Prerequisites**
- Node.js (v16 atau lebih baru)
- npm atau yarn
- Git

### **Local Development**

1. **Clone Repository**
```bash
git clone https://github.com/jonalexanderhere/coblos.git
cd coblos
```

2. **Install Dependencies**
```bash
npm install
```

3. **Build Project**
```bash
npm run build
```

4. **Start Development Server**
```bash
npm run serve
# atau
python -m http.server 8000
```

5. **Access Application**
```
http://localhost:8000
```

### **Production Build**
```bash
npm run build
npm run start
```

## 🎮 Cara Penggunaan

### **1. Pemilihan**
1. Masukkan **Nama** dan **Kelas** pemilih
2. Pilih **Paslon** yang diinginkan (1, 2, atau 3)
3. Klik **Konfirmasi** untuk submit suara
4. Data akan tersimpan dan terupdate real-time

### **2. Monitoring**
- **Tab Hasil** - Lihat grafik dan statistik real-time
- **Tab Data** - Lihat daftar pemilih dan detail voting
- **Export** - Download data dalam format JSON/CSV

### **3. Administrasi**
- **Hapus Data Test** - Bersihkan data testing
- **Reset Data** - Reset semua data pemilihan
- **Export All** - Download semua data sistem

## 📊 Data Structure

### **Voter (Pemilih)**
```typescript
interface Voter {
  studentName: string;    // Nama lengkap
  studentClass: string;   // Kelas
  timestamp: string;      // Waktu pemilihan
}
```

### **Vote (Suara)**
```typescript
interface Vote {
  id: number;            // ID unik
  voter: Voter;          // Data pemilih
  paslon: number;        // Pilihan (1-3)
  timestamp: string;     // Waktu voting
}
```

### **Candidate (Kandidat)**
```typescript
interface Candidate {
  id: number;            // ID kandidat
  name: string;          // Nama kandidat
  position: string;      // Posisi (Ketua/Wakil)
  paslon: number;        // Nomor paslon (1-3)
  votes: number;         // Jumlah suara
  image: string;         // Path gambar
}
```

## 🔧 Konfigurasi

### **TypeScript Config**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

### **Netlify Deployment**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
```

## 📈 Performance

### **Optimizations**
- **Real-time Updates** - 1 detik interval
- **DOM Batching** - Efficient rendering
- **Memory Monitoring** - Automatic cleanup
- **Throttling** - Prevent excessive updates
- **Debouncing** - Smooth user interactions

### **Metrics**
- **Render Time** - < 50ms average
- **Memory Usage** - < 10MB typical
- **Update Frequency** - 1 second intervals
- **Cross-device Sync** - < 2 seconds latency

## 🚀 Deployment

### **Netlify (Recommended)**
1. Connect GitHub repository
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy automatically on push

### **Manual Deployment**
1. Build project: `npm run build`
2. Upload `dist/` folder to web server
3. Configure server for SPA routing

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

## 👥 Tim Pengembang

**TJKT dan MPK** - *Sistem Pemilihan Digital OSIS*

- **Frontend Development** - TypeScript, HTML5, CSS3
- **Real-time System** - WebSocket, LocalStorage
- **Performance Optimization** - Monitoring, Batching
- **UI/UX Design** - Modern, Responsive, Accessible

## 📞 Support

Jika mengalami masalah atau memiliki pertanyaan:

1. **Issues** - Buat issue di GitHub
2. **Documentation** - Baca dokumentasi lengkap
3. **Community** - Bergabung dengan komunitas

---

<div align="center">

**⭐ Star repository ini jika membantu!**

Made with ❤️ by **TJKT dan MPK**

</div>
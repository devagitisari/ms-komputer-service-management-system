# Debug Update Progress Teknisi

## Langkah-langkah debugging:

### 1. Cek authentication teknisi
```bash
# Di browser console atau network tab, pastikan request memiliki:
# - Authorization header dengan token teknisi
# - Token masih valid (belum expired)
```

### 2. Cek data yang dikirim
Pastikan data yang dikirim ke endpoint mengikuti format ini:
```javascript
{
    "status": "diproses" | "selesai",
    "catatan": "string (optional)",
    "biaya_jasa": "number (optional)",
    "biaya_sparepart": "number (optional)", 
    "biaya_pemeriksaan": "number (optional)"
}
```

### 3. Cek ownership service
- Pastikan `id_teknisi` di tabel `services` sesuai dengan teknisi yang login
- Pastikan service dengan ID tersebut memang ada

### 4. Cek status service saat ini
- Jika service sudah berstatus "selesai", maka tidak bisa diupdate lagi
- Backend akan return error 400 dengan message "Service sudah selesai"

## Error Messages yang mungkin muncul:

1. **"Service tidak ditemukan atau bukan milik anda"** (404)
   - Service tidak ada, atau
   - Service bukan milik teknisi yang login

2. **"Service sudah selesai"** (400) 
   - Service sudah dalam status "selesai"
   - Tidak bisa diupdate lagi

3. **Validation errors** (422)
   - Status bukan "diproses" atau "selesai"
   - Format data tidak sesuai

## Solusi cepat:

### Option 1: Tambahkan logging di backend
```php
// Di ServiceProgressController->store()
Log::info('Update progress attempt', [
    'service_id' => $id,
    'technician_id' => auth('technician')->id(),
    'request_data' => $request->all()
]);
```

### Option 2: Cek di frontend console
```javascript
// Tambahkan console.log di handleUpdate()
console.log('Sending update:', updateData);
console.log('Service ID:', id);
```

### Option 3: Test endpoint dengan Postman/Insomnia
```
POST /api/technician/services/{id}/progress
Headers:
- Authorization: Bearer {token}
- Content-Type: application/json

Body:
{
    "status": "diproses",
    "catatan": "Test update progress"
}
```
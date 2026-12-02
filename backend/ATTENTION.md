# ⚠️ ATTENTION — Bilinen Hatalar & Önleme Notları

---

## 🚀 Altın Kural: Deploy Öncesi Local Test Et

**Import eksikliği, typo, syntax hatası gibi sorunlar local'de anında görünür — production'da ise "CORS hatası" kılığına bürünür.**

```powershell
# Deno ile local test (Supabase CLI)
npx supabase functions serve --env-file ./dev/.env

# Sonra ayrı terminalde:
curl.exe http://localhost:54321/functions/v1/api/health
```

Local'de şu tür hatalar **server start olurken terminalde direkt görünür:**
```
error: Uncaught ReferenceError: Hono is not defined
    const custompage = new Hono();
                           ^
    at file:///.../routes/custompage.ts:7:26
```

Production'da aynı hata → `WORKER_ERROR 500` → Browser'da CORS hatası görünümü → Saatlerce tanı.

> **Deploy etmeden önce local'de en az bir kez `health` endpoint'ini test et.**

---


Bu dosya `backendexp` projesinde yaşanan gerçek hataların analizini ve tekrarlanmaması için alınması gereken önlemleri içerir.

---

## 🐛 Hata 1: `custompage.ts` — Eksik `Hono` Import'u

### Ne oldu?
`_shared/routes/custompage.ts` dosyasında `Hono` kullanılıyordu ama import edilmemişti:

```ts
// ❌ YANLIŞ — Hono import yok
import { db } from "../db/index.ts";
// ...
const custompage = new Hono(); // ReferenceError: Hono is not defined
```

### Neden bu kadar zor tespit edildi?
Hata bir route **çalışırken** değil, **module yüklenirken** oluştu. Deno Edge Function worker'ı başlatılırken tüm dosyaları import eder — herhangi birinde parse/runtime hatası olursa **tüm worker crash olur**. Sonuç olarak:
- Her isteğe (GET, POST, OPTIONS dahil) `WORKER_ERROR 500` döndü
- Browser bunu **CORS hatası** olarak gördü çünkü 500 response'ta gerekli `Access-Control-*` header'ları eksikti
- Gerçek hata mesajı (`ReferenceError`) ancak Supabase Dashboard loglarında görünüyordu

### Nasıl tespit edildi?
1. Browser console'da CORS hatası → ilk bakışta CORS sorunu gibi görünüyordu
2. `curl.exe` ile OPTIONS isteği manuel gönderildi → `HTTP 500` döndüğü görüldü
3. Response body: `{"code":"WORKER_ERROR","message":"Function exited due to an error (please check logs)"}` → sorunun kod/runtime seviyesinde olduğu anlaşıldı
4. `backend` (çalışan) ile `backendexp` (çalışmayan) arasındaki fark incelendi → `custompage.ts` yeni eklenmişti ve `Hono` import'u yoktu

### Düzeltme
```ts
// ✅ DOĞRU
import { Hono } from "hono"; // ← Bu satır eksikti
import { db } from "../db/index.ts";
// ...
const custompage = new Hono();
```

### ✅ Tekrarlanmaması için kural
> **Yeni bir route dosyası oluştururken her zaman `import { Hono } from "hono"` ile başla.**
> Diğer route dosyalarını (`catalog.ts`, `crm.ts`, vb.) şablon olarak kullan.

---

## 🐛 Hata 2: Supabase CLI — `Access token not provided`

### Ne oldu?
`backendexp` klasöründen ilk kez deploy denendiğinde şu hata alındı:
```
Access token not provided. Supply an access token by running supabase login
or setting the SUPABASE_ACCESS_TOKEN environment variable.
```

`backend` klasöründen aynı komut çalışıyordu çünkü o terminal oturumunda `supabase login` daha önce yapılmıştı.

### Neden oldu?
Supabase CLI auth token'ı global `~/.supabase/` dizininde tutar ama bazen farklı npm versiyonları veya `npx` çağrıları farklı CLI instance'ları kullanabiliyor. `backend`'de daha önce login yapılmış, `backendexp`'te yapılmamıştı.

### Düzeltme
```powershell
cd backendexp
npx supabase login   # Bir kez yapılması yeterli, global olarak saklanır
```

### ✅ Tekrarlanmaması için kural
> Yeni bir klasörden ilk deploy öncesi `npx supabase login` yapıldığını doğrula.

---

## 🐛 Hata 3: CORS Sorunu Gibi Görünen Ama Aslında Farklı Hatalar

### Genel Kural
Browser'da şu hata görünüyorsa:
```
Response to preflight request doesn't pass access control check:
It does not have HTTP ok status.
```

**İlk akla gelen CORS config'i değil!** Önce gerçek HTTP status'u kontrol et:

```powershell
curl.exe -X OPTIONS "https://<proje>.supabase.co/functions/v1/api/<route>" `
  -H "Origin: https://<frontend-domain>" `
  -H "Access-Control-Request-Method: GET" `
  -H "Access-Control-Request-Headers: authorization" `
  -si | Select-String "HTTP|Access-Control"
```

| Response Status | Gerçek Sorun |
|---|---|
| `200` veya `204` | CORS config yanlış |
| `401` | Auth middleware OPTIONS'ı engelliyor |
| `404` | Route yok, Hono cors() OPTIONS'ı handle etmiyor |
| **`500`** | **Worker crash — kod hatası, import eksik, env var yok** |

---

## 📋 Yeni Route Eklerken Kontrol Listesi

Her yeni route dosyası eklendiğinde aşağıdakileri kontrol et:

- [ ] Dosya `import { Hono } from "hono";` ile başlıyor
- [ ] `app.ts`'e hem `import` hem `api.route(...)` eklendi
- [ ] Kullanılan schema tabloları `schema.ts`'e eklendi
- [ ] Deploy sonrası `curl.exe` ile OPTIONS 204 döndüğü doğrulandı
- [ ] Deploy sonrası gerçek bir endpoint GET/POST ile test edildi

---

## 🔍 Hızlı Tanı Komutları

```powershell
# 1. OPTIONS preflight test
curl.exe -X OPTIONS "https://tmfkmckyjvwssxhvbrlx.supabase.co/functions/v1/api/user/profile" -H "Origin: https://notmatik.vercel.app" -H "Access-Control-Request-Method: GET" -H "Access-Control-Request-Headers: authorization" -si

# 2. Worker crash mı kontrol et
curl.exe -s "https://tmfkmckyjvwssxhvbrlx.supabase.co/functions/v1/api/health"
# Beklenen: {"status":"ok","runtime":"deno-edge"}
# Hata: {"code":"WORKER_ERROR",...}

# 3. Deploy
npx supabase functions deploy api --project-ref tmfkmckyjvwssxhvbrlx --no-verify-jwt
```

# MarginTrend

Kurumsal full-stack boilerplate: .NET 10 + Vue 3 / Vite + PostgreSQL.

## Özellikler

- **Vue 3 + DevExtreme** — Dashboard shell, KPI kartları, mock trend tablosu
- **ASP.NET Core API** — JWT kimlik doğrulama, örnek CRUD controller
- **PostgreSQL** — FluentMigrator migration, Dapper repository
- **SignalR** — `NotificationHub` iskeleti
- **Hangfire** — Günlük örnek bakım job'ı, `/hangfire` dashboard

## Proje Yapısı

```
MarginTrend/
├── docker-compose.yml
├── MarginTrend.slnx
└── src/
    ├── MarginTrend.Host/           # API, JWT, SignalR, wwwroot
    ├── MarginTrend.Infrastructure/ # Postgres, Dapper, FluentMigrator, Hangfire job
    └── MarginTrend.UI/
        └── margintrend.ui.client/  # Vue 3 + DevExtreme
```

## Kurulum

```bash
dotnet restore
dotnet build
```

PostgreSQL (Docker, host portu **5433** — yerel PostgreSQL ile çakışmayı önler):

```bash
docker compose up -d
```

Frontend:

```bash
cd src/MarginTrend.UI/margintrend.ui.client
npm install
npm run build
```

## Çalıştırma

**Backend:**

```bash
cd src/MarginTrend.Host
dotnet run
```

API: `http://localhost:14000`

**Frontend (geliştirme):**

```bash
cd src/MarginTrend.UI/margintrend.ui.client
npm run dev
```

Vite dev sunucusu: `http://localhost:60000` — `/api`, `/hubs`, `/hangfire` istekleri backend'e proxy edilir.

## Kimlik Doğrulama

Varsayılan kullanıcı: `admin` / `admin` (`appsettings.json` → `AdminAuth`)

JWT cookie: `margintrend-token`

## API Örnekleri

| Endpoint | Açıklama |
|----------|----------|
| `POST /api/Auth/login` | Giriş |
| `GET /api/Auth/permissions` | Yetkiler (auth gerekli) |
| `POST /api/Auth/logout` | Çıkış |
| `GET /api/SampleData` | Örnek kayıt listesi |
| `POST /api/SampleData` | Yeni kayıt |
| `PUT /api/SampleData/{id}` | Güncelle |
| `DELETE /api/SampleData/{id}` | Sil |

SignalR hub: `/hubs/notifications`

## Konfigürasyon

`src/MarginTrend.Host/appsettings.json`:

- `ConnectionStrings:Default` — PostgreSQL bağlantısı
- `Kestrel:Endpoints:http:Url` — API portu (varsayılan `14000`)
- `Jwt` — Token ayarları
- `AdminAuth` — Geliştirme kullanıcısı

## Lisans

Bu proje özel bir projedir.

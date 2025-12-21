# Telefon Numarası Doğrulama - Microservices


## Çalıştırma
1. Docker ve docker-compose kurulu olmalı.
2. Proje kökünde çalıştırın: docker-compose up --build
3. Hizmetler ayağa kalktıktan sonra:
    - Frontend: http://localhost:8080
    - API: http://localhost:3000


## API Örnekleri
    - POST /api/phone/validate
    - Gövde: `{ "number": "054153" }`
    - POST /api/registration
    - Gövde: `{ "name":"Ali Veli","email":"ali@example.com","phone":"054153" }`
    - GET /api/phone/count -> Toplam geçerli telefon sayısı
    - GET /api/registrations/recent -> Son kayıtlı kullanıcılar (bonus)


## Notlar
    - DB bağlantı bilgileri docker-compose içinde yer almaktadır. Gerçek teslimde parolaları değiştirmeyi unutmayın.
    - `GET /api/phone/count` endpoint'i sunucu ilk çağrıda brute-force hesaplama yapar ve sonucu cache'ler.
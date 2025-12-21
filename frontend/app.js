const apiBase = 'http://localhost:3000';

async function fetchRecent() {
    try {
        const res = await fetch(`${apiBase}/api/registrations/recent`);
        if (!res.ok) throw new Error('Sunucu hatası');
        const json = await res.json();
        const data = json.data || [];
        const html = data.length ? `
            <table>
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Created</th></tr></thead>
            <tbody>${data.map(r => `<tr><td>${r.id}</td><td>${r.name}</td><td>${r.email}</td><td>${r.phone}</td><td>${new Date(r.created_at).toLocaleString()}</td></tr>`).join('')}</tbody>
            </table>
            ` : '<div>Henüz kayıt yok.</div>';
        document.getElementById('recent').innerHTML = html;
    } catch (err) {
        document.getElementById('recent').innerHTML = '<div>Kayitlar yüklenemedi.</div>';
    }
}

document.getElementById('regForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const messageEl = document.getElementById('message');
    messageEl.textContent = 'Gönderiliyor...';

    try {
        const res = await fetch(`${apiBase}/api/registration`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, phone })
        });
        const json = await res.json();
        if (res.status === 201 && json.status === 'accepted') {
            messageEl.textContent = 'Kayıt başarılı.';
            fetchRecent();
        } else if (res.status === 409) {
            messageEl.textContent = json.message || 'Bu telefon zaten kayıtlı.';
        } else {
            messageEl.textContent = json.message || 'Geçersiz numara, lütfen yeni bir numara deneyin.';
        }
    } catch (err) {
    messageEl.textContent = 'Sunucuya bağlanırken hata oluştu.';
    }
});

fetchRecent();
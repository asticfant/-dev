/* ── Ana JavaScript Dosyası ── */
document.addEventListener('DOMContentLoaded', () => {
  izlemeListesiArayuzunuGuncelle();
  dinamikMakaleOlustur();
  dinamikElestiriOlustur();
});

/* ── Durum Yönetimi (LocalStorage) ──────────── */
const DurumYonetimi = {
  izlemeListesiniAl: () => JSON.parse(localStorage.getItem('sinema_izleme_listesi')) || [],
  filmiDegistir: (baslik) => {
    let liste = DurumYonetimi.izlemeListesiniAl();
    if (liste.includes(baslik)) liste = liste.filter(oge => oge !== baslik);
    else liste.push(baslik);
    localStorage.setItem('sinema_izleme_listesi', JSON.stringify(liste));
    izlemeListesiArayuzunuGuncelle();
  },
  kaydedildiMi: (baslik) => DurumYonetimi.izlemeListesiniAl().includes(baslik)
};

function izlemeListesiArayuzunuGuncelle() {
  document.querySelectorAll('#app-content .card').forEach(kart => {
    const baslikElemani = kart.querySelector('.card__title');
    if (!baslikElemani) return;
    const baslikMetni = baslikElemani.textContent.replace(' ★', '');
    if (DurumYonetimi.kaydedildiMi(baslikMetni)) {
      baslikElemani.textContent = baslikMetni + ' ★';
      baslikElemani.style.color = 'var(--primary)';
    } else {
      baslikElemani.textContent = baslikMetni;
      baslikElemani.style.color = '';
    }
  });
}


/* ── Merkezi Tıklama Yönetimi ─────────────── */
document.addEventListener('click', async (e) => {

  /* 1. Modal */
  const modalTetikleyici = e.target.closest('[data-modal]');
  const arkaPlan = document.getElementById('modal-bg');

  if (modalTetikleyici && arkaPlan) {
    e.preventDefault();
    const veri = modalTetikleyici.dataset;

    const resimElemani  = arkaPlan.querySelector('.modal__img');
    const etiketElemani = arkaPlan.querySelector('.modal__tag');
    const baslikElemani = arkaPlan.querySelector('.modal__title');
    const ozetElemani   = arkaPlan.querySelector('.modal__excerpt');

    if (resimElemani)  { resimElemani.src = veri.img || ''; resimElemani.alt = veri.title || ''; }
    if (etiketElemani) etiketElemani.textContent = veri.tag || '';
    if (baslikElemani) baslikElemani.textContent = veri.title || '';
    if (ozetElemani)   ozetElemani.textContent   = veri.excerpt || '';

    const modalAltKisim = arkaPlan.querySelector('.modal__foot');
    const okumaButonu   = arkaPlan.querySelector('.modal__foot a.btn.btn--primary');

    if (okumaButonu) {
      const eslesenId = veri.article || basliktanMakaleyeHarita[veri.title];
      if (eslesenId && FilmVeritabani[eslesenId]) {
        okumaButonu.href = `critique.html?film=${eslesenId}`;
      } else if (eslesenId && MakaleVeritabani[eslesenId]) {
        okumaButonu.href = `editorial.html?article=${eslesenId}`;
      } else {
        okumaButonu.href = 'comingsoon.html';
      }
    }

    /* İzleme listesi butonu */
    let izlemeButonu = arkaPlan.querySelector('.modal__watch-btn');
    if (!izlemeButonu && modalAltKisim) {
      izlemeButonu = document.createElement('button');
      izlemeButonu.className = 'btn btn--outline modal__watch-btn';
      izlemeButonu.style.marginLeft = '10px';
      modalAltKisim.appendChild(izlemeButonu);
    }
    if (izlemeButonu) {
      izlemeButonu.textContent = DurumYonetimi.kaydedildiMi(veri.title) ? 'Listeden Kaldır' : 'İzleme Listesine Ekle';
      izlemeButonu.onclick = () => {
        DurumYonetimi.filmiDegistir(veri.title);
        izlemeButonu.textContent = DurumYonetimi.kaydedildiMi(veri.title) ? 'Listeden Kaldır' : 'İzleme Listesine Ekle';
      };
    }

    if (resimElemani) {
      resimElemani.style.width          = '100%';
      resimElemani.style.height         = '300px';
      resimElemani.style.objectFit      = 'cover';
      resimElemani.style.objectPosition = 'center center';
    }

    arkaPlan.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    return;
  }

  /* 2. Modal kapat */
  if (arkaPlan && (e.target.closest('.modal__close') || e.target === arkaPlan)) {
    arkaPlan.classList.remove('is-open');
    document.body.style.overflow = '';
    return;
  }

  /* 3. SPA Navigasyon */
  const menuLinki = e.target.closest('a');
  if (menuLinki) {
    const hedefUrl = menuLinki.getAttribute('href');
    if (!hedefUrl || hedefUrl === '#') { e.preventDefault(); return; }

    if (hedefUrl === 'comingsoon.html') {
      e.preventDefault();
      alert('Bu içerik yakında eklenecek! Editörlerimiz üzerinde çalışıyor.');
      return;
    }

    if (hedefUrl.includes('editorial.html')) {
      const makaleId = new URLSearchParams(hedefUrl.split('?')[1] || '').get('article');
      if (!makaleId || !MakaleVeritabani[makaleId]) {
        e.preventDefault();
        alert('Bu içerik yakında eklenecek! Editörlerimiz üzerinde çalışıyor.');
        return;
      }
    }

    if (hedefUrl.includes('critique.html')) {
      const filmId = new URLSearchParams(hedefUrl.split('?')[1] || '').get('film');
      if (!filmId || !FilmVeritabani[filmId]) {
        e.preventDefault();
        alert('Bu içerik yakında eklenecek! Editörlerimiz üzerinde çalışıyor.');
        return;
      }
    }

    const icBaglantiMi = !hedefUrl.startsWith('http') && !hedefUrl.startsWith('mailto:');
    if (icBaglantiMi) {
      e.preventDefault();
      if (arkaPlan && arkaPlan.classList.contains('is-open')) {
        arkaPlan.classList.remove('is-open');
        document.body.style.overflow = '';
      }

      /* app-content yoksa (critiques.html gibi) tam sayfa yönlendirmesi yap */
      if (!document.getElementById('app-content')) {
        window.location.href = hedefUrl;
        return;
      }

      window.history.pushState({}, '', hedefUrl);
      try {
        const getirilecekUrl = hedefUrl.split('?')[0];
        const yanit     = await fetch(getirilecekUrl);
        const htmlMetni = await yanit.text();
        const dokuman   = new DOMParser().parseFromString(htmlMetni, 'text/html');

        dokuman.body.querySelectorAll('nav.nav, footer.footer, #modal-bg').forEach(el => el.remove());
        document.getElementById('app-content').innerHTML = dokuman.body.innerHTML;

        izlemeListesiArayuzunuGuncelle();
        dinamikMakaleOlustur();
        dinamikElestiriOlustur();

        document.querySelectorAll('.nav__link').forEach(l => l.classList.remove('is-active'));
        const aktifLink = document.querySelector(`.nav__link[href="${getirilecekUrl}"]`);
        if (aktifLink) aktifLink.classList.add('is-active');

        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (hata) {
        console.error('Getirme Hatası:', hata);
      }
      return;
    }
  }

  /* 4. Filtre sekmeleri */
  const filtreSekmesi = e.target.closest('.filter-tab');
  if (filtreSekmesi) {
    const sekmeGrubu = filtreSekmesi.closest('.filter-tabs');
    const grup = sekmeGrubu.dataset.group;
    sekmeGrubu.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('is-active'));
    filtreSekmesi.classList.add('is-active');

    if (grup) {
      const filtre = filtreSekmesi.dataset.filter || 'all';
      document.querySelectorAll(`[data-group="${grup}"]`).forEach(oge => {
        if (oge.classList.contains('filter-tabs')) return;
        oge.style.display = (filtre === 'all' || oge.dataset.category === filtre) ? '' : 'none';
      });
    }
  }
});

window.addEventListener('popstate', () => window.location.reload());

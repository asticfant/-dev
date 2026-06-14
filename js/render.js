/* ── Render Katmanı ──────────── */
/* editorial.html ve critique.html sayfalarını veritabanından doldurur */

function dinamikMakaleOlustur() {
  const parametreler = new URLSearchParams(window.location.search);
  const makaleId = parametreler.get('article');

  const baslikElemani = document.getElementById('dyn-title');
  const kategoriElemani = document.getElementById('dyn-category');
  const resimElemani = document.getElementById('dyn-img');
  const icerikElemani = document.getElementById('dyn-content');

  if (!baslikElemani) return;
  if (parametreler.get('film')) return; /* critique.html kendi render'ını yönetir */

  if (makaleId && MakaleVeritabani[makaleId]) {
    const veri = MakaleVeritabani[makaleId];
    baslikElemani.textContent = veri.baslik;
    if (kategoriElemani) {
      kategoriElemani.textContent = veri.kategori;
      kategoriElemani.style.display = 'inline-block';
    }
    if (resimElemani) {
      resimElemani.src = veri.resim;
      resimElemani.alt = veri.baslik;
      resimElemani.style.display = 'block';
    }
    if (icerikElemani) icerikElemani.innerHTML = veri.icerik;
    document.title = veri.baslik + ' — Cinema Vue';
  } else if (makaleId) {
    baslikElemani.textContent = 'Makale Bulunamadı';
    baslikElemani.style.color = '#a10f13';
    if (kategoriElemani) kategoriElemani.style.display = 'none';
    if (resimElemani) resimElemani.parentElement.style.display = 'none';
    if (icerikElemani) icerikElemani.innerHTML = `
      <p>Aradığınız makale mevcut değil veya yakında eklenecek.</p>
      <br>
      <a href="directors.html" class="btn btn--primary" style="text-decoration:none;">Yönetmenlere Dön</a>
    `;
  }
}

function dinamikElestiriOlustur() {
  const icerikElemani = document.getElementById('dyn-content');
  const altbaslikElemani = document.getElementById('dyn-sub');
  if (!icerikElemani || !altbaslikElemani) return; /* critique.html değil */

  const parametreler = new URLSearchParams(window.location.search);
  const filmId = parametreler.get('film') || 'geometry_silence';

  const baslikElemani     = document.getElementById('dyn-title');
  const etiketElemani     = document.getElementById('dyn-tag');
  const tarihElemani      = document.getElementById('dyn-date');
  const sureElemani       = document.getElementById('dyn-readtime');
  const yonetmenElemani   = document.getElementById('dyn-director');
  const posterElemani     = document.getElementById('dyn-poster');
  const stillElemani      = document.getElementById('dyn-still');
  const filmBaslikElemani = document.getElementById('dyn-film-title');
  const filmMetaElemani   = document.getElementById('dyn-film-meta');
  const sNarrative        = document.getElementById('dyn-score-narrative');
  const sCine             = document.getElementById('dyn-score-cine');
  const sPerf             = document.getElementById('dyn-score-perf');
  const sOverall          = document.getElementById('dyn-score-overall');
  const sideDirector      = document.getElementById('dyn-side-director');
  const sideYear          = document.getElementById('dyn-side-year');
  const sideGenre         = document.getElementById('dyn-side-genre');

  if (filmId && FilmVeritabani[filmId]) {
    const veri = FilmVeritabani[filmId];

    if (baslikElemani)     baslikElemani.textContent = veri.baslik;
    if (etiketElemani)     etiketElemani.innerHTML = veri.etiket;
    altbaslikElemani.textContent = veri.altbaslik;
    if (tarihElemani)      tarihElemani.textContent = veri.tarih;
    if (sureElemani)       sureElemani.textContent = veri.okumaSuresi;
    if (yonetmenElemani)   yonetmenElemani.textContent = 'Director: ' + veri.yonetmen;
    if (posterElemani)     { posterElemani.src = veri.poster; posterElemani.alt = veri.baslik + ' poster'; }
    if (stillElemani)      { stillElemani.src = veri.still;  stillElemani.alt  = veri.baslik + ' still';  }
    if (filmBaslikElemani) filmBaslikElemani.textContent = veri.baslik;
    if (filmMetaElemani)   filmMetaElemani.innerHTML = `${veri.filmYili} &middot; ${veri.filmSure} &middot; ${veri.filmTur}`;

    const skorHtml = (d) => `${d}<span style="font-size:14px;font-weight:400;color:var(--outline)">/10</span>`;
    if (sNarrative) sNarrative.innerHTML = skorHtml(veri.skorAnlati);
    if (sCine)      sCine.innerHTML      = skorHtml(veri.skorCine);
    if (sPerf)      sPerf.innerHTML      = skorHtml(veri.skorPerf);
    if (sOverall)   sOverall.textContent = veri.skorGenel;

    icerikElemani.innerHTML = veri.icerik;

    if (sideDirector) sideDirector.textContent = veri.yonetmen;
    if (sideYear)     sideYear.textContent     = veri.filmYili;
    if (sideGenre)    sideGenre.textContent     = veri.filmTur;

    document.title = veri.baslik + ' — Cinema Vue';
  } else {
    if (baslikElemani) { baslikElemani.textContent = 'Eleştiri Bulunamadı'; baslikElemani.style.color = '#a10f13'; }
    if (etiketElemani) etiketElemani.style.display = 'none';
    altbaslikElemani.textContent = '';
    icerikElemani.innerHTML = `
      <p>Aradığınız film eleştirisi mevcut değil veya yakında eklenecek.</p>
      <br>
      <a href="critiques.html" class="btn btn--primary" style="text-decoration:none;">Eleştirilere Dön</a>
    `;
    const stillWrap = stillElemani ? stillElemani.parentElement : null;
    if (stillWrap) stillWrap.style.display = 'none';
    const scorePanel = document.querySelector('.score-panel');
    if (scorePanel) scorePanel.style.display = 'none';
  }
}

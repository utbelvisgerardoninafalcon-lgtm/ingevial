/* ==========================================================
   INGEVIAL · Lógica de interfaz
   Solo presentación: los datos vienen de `Api` (js/api.js).
   ========================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = (n, c = '') => `<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const { esc, fmt12 } = Exporter;
const CFG = Api.config;

const S = {
  user: null, view: 'despacho', mezcla: 'caliente', filtro: 'todas', qRuta: '',
  range: 'hoy', qRep: '', estado: '', page: 1, perPage: 8,
  catalogo: { obras: [], flota: [] }, transit: [], repAll: [], ticket: '',
};

/* ---------------- utilidades ---------------- */
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const avatar = (name, cls = 'av2') => `<div class="${cls}" style="background:linear-gradient(135deg,hsl(${hue(name)} 55% 48%),hsl(${(hue(name) + 40) % 360} 60% 32%))">${esc(initials(name))}</div>`;
const num = v => Number.isInteger(v) ? v : v.toFixed(1);

function toast(title, msg = '', type = 'info') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = `<div><b>${esc(title)}</b>${msg ? `<span>${esc(msg)}</span>` : ''}</div>`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 3800);
}
function openModal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; }
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#exportMenu').hidden = true; $('#sidebar').classList.remove('open'); } });

/* ==========================================================
   LOGIN / SESIÓN
   ========================================================== */
$('#togglePass').addEventListener('click', () => {
  const i = $('#lgPass'), show = i.type === 'password';
  i.type = show ? 'text' : 'password';
  $('#togglePass').innerHTML = ic(show ? 'eyeoff' : 'eye');
});

$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const usuario = $('#lgUser').value.trim(), password = $('#lgPass').value;
  const err = $('#loginError');
  $$('#loginForm .input-ic').forEach(x => x.classList.remove('bad'));
  err.hidden = true;
  // Validación mínima de campos vacíos (las reglas reales irán en el backend)
  if (!usuario || !password) {
    if (!usuario) $('#lgUser').closest('.input-ic').classList.add('bad');
    if (!password) $('#lgPass').closest('.input-ic').classList.add('bad');
    err.textContent = 'Ingresa tu usuario y contraseña para continuar.'; err.hidden = false;
    return;
  }
  const btn = $('#loginBtn'); btn.disabled = true; btn.querySelector('span').textContent = 'VERIFICANDO…';
  try {
    const res = await Api.login({ usuario, password });
    if (res.token) sessionStorage.setItem('ingevial_token', res.token);
    sessionStorage.setItem('ingevial_user', JSON.stringify(res.usuario));
    S.user = res.usuario;
    await enterApp();
  } catch (ex) {
    err.textContent = ex.message || 'No se pudo iniciar sesión.'; err.hidden = false;
  } finally {
    btn.disabled = false; btn.querySelector('span').textContent = 'INGRESAR AL SISTEMA';
  }
});

$('#btnLogout').addEventListener('click', async () => {
  const btn = $('#btnLogout'); btn.disabled = true;
  try { await Api.logout(); } catch (_) {}
  S.user = null; $('#app').hidden = true; $('#login').hidden = false;
  $('#lgPass').value = ''; history.replaceState(null, '', location.pathname);
  btn.disabled = false;
});

async function enterApp() {
  $('#login').hidden = true; $('#app').hidden = false;
  $('#userName').textContent = S.user.nombre; $('#userRole').textContent = S.user.rol;
  $('#userAvatar').textContent = initials(S.user.nombre);
  S.catalogo = await Api.catalogos();
  fillCatalogs();
  await Promise.all([loadTransit(), refreshTicket()]);
  resetForm();
  await renderLast();
  go(location.hash.replace('#', '') || 'despacho', false);
}

/* ==========================================================
   NAVEGACIÓN
   ========================================================== */
function go(view, push = true) {
  if (!['despacho', 'ruta', 'reportes', 'obras'].includes(view)) view = 'despacho';
  S.view = view;
  $$('.view').forEach(v => v.hidden = v.dataset.view !== view);
  $$('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === view));
  $('#sidebar').classList.remove('open');
  if (push) history.replaceState(null, '', '#' + view);
  if (view === 'ruta') renderFleet();
  if (view === 'reportes') loadReport();
  if (view === 'obras') loadObras();
  if (view === 'despacho') renderLast();
  window.scrollTo({ top: 0 });
}
$$('[data-nav]').forEach(b => b.addEventListener('click', () => go(b.dataset.nav)));
$('#btnMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
window.addEventListener('hashchange', () => { if (S.user) go(location.hash.replace('#', ''), false); });

function updateCounts() {
  const n = S.transit.length;
  $$('[data-count="transit"]').forEach(e => e.textContent = n + ' Activas');
  $$('[data-count="transit-n"]').forEach(e => e.textContent = n);
}

/* ==========================================================
   VISTA 1 · NUEVO DESPACHO
   ========================================================== */
function fillCatalogs() {
  $('#dlChoferes').innerHTML = S.catalogo.flota.map(f => `<option value="${esc(f.chofer)}">${esc(f.placa)}</option>`).join('');
  $('#dlPlacas').innerHTML = S.catalogo.flota.map(f => `<option value="${esc(f.placa)}">${esc(f.chofer)}</option>`).join('');
  renderObraOptions('');
  $('#fObra').value = '';
}
function renderObraOptions(filter = '') {
  const box = $('#obraOptions');
  if (!box) return;
  const query = String(filter || '').trim().toLocaleLowerCase('es');
  const items = (S.catalogo?.obras || []).filter(name =>
    String(name).toLocaleLowerCase('es').includes(query));
  box.innerHTML = items.length
    ? items.map((name, index) => `<button type="button" class="obra-option" role="option" data-obra-option="${esc(name)}" aria-selected="false">${esc(name)}</button>`).join('')
    : '<div class="obra-no-options">No se encontraron obras.</div>';
  box.hidden = false;
  $('#fObra').setAttribute('aria-expanded', 'true');
}

function closeObraOptions() {
  const box = $('#obraOptions');
  if (box) box.hidden = true;
  const input = $('#fObra');
  if (input) input.setAttribute('aria-expanded', 'false');
}

function selectObraOption(name) {
  $('#fObra').value = name;
  closeObraOptions();
  $('#fObra').dispatchEvent(new Event('change', { bubbles: true }));
}

$('#fObra').addEventListener('input', () => renderObraOptions($('#fObra').value));
$('#fObra').addEventListener('focus', () => renderObraOptions($('#fObra').value));
$('#fObra').addEventListener('keydown', e => {
  const box = $('#obraOptions');
  const options = [...box.querySelectorAll('[data-obra-option]')];
  const active = box.querySelector('.obra-option.active');
  let index = options.indexOf(active);
  if (e.key === 'ArrowDown') {
    e.preventDefault(); renderObraOptions($('#fObra').value);
    const list = [...box.querySelectorAll('[data-obra-option]')];
    if (list.length) list[Math.min(index + 1, list.length - 1)].classList.add('active');
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (options.length) options[Math.max(index - 1, 0)].classList.add('active');
  } else if (e.key === 'Enter' && !box.hidden && options.length) {
    e.preventDefault();
    const chosen = active || options[0];
    selectObraOption(chosen.dataset.obraOption);
  } else if (e.key === 'Escape') closeObraOptions();
});
$('#btnObraDropdown').addEventListener('click', () => {
  if ($('#obraOptions').hidden) {
    $('#fObra').focus();
    renderObraOptions('');
  } else closeObraOptions();
});
$('#obraOptions').addEventListener('click', e => {
  const option = e.target.closest('[data-obra-option]');
  if (option) selectObraOption(option.dataset.obraOption);
});
document.addEventListener('click', e => {
  if (!e.target.closest('.obra-combo-wrap')) closeObraOptions();
});

async function refreshTicket() {
  S.ticket = (await Api.siguienteTicket()).folio;
  $('#ticketNo').textContent = 'TICKET #' + S.ticket;
}
async function loadTransit() { S.transit = await Api.enRuta(); updateCounts(); }

function setMezcla(m) {
  S.mezcla = m;
  $$('.mix').forEach(b => { const on = b.dataset.mix === m; b.classList.toggle('active', on); b.setAttribute('aria-checked', on); });
  $('#lonaRow').classList.toggle('off', m === 'frio');
  readTemp();
}
$$('.mix').forEach(b => b.addEventListener('click', () => setMezcla(b.dataset.mix)));

function paintTemp(t) {
  const p = $('#tempPanel'), T = CFG.TEMP_CALIENTE;
  p.classList.remove('cold', 'warn', 'bad', 'reading');
  if (S.mezcla === 'frio') {
    p.classList.add('cold');
    $('#tempVal').textContent = 'Ambiente / ' + t; $('#tempUnit').textContent = '°C';
    $('#tempState').textContent = (t >= CFG.TEMP_AMBIENTE.min && t <= CFG.TEMP_AMBIENTE.max) ? 'TEMPERATURA AMBIENTE' : 'FUERA DE CONDICIÓN';
    $('#tempRange').textContent = `Condición de carga: ${CFG.TEMP_AMBIENTE.min}°C - ${CFG.TEMP_AMBIENTE.max}°C`;
  } else {
    $('#tempVal').textContent = t; $('#tempUnit').textContent = '°C';
    $('#tempRange').textContent = `Rango admisible para carga: ${T.admMin}°C - ${T.admMax}°C`;
    if (t >= T.optMin && t <= T.optMax) $('#tempState').textContent = 'ÓPTIMA DE DESCARGA';
    else if (t >= T.admMin && t <= T.admMax) { p.classList.add('warn'); $('#tempState').textContent = 'ADMISIBLE · ATENCIÓN'; }
    else { p.classList.add('bad'); $('#tempState').textContent = 'FUERA DE RANGO'; }
  }
  $('#tempPanel').dataset.t = t;
}
async function readTemp() {
  $('#tempPanel').classList.add('reading'); $('#btnReread').disabled = true;
  try { paintTemp((await Api.leerTemperatura(S.mezcla)).temp); }
  catch (e) { toast('Sensor sin respuesta', e.message, 'err'); $('#tempPanel').classList.remove('reading'); }
  finally { $('#btnReread').disabled = false; }
}
$('#btnReread').addEventListener('click', readTemp);

function updateNet() {
  const q = parseFloat($('#fCant').value) || 0, net = $('#netInfo');
  net.classList.toggle('over', q > CFG.CAPACIDAD_MAX);
  net.innerHTML = `${(q).toFixed(2)} m³ <i>(capacidad máx: ${CFG.CAPACIDAD_MAX} m³)</i>`;
  $('#footVol').textContent = (q ? num(q) : 0) + ' m³';
}
$('#fCant').addEventListener('input', updateNet);

function syncPlate() {
  const placa = $('#fPlaca').value.trim().toUpperCase();
  $('#taraTag').hidden = !S.catalogo.flota.some(f => f.placa === placa);
}
$('#fPlaca').addEventListener('input', () => { $('#fPlaca').value = $('#fPlaca').value.toUpperCase(); syncPlate(); });
$('#fChofer').addEventListener('change', () => {
  const f = S.catalogo.flota.find(x => x.chofer.toLowerCase() === $('#fChofer').value.trim().toLowerCase());
  if (f) { $('#fPlaca').value = f.placa; syncPlate(); }
});
$('#fPlaca').addEventListener('change', () => {
  const f = S.catalogo.flota.find(x => x.placa === $('#fPlaca').value.trim().toUpperCase());
  if (f && !$('#fChofer').value.trim()) $('#fChofer').value = f.chofer;
});
$('#btnNow').addEventListener('click', () => { $('#fHora').value = nowHM(); });
$$('#dispatchForm .input-ic input, #dispatchForm .input-ic select').forEach(i => i.addEventListener('input', () => i.closest('.input-ic').classList.remove('bad')));

function resetForm() {
  $('#dispatchForm').reset();
  $('#fHora').value = nowHM();
  $('#taraTag').hidden = true;
  updateNet();
  setMezcla(S.mezcla);
}

$('#dispatchForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = {
    chofer: $('#fChofer').value.trim(), placa: $('#fPlaca').value.trim().toUpperCase(),
    m3: parseFloat($('#fCant').value), obra: $('#fObra').value, hora: $('#fHora').value, mezcla: S.mezcla,
    temp: parseInt($('#tempPanel').dataset.t, 10), lona: $('#fLona').checked,
  };
  const bad = [];
  if (!f.chofer) bad.push('#fChofer'); if (!f.placa) bad.push('#fPlaca');
  if (!(f.m3 > 0) || f.m3 > CFG.CAPACIDAD_MAX) bad.push('#fCant');
  if (!f.obra || !(S.catalogo?.obras || []).some(name => name === f.obra)) bad.push('#fObra'); if (!f.hora) bad.push('#fHora');
  $$('#dispatchForm .input-ic').forEach(x => x.classList.remove('bad'));
  $('#lonaRow').classList.remove('bad');
  bad.forEach(s => $(s).closest('.input-ic').classList.add('bad'));
  if (bad.length) {
    toast('Revisa los datos del embarque', f.m3 > CFG.CAPACIDAD_MAX ? `La capacidad máxima es ${CFG.CAPACIDAD_MAX} m³.` : 'Completa los campos marcados.', 'err');
    $(bad[0]).focus(); return;
  }
  if (S.mezcla === 'caliente' && !f.lona) { $('#lonaRow').classList.add('bad'); toast('Falta la lona térmica', 'Confirma que la lona está colocada y ajustada.', 'warn'); return; }

  const btn = $('#btnRegister'); btn.disabled = true;
  try {
    const d = await Api.crearDespacho(f);
    await Promise.all([loadTransit(), refreshTicket()]);
    resetForm(); renderLast();
    showTicketModal(d);
  } catch (ex) { toast('No se pudo registrar', ex.message, 'err'); }
  finally { btn.disabled = false; }
});

async function renderLast() {
  try {
    const rep = await Api.reporte('hoy');
    const last = rep.find(d => d.estado === 'entregado') || rep[0];
    $('#lastInfo').textContent = last
      ? `Ticket #${last.folio} • Volquete ${last.placa} • ${last.m3} m³ (cubos) ${last.mezcla === 'caliente' ? 'HMA' : 'MAF'} • ${fmt12(last.hora)}`
      : 'Sin despachos hoy';
    const vol = rep.reduce((a, d) => a + d.m3, 0);
    $('#lastMeta').textContent = `Capacidad Tolva: ${CFG.CAPACIDAD_MAX} m³ | Meta Diaria: ${CFG.META_DIARIA} m³ | Despachado Hoy: ${vol} m³`;
    $('#lastProg').style.width = Math.min(100, Math.round(vol / CFG.META_DIARIA * 100)) + '%';
  } catch (_) {}
}

function ticketHTML(d) {
  const mz = d.mezcla === 'caliente' ? 'Asfalto Caliente' : 'Asfalto Frío';
  return `<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:420px;margin:0 auto;color:#0f172a">
    <div style="text-align:center;border-bottom:2px dashed #999;padding-bottom:10px"><img src="${new URL('assets/logo-ingevial.png', location.href).href}" style="height:34px"><div style="font-size:11px;color:#555;margin-top:4px">PLANTA CENTRAL DE MEZCLAS · TERMINAL BÁSCULA #01</div></div>
    <h2 style="text-align:center;margin:12px 0 2px;font-size:20px">TICKET #${esc(d.folio)}</h2>
    <div style="text-align:center;font-size:11px;color:#555;margin-bottom:10px">${Exporter.fmtFecha(d.fecha)} · ${fmt12(d.hora)}</div>
    ${[['Placa', d.placa], ['Chofer', d.chofer], ['Mezcla', mz], ['Cantidad', d.m3 + ' m³'], ['Temp. salida', d.mezcla === 'caliente' ? d.temp + ' °C' : 'Ambiente / ' + d.temp + ' °C'], ['Destino', d.obra]]
      .map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #eee;font-size:13px"><span style="color:#666">${k}</span><b style="text-align:right">${esc(v)}</b></div>`).join('')}
    <div style="margin-top:18px;display:flex;justify-content:space-between;font-size:11px;color:#666"><span>Operador: ${esc(S.user.nombre)}</span><span>Firma chofer: ____________</span></div></div>`;
}
function showTicketModal(d) {
  openModal(`<div class="m-ic">${ic('check')}</div><h3>Salida registrada</h3>
    <p>El volquete ya figura <b>en ruta</b> hacia la obra.</p>
    <div class="m-rows"><div><span>Ticket</span><b class="mono">#${esc(d.folio)}</b></div><div><span>Volquete</span><b class="mono">${esc(d.placa)}</b></div><div><span>Chofer</span><b>${esc(d.chofer)}</b></div><div><span>Mezcla</span><b>${d.mezcla === 'caliente' ? 'Asfalto Caliente' : 'Asfalto Frío'} · ${d.m3} m³</b></div><div><span>Destino</span><b>${esc(d.obra)}</b></div></div>
    <div class="m-act"><button class="b2" id="mClose">Cerrar</button><button class="b2" id="mPrint">${ic('printer')} Imprimir ticket</button><button class="b1" id="mGo">Ver en ruta ${ic('arrow')}</button></div>`);
  $('#mClose').onclick = closeModal;
  $('#mPrint').onclick = () => Exporter.printHTML(ticketHTML(d), { title: 'Ticket_' + d.folio, page: 'A5 portrait' });
  $('#mGo').onclick = () => { closeModal(); go('ruta'); };
}

/* ==========================================================
   VISTA 2 · FLOTA EN TRÁNSITO
   ========================================================== */
function renderFleet() {
  const all = S.transit;
  const hot = all.filter(d => d.mezcla === 'caliente'), cold = all.filter(d => d.mezcla === 'frio');
  const sum = a => a.reduce((x, d) => x + d.m3, 0);
  $('#heroN').textContent = all.length;
  $('#heroVol').textContent = sum(all) + ' m³';
  $('#heroSplit').innerHTML = `${sum(hot)} m³ caliente · ${sum(cold)} m³ frío`;
  $$('[data-f]').forEach(b => b.textContent = { todas: all.length, caliente: hot.length, frio: cold.length }[b.dataset.f]);
  $$('.chip-f').forEach(b => b.classList.toggle('active', b.dataset.filtro === S.filtro));

  const q = S.qRuta.toLowerCase();
  const list = all.filter(d => (S.filtro === 'todas' || d.mezcla === S.filtro) &&
    (!q || [d.placa, d.chofer, d.obra].some(v => v.toLowerCase().includes(q))));
  $('#fleetList').innerHTML = list.length ? list.map(d => `
    <article class="truck ${d.mezcla === 'frio' ? 'frio' : ''}">
      <div class="t-id"><div class="t-top"><span class="plate">${esc(d.placa)}</span><span class="st">EN TRÁNSITO</span></div>
        <div class="t-drv">${avatar(d.chofer)}<span>${esc(d.chofer)}</span></div></div>
      <div class="t-info">
        <div><small>FÓRMULA<br>MEZCLA</small><span class="formula">${ic(d.mezcla === 'caliente' ? 'flame' : 'snow')}${d.mezcla === 'caliente' ? 'Asfalto<br>Caliente' : 'Asfalto<br>Frío'}</span></div>
        <div><small>CANTIDAD<br>DE MEZCLA</small><b>${d.m3} m³</b></div>
        <div><small>TEMPERATURA<br>TOLVA</small><div class="t-temp">${ic('thermo')}<b>${d.mezcla === 'caliente' ? d.temp + ' °C' : 'Ambiente / ' + d.temp + ' °C'}</b></div></div>
        <div class="t-dest"><small>DESTINO OBRA</small><b title="${esc(d.obra)}">${esc(d.obra)}</b><div class="sub">${ic('clock', 'sm')} Salida: ${esc(d.hora)}</div></div>
      </div>
      <button class="btn-deliver" data-id="${d.id}">${ic('check')}<span>MARCAR ENTREGA<br>EN OBRA</span></button>
    </article>`).join('')
    : `<div class="empty">${ic('truck')}<b>${all.length ? 'Sin resultados' : 'No hay volquetas en camino'}</b>${all.length ? 'Prueba con otro filtro o búsqueda.' : 'Cuando registres una salida aparecerá aquí.'}</div>`;
}
$('#qRuta').addEventListener('input', e => { S.qRuta = e.target.value.trim(); renderFleet(); });
$$('.chip-f').forEach(b => b.addEventListener('click', () => { S.filtro = b.dataset.filtro; renderFleet(); }));
$('#fleetList').addEventListener('click', e => {
  const b = e.target.closest('.btn-deliver'); if (!b) return;
  const d = S.transit.find(x => x.id === b.dataset.id); if (!d) return;
  openModal(`<div class="m-ic">${ic('truck')}</div><h3>¿Confirmar entrega en obra?</h3>
    <p>Se cerrará el viaje y pasará a la bitácora como <b>entregado</b>.</p>
    <div class="m-rows"><div><span>Volquete</span><b class="mono">${esc(d.placa)}</b></div><div><span>Chofer</span><b>${esc(d.chofer)}</b></div><div><span>Carga</span><b>${d.m3} m³ · ${d.mezcla === 'caliente' ? 'Caliente' : 'Frío'}</b></div><div><span>Destino</span><b>${esc(d.obra)}</b></div></div>
    <div class="m-act"><button class="b2" id="mNo">Cancelar</button><button class="b3" id="mYes">${ic('check')} Confirmar entrega</button></div>`);
  $('#mNo').onclick = closeModal;
  $('#mYes').onclick = async () => {
    $('#mYes').disabled = true;
    try {
      await Api.marcarEntrega(d.id);
      closeModal(); await loadTransit(); renderFleet();
      toast('Entrega confirmada', `${d.placa} · ${d.m3} m³ entregados en obra`, 'ok');
    } catch (ex) { toast('No se pudo confirmar', ex.message, 'err'); closeModal(); }
  };
});

/* ==========================================================
   VISTA 3 · REPORTES
   ========================================================== */
async function loadReport() {
  S.repAll = await Api.reporte(S.range);
  S.page = 1; renderReport();
}
function filteredRows() {
  const q = S.qRep.toLowerCase();
  return S.repAll.filter(d => (!S.estado || d.estado === S.estado) &&
    (!q || [d.folio, d.placa, d.chofer, d.obra].some(v => v.toLowerCase().includes(q))));
}
function renderReport() {
  const rows = filteredRows(), sm = Exporter.summary(S.repAll);
  const entregados = S.repAll.filter(d => d.estado === 'entregado').length;
  $('#kTrips').textContent = sm.viajes;
  $('#kTripsSub').textContent = `viajes · ${entregados} entregados`;
  $('#kVol').textContent = sm.vol.toLocaleString('es-BO');
  $('#splitHot').style.width = sm.pctHot + '%'; $('#splitCold').style.width = (sm.vol ? 100 - sm.pctHot : 0) + '%';
  $('#lgHot').textContent = sm.pctHot + '%'; $('#lgCold').textContent = (sm.vol ? 100 - sm.pctHot : 0) + '%';
  $('#lgHotV').textContent = `(${sm.hot} m³)`; $('#lgColdV').textContent = `(${sm.cold} m³)`;

  const pages = Math.max(1, Math.ceil(rows.length / S.perPage));
  S.page = Math.min(S.page, pages);
  const slice = rows.slice((S.page - 1) * S.perPage, S.page * S.perPage);
  $('#repBody').innerHTML = slice.length ? slice.map(d => `<tr>
    <td class="folio">#${esc(d.folio)}</td>
    <td class="tm">${fmt12(d.hora)}${S.range !== 'hoy' ? `<br>${Exporter.fmtFecha(d.fecha)}` : ''}</td>
    <td class="pl">${esc(d.placa)}</td><td>${esc(d.chofer)}</td>
    <td><span class="mtag ${d.mezcla === 'frio' ? 'f' : ''}">${d.mezcla === 'caliente' ? 'CALIENTE' : 'FRÍO'}</span></td>
    <td class="q">${d.m3} m³</td>
    <td><span class="tchip ${d.mezcla === 'frio' ? 'f' : ''}">${d.temp} °C</span></td>
    <td class="obra" title="${esc(d.obra)}">${esc(d.obra)}</td>
    <td>${d.estado === 'entregado' ? `<span class="est">${ic('check')} ENTREGADO EN OBRA</span>` : `<span class="est t">${ic('route')} EN TRÁNSITO</span>`}</td></tr>`).join('')
    : `<tr><td colspan="9"><div class="empty" style="border:0">${ic('search')}<b>Sin transacciones</b>No hay registros con estos filtros.</div></td></tr>`;
  const from = rows.length ? (S.page - 1) * S.perPage + 1 : 0, to = Math.min(S.page * S.perPage, rows.length);
  $('#repCount').textContent = `Mostrando ${from}–${to} de ${rows.length} transacciones`;
  $('#pgInfo').textContent = `Página ${S.page} de ${pages}`;
  $('#pgPrev').disabled = S.page <= 1; $('#pgNext').disabled = S.page >= pages;
}
$('#pgPrev').addEventListener('click', () => { S.page--; renderReport(); });
$('#pgNext').addEventListener('click', () => { S.page++; renderReport(); });
$('#qRep').addEventListener('input', e => { S.qRep = e.target.value.trim(); S.page = 1; renderReport(); });
$('#fEstado').addEventListener('change', e => { S.estado = e.target.value; S.page = 1; renderReport(); });
$$('#rangeSeg button').forEach(b => b.addEventListener('click', () => {
  S.range = b.dataset.range;
  $$('#rangeSeg button').forEach(x => x.classList.toggle('active', x === b));
  loadReport();
}));

/* ---- exportación ---- */
$('#btnExport').addEventListener('click', e => { e.stopPropagation(); $('#exportMenu').hidden = !$('#exportMenu').hidden; });
document.addEventListener('click', e => { if (!e.target.closest('#exportDD')) $('#exportMenu').hidden = true; });
$('#exportMenu').addEventListener('click', e => {
  const b = e.target.closest('[data-exp]'); if (!b) return;
  $('#exportMenu').hidden = true;
  const rows = filteredRows();
  if (!rows.length) { toast('Nada que exportar', 'No hay transacciones con los filtros actuales.', 'warn'); return; }
  const meta = { rango: S.range, usuario: S.user.nombre, q: S.qRep, estado: S.estado };
  const kind = b.dataset.exp;
  try {
    Exporter[kind](rows, meta);
    const msg = { pdf: 'En el cuadro de impresión elige “Guardar como PDF”.', xlsx: `${rows.length} registros + hoja de resumen.`, csv: `${rows.length} registros (separador “;”).`, doc: `${rows.length} registros en informe editable.`, print: 'Abriendo vista de impresión…' }[kind];
    toast(kind === 'print' ? 'Imprimir' : 'Exportando reporte', msg, 'ok');
  } catch (ex) { console.error(ex); toast('Error al exportar', ex.message, 'err'); }
});


/* ==========================================================
   OBRAS Y DESTINOS · mapa interactivo Leaflet
   ========================================================== */
let obraMap = null;
let obraMarker = null;
let obrasCache = [];

let obraLastValidPoint = [-16.5060, -68.1500];
let obraGeoRequest = 0;

function setObraCoords(lat, lng) {
  $('#obraLat').value = Number(lat).toFixed(7);
  $('#obraLng').value = Number(lng).toFixed(7);
  if (obraMarker && obraMap) {
    obraMarker.setLatLng([lat, lng]);
    obraMap.setView([lat, lng], Math.max(obraMap.getZoom(), 15));
  }
}

function fillAddressFields(address) {
  const road = address.road || address.pedestrian || address.residential ||
    address.path || address.footway || address.cycleway || address.highway || '';
  const number = address.house_number ? ' N.º ' + address.house_number : '';
  const neighbourhood = address.neighbourhood || address.suburb ||
    address.quarter || address.city_district || '';
  const locality = address.city || address.town || address.village ||
    address.hamlet || address.locality || address.municipality || '';
  const municipality = address.municipality || address.city ||
    address.town || address.village || address.county || '';
  const department = address.state || address.region || address.state_district || '';
  const addressParts = [];
  if (road) addressParts.push(road + number);
  if (neighbourhood && neighbourhood !== locality) addressParts.push(neighbourhood);
  $('#obraDireccion').value = addressParts.join(', ') || neighbourhood || locality || '';
  $('#obraLocalidad').value = locality || neighbourhood || '';
  $('#obraMunicipio').value = municipality || '';
  $('#obraDepartamento').value = department || '';
}

async function reverseGeocodeObra(lat, lng) {
  const requestId = ++obraGeoRequest;
  const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=' +
    encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lng) + '&accept-language=es';
  const response = await fetch(url, { headers: { 'Accept-Language': 'es' } });
  if (!response.ok) throw new Error('El servicio de direcciones no respondió.');
  const result = await response.json();
  if (requestId !== obraGeoRequest) return;
  if (String(result.address?.country_code || '').toLowerCase() !== 'bo') {
    throw new Error('Selecciona un punto dentro de Bolivia. La ubicación elegida está fuera del país o no pudo identificarse.');
  }
  fillAddressFields(result.address || {});
  obraLastValidPoint = [lat, lng];
}

async function selectObraLocation(lat, lng) {
  const previous = [...obraLastValidPoint];
  setObraCoords(lat, lng);
  $('#obraDireccion').value = '';
  $('#obraLocalidad').value = '';
  $('#obraMunicipio').value = '';
  $('#obraDepartamento').value = '';
  $('#obraError').hidden = true;
  try {
    await reverseGeocodeObra(lat, lng);
    toast('Ubicación identificada', 'Se completaron los datos geográficos de Bolivia.', 'ok');
  } catch (ex) {
    setObraCoords(previous[0], previous[1]);
    $('#obraError').textContent = ex.message;
    $('#obraError').hidden = false;
    toast('No se pudo identificar la ubicación', ex.message, 'warn');
  }
}

function initObraMap() {
  if (typeof L === 'undefined') {
    $('#obraError').textContent = 'No se pudo cargar el mapa. Comprueba tu conexión a Internet.';
    $('#obraError').hidden = false;
    return;
  }
  if (!obraMap) {
    obraMap = L.map('obraMap').setView([-16.7, -64.7], 5.5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(obraMap);
    obraMarker = L.marker(obraLastValidPoint, { draggable: true }).addTo(obraMap);
    obraMap.on('click', e => selectObraLocation(e.latlng.lat, e.latlng.lng));
    obraMarker.on('dragend', e => {
      const point = e.target.getLatLng();
      selectObraLocation(point.lat, point.lng);
    });
  }
  setTimeout(() => obraMap.invalidateSize(), 120);
}
async function loadObras() {
  initObraMap();
  try {
    const res = await Api.listarObras();
    obrasCache = res.obras || [];
    $('#obrasCount').textContent = obrasCache.length;
    $('#obrasLista').innerHTML = obrasCache.length ? obrasCache.map(o => `
      <article class="obra-item">
        <strong>${esc(o.nombre)}</strong>
        <small>${esc([o.direccion,o.localidad,o.municipio,o.departamento].filter(Boolean).join(' · ') || 'Sin dirección registrada')}</small>
        <small class="obra-coords">${o.latitud ?? '—'}, ${o.longitud ?? '—'}</small>
        <div class="obra-item-actions">
          <button type="button" class="btn-mini" data-obra-edit="${o.id}">Editar / ver mapa</button>
          <button type="button" class="btn-mini" data-obra-clear-location="${o.id}" ${o.latitud == null || o.longitud == null ? 'disabled' : ''}>Quitar ubicación</button>
          <button type="button" class="btn-mini" data-obra-remove="${o.id}">Desactivar</button>
          <a class="btn-mini" href="https://www.google.com/maps?q=${encodeURIComponent(o.latitud+','+o.longitud)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">Google Maps</a>
        </div>
      </article>`).join('') : '<div class="empty">No hay obras registradas.</div>';
  } catch (e) {
    $('#obrasLista').innerHTML = `<div class="empty">${esc(e.message)}</div>`;
  }
}
function clearObraForm() {
  $('#obraForm').reset(); $('#obraId').value = ''; $('#obraLocalidad').value = ''; $('#obraDireccion').value = ''; $('#obraMunicipio').value = ''; $('#obraDepartamento').value = ''; $('#obraFormTitle').textContent = 'Registrar destino';
  $('#btnGuardarObra').textContent = 'GUARDAR OBRA'; $('#obraError').hidden = true;
  setObraCoords(-16.5060, -68.1500); obraLastValidPoint = [-16.5060, -68.1500];
}
function editObra(id) {
  const o = obrasCache.find(x => Number(x.id) === Number(id)); if (!o) return;
  $('#obraId').value = o.id; $('#obraNombre').value = o.nombre || '';
  $('#obraDireccion').value = o.direccion || ''; $('#obraLocalidad').value = o.localidad || ''; $('#obraDepartamento').value = o.departamento || '';
  $('#obraMunicipio').value = o.municipio || ''; $('#obraReferencia').value = o.referencia || '';
  $('#obraFormTitle').textContent = 'Editar destino'; $('#btnGuardarObra').textContent = 'ACTUALIZAR OBRA';
  setObraCoords(o.latitud ?? -16.5060, o.longitud ?? -68.1500); obraLastValidPoint = [Number(o.latitud ?? -16.5060), Number(o.longitud ?? -68.1500)];
  $('#obraError').hidden = true;
  $('#obraNombre').focus();
}
$('#btnNuevaObra').addEventListener('click', clearObraForm);
$('#btnLimpiarObra').addEventListener('click', clearObraForm);
$('#obrasLista').addEventListener('click', async e => {
  const edit = e.target.closest('[data-obra-edit]');
  const del = e.target.closest('[data-obra-remove]');
  const clearLocation = e.target.closest('[data-obra-clear-location]');
  if (edit) editObra(edit.dataset.obraEdit);
  if (clearLocation && confirm('¿Quitar la ubicación geográfica de esta obra? La obra y sus despachos se conservarán.')) {
    try {
      await Api.quitarUbicacionObra(clearLocation.dataset.obraClearLocation);
      toast('Ubicación eliminada', 'La obra se conservó y puedes asignarle otra ubicación después.', 'ok');
      await loadObras();
      S.catalogo = await Api.catalogos(); fillCatalogs();
    } catch (ex) { toast('No se pudo quitar la ubicación', ex.message, 'err'); }
  }
  if (del && confirm('¿Desactivar esta obra? Los despachos históricos se conservarán.')) {
    try { await Api.eliminarObra(del.dataset.obraRemove); toast('Obra desactivada', 'Se conservó el historial de despachos.', 'ok'); await loadObras(); }
    catch (ex) { toast('No se pudo desactivar', ex.message, 'err'); }
  }
});
$('#obraForm').addEventListener('submit', async e => {
  e.preventDefault();
  const payload = {
    id: $('#obraId').value || null, nombre: $('#obraNombre').value.trim(),
    direccion: $('#obraDireccion').value.trim(), localidad: $('#obraLocalidad').value.trim(), departamento: $('#obraDepartamento').value.trim(),
    municipio: $('#obraMunicipio').value.trim(), referencia: $('#obraReferencia').value.trim(),
    latitud: Number($('#obraLat').value), longitud: Number($('#obraLng').value)
  };
  const err = $('#obraError'); err.hidden = true;
  if (!payload.nombre || !payload.referencia || !Number.isFinite(payload.latitud) || !Number.isFinite(payload.longitud) ||
      Math.abs(payload.latitud) > 90 || Math.abs(payload.longitud) > 180) {
    err.textContent = 'Completa el nombre, la referencia adicional y selecciona un punto válido dentro de Bolivia.'; err.hidden = false; return;
  }
  const btn = $('#btnGuardarObra'); btn.disabled = true;
  try {
    await Api.guardarObra(payload);
    toast('Destino guardado', 'La ubicación quedó registrada.', 'ok');
    clearObraForm(); await loadObras();
    S.catalogo = await Api.catalogos(); fillCatalogs();
  } catch (ex) { err.textContent = ex.message; err.hidden = false; }
  finally { btn.disabled = false; }
});
$('#btnMiUbicacion').addEventListener('click', () => {
  if (!navigator.geolocation) { toast('GPS no disponible', 'Este navegador no ofrece geolocalización.', 'warn'); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;
    selectObraLocation(latitude, longitude);
  }, err => toast('No se pudo obtener GPS', err.message || 'Verifica los permisos de ubicación.', 'err'),
  { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
});

$('#btnBuscarMapa').addEventListener('click', async () => {
  const query = $('#obraBuscar').value.trim();
  if (!query) { toast('Escribe una ubicación', 'Ingresa una calle, localidad o municipio de Bolivia.', 'warn'); return; }
  const btn = $('#btnBuscarMapa'); btn.disabled = true;
  try {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&countrycodes=bo&q=' +
      encodeURIComponent(query + ', Bolivia');
    const response = await fetch(url, { headers: { 'Accept-Language': 'es' } });
    if (!response.ok) throw new Error('El servicio de búsqueda no respondió.');
    const results = await response.json();
    if (!results.length) throw new Error('No se encontró esa dirección en Bolivia. Prueba con el nombre del municipio o localidad.');
    const r = results[0];
    if (String(r.address?.country_code || '').toLowerCase() !== 'bo') {
      throw new Error('La búsqueda debe corresponder a una ubicación dentro de Bolivia.');
    }
    await selectObraLocation(Number(r.lat), Number(r.lon));
  } catch (ex) { toast('Búsqueda no disponible', ex.message, 'err'); }
  finally { btn.disabled = false; }
});

/* ==========================================================
   ARRANQUE
   ========================================================== */
(async function init() {
  const token = sessionStorage.getItem('ingevial_token');
  if (token) {
    try {
      const res = await Api.me();
      S.user = res.usuario;
      sessionStorage.setItem('ingevial_user', JSON.stringify(res.usuario));
      await enterApp();
      return;
    } catch (_) {
      sessionStorage.removeItem('ingevial_token');
      sessionStorage.removeItem('ingevial_user');
    }
  }
  $('#app').hidden = true; $('#login').hidden = false;
})();

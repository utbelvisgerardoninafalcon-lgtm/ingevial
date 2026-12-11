/* ==========================================================
   INGEVIAL · Capa de servicios (API)
   ----------------------------------------------------------
   Todo acceso a datos pasa por el objeto `Api`.
   - USE_MOCK = true  → datos simulados en memoria (para ver la interfaz).
   - USE_MOCK = false → llama a tu backend con fetch() (ver README.md).
   Para conectar tu backend solo cambia USE_MOCK y BASE_URL.
   ========================================================== */
const API_CONFIG = {
  USE_MOCK: false,
  BASE_URL: 'backend/public',
  CAPACIDAD_MAX: 12,     // m³ máximos por volquete
  FACTOR_NETO: 0.9,      // m³ netos = cantidad × factor (ajusta con tu regla de negocio)
  META_DIARIA: 500,      // m³ meta diaria de planta
  TEMP_CALIENTE: { optMin: 145, optMax: 165, admMin: 140, admMax: 170 },
  TEMP_AMBIENTE: { min: 18, max: 28 },
};

/* ---------- helpers de red (modo real) ---------- */
async function http(method, path, body) {
  const token = sessionStorage.getItem('ingevial_token');
  const res = await fetch(API_CONFIG.BASE_URL + path, {
    method,
    credentials: 'same-origin',
    headers: {
      'Accept': 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  let data = {};
  try { data = await res.json(); } catch (_) {}
  if (!res.ok) {
    if (res.status === 401) {
      sessionStorage.removeItem('ingevial_token');
      sessionStorage.removeItem('ingevial_user');
    }
    throw new Error(data.message || 'Error de servidor (' + res.status + ')');
  }
  return data;
}

/* ---------- catálogos (reemplazar por GET /catalogos) ---------- */
const CATALOGO = {
  obras: [
    'Autopista Sur Tramo IV - Km 34 (Frente Principal)',
    'Corredor Norte - Km 12+400',
    'Repavimentación Calle 85 Norte',
    'Plan Bacheo Zona Industrial',
    'Variante Perimetral Este',
    'Circunvalar Tramo III',
    'Acceso Puerto Graneles',
    'Avenida Los Fundadores',
    'Bacheo Sector Industrial B',
    'Autopista Sur Km 14+200',
  ],
  flota: [
    ['Carlos Mendoza S.', 'TRK-4091'], ['Hernán R. Duarte', 'TRK-8820'], ['Esteban P. Morales', 'VOL-1102'],
    ['Guillermo Arismendi', 'TRK-5544'], ['Julián Restrepo G.', 'VOL-7201'], ['Miguel Ángel Vaca', 'TRK-9003'],
    ['Rafael C. Domínguez', 'TRK-3112'], ['Jorge Eliécer Soto', 'VOL-9944'], ['Marcos Valencia', 'VQK-892'],
    ['Esteban Rosales', 'TRK-410'], ['Carlos Mendoza Morales', 'ASF-781'], ['Javier Morales', 'HMA-309'],
    ['Darío Benítez', 'VOL-512'], ['Luis Camacho', 'TRK-733'], ['Pablo Suárez', 'VOL-208'], ['Andrés Quispe', 'HMA-115'],
  ],
};

/* ---------- datos simulados ---------- */
const Mock = (() => {
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const R = rng(20261124);
  const pick = a => a[Math.floor(R() * a.length)];
  const int = (a, b) => a + Math.floor(R() * (b - a + 1));

  const now = new Date();
  const data = [];
  let folio = 5000;

  function make(date, minutes, estado, force) {
    const [chofer, placa] = pick(CATALOGO.flota);
    const hot = force ? force === 'caliente' : R() < 0.76;
    folio++;
    return {
      id: 'd' + folio, folio: 'TK-' + folio, fecha: ymd(date),
      hora: `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`,
      placa, chofer, mezcla: hot ? 'caliente' : 'frio',
      m3: int(8, 12), temp: hot ? int(152, 168) : 21,
      obra: pick(CATALOGO.obras), estado,
    };
  }

  // 29 días anteriores
  for (let i = 29; i >= 1; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const n = int(30, 46);
    const mins = Array.from({ length: n }, () => int(330, 1020)).sort((a, b) => a - b);
    mins.forEach(m => data.push(make(d, m, 'entregado')));
  }
  // hoy: 42 entregados
  Array.from({ length: 42 }, () => int(330, 1020)).sort((a, b) => a - b).forEach(m => data.push(make(now, m, 'entregado')));
  // hoy: 8 en tránsito (5 calientes, 3 fríos) con salida reciente
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const transit = [
    ['Marcos Valencia', 'VQK-892', 'caliente', 12, 162], ['Esteban Rosales', 'TRK-410', 'frio', 10, 21],
    ['Carlos Mendoza Morales', 'ASF-781', 'caliente', 11, 158], ['Javier Morales', 'HMA-309', 'frio', 8, 21],
    ['Darío Benítez', 'VOL-512', 'caliente', 9, 165], ['Luis Camacho', 'TRK-733', 'caliente', 10, 160],
    ['Pablo Suárez', 'VOL-208', 'frio', 7, 22], ['Andrés Quispe', 'HMA-115', 'caliente', 12, 163],
  ];
  transit.forEach(([chofer, placa, mezcla, m3, temp], i) => {
    folio++;
    data.push({ id: 'd' + folio, folio: 'TK-' + folio, fecha: ymd(now), hora: hm(new Date(now.getTime() - (8 + i * 5) * 60000)),
      placa, chofer, mezcla, m3, temp, obra: CATALOGO.obras[i % CATALOGO.obras.length], estado: 'transito' });
  });
  return { data, ymd, hm, nextFolio: () => ++folio, delay: (ms = 250) => new Promise(r => setTimeout(r, ms)) };
})();

function rangeFilter(r) {
  const today = new Date();
  const from = new Date(today);
  if (r === 'semana') from.setDate(from.getDate() - 6);
  else if (r === 'mes') from.setDate(from.getDate() - 29);
  const f = Mock.ymd(from), t = Mock.ymd(today);
  return d => d.fecha >= f && d.fecha <= t;
}

/* ==========================================================
   API PÚBLICA — cada método devuelve una Promise
   ========================================================== */
const Api = {
  config: API_CONFIG,

  /** POST /auth/login  →  { token, usuario:{ nombre, rol, nivel } } */
  async login({ usuario, password }) {
    if (!API_CONFIG.USE_MOCK) return http('POST', '/auth/login', { usuario, password });
    await Mock.delay(600);
    // TODO(backend): validar credenciales. El mock acepta cualquier valor.
    return { token: 'mock-token', usuario: { nombre: 'Jimena Torres', rol: 'Operador Báscula', nivel: 'LVL-02' } };
  },

  async me() {
    return http('GET', '/auth/me');
  },

  async logout() {
    try { await http('POST', '/auth/logout', {}); } finally {
      sessionStorage.removeItem('ingevial_token');
      sessionStorage.removeItem('ingevial_user');
    }
  },

  async listarObras() {
    return http('GET', '/obras');
  },

  async guardarObra(payload) {
    return http(payload.id ? 'PATCH' : 'POST', payload.id ? '/obras/' + payload.id : '/obras', payload);
  },

  async eliminarObra(id) {
    return http('DELETE', '/obras/' + id);
  },

  async quitarUbicacionObra(id) {
    return http('DELETE', '/obras/' + id + '/ubicacion');
  },

  /** GET /catalogos  →  { obras:[], flota:[{chofer, placa}] } */
  async catalogos() {
    if (!API_CONFIG.USE_MOCK) return http('GET', '/catalogos');
    return { obras: CATALOGO.obras, flota: CATALOGO.flota.map(([chofer, placa]) => ({ chofer, placa })) };
  },

  /** GET /despachos/siguiente-ticket  →  { folio:'TK-5051' } */
  async siguienteTicket() {
    if (!API_CONFIG.USE_MOCK) return http('GET', '/despachos/siguiente-ticket');
    const max = Math.max(...Mock.data.map(d => +d.folio.slice(3)));
    return { folio: 'TK-' + (max + 1) };
  },

  /** GET /sensores/tolva/temperatura?mezcla=caliente  →  { temp: 158 } */
  async leerTemperatura(mezcla) {
    if (!API_CONFIG.USE_MOCK) return http('GET', '/sensores/tolva/temperatura?mezcla=' + mezcla);
    await Mock.delay(700);
    return { temp: mezcla === 'caliente' ? 150 + Math.round(Math.random() * 16) : 18 + Math.round(Math.random() * 6) };
  },

  /** POST /despachos  body:{ chofer, placa, mezcla, m3, temp, obra, hora, lona }  →  despacho creado */
  async crearDespacho(p) {
    if (!API_CONFIG.USE_MOCK) return http('POST', '/despachos', p);
    await Mock.delay(500);
    const n = Mock.nextFolio();
    const d = { id: 'd' + n, folio: 'TK-' + n, fecha: Mock.ymd(new Date()), hora: p.hora, placa: p.placa, chofer: p.chofer,
      mezcla: p.mezcla, m3: p.m3, temp: p.temp, obra: p.obra, estado: 'transito' };
    Mock.data.push(d);
    return { ...d };
  },

  /** GET /despachos?estado=transito  →  [despacho] */
  async enRuta() {
    if (!API_CONFIG.USE_MOCK) return http('GET', '/despachos?estado=transito');
    return Mock.data.filter(d => d.estado === 'transito').sort((a, b) => b.hora.localeCompare(a.hora)).map(d => ({ ...d }));
  },

  /** PATCH /despachos/:id/entrega  →  despacho actualizado */
  async marcarEntrega(id) {
    if (!API_CONFIG.USE_MOCK) return http('PATCH', `/despachos/${id}/entrega`);
    await Mock.delay(350);
    const d = Mock.data.find(x => x.id === id);
    if (!d) throw new Error('Despacho no encontrado');
    d.estado = 'entregado';
    return { ...d };
  },

  /** GET /reportes/despachos?rango=hoy|semana|mes  →  [despacho]  (ordenados del más reciente al más antiguo) */
  async reporte(rango) {
    if (!API_CONFIG.USE_MOCK) return http('GET', '/reportes/despachos?rango=' + rango);
    await Mock.delay(150);
    return Mock.data.filter(rangeFilter(rango)).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora) || b.folio.localeCompare(a.folio)).map(d => ({ ...d }));
  },
};

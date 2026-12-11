/* ==========================================================
   INGEVIAL · Exportación de reportes (100% offline, sin librerías)
   - CSV  · Excel (.xlsx real, generado con ZIP propio) · Word (.doc)
   - PDF / Imprimir → vista de impresión (Guardar como PDF)
   Si luego prefieres PDF/Excel generados en servidor, solo
   reemplaza las funciones Exporter.* por llamadas a tu API.
   ========================================================== */
const Exporter = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MEZCLA = { caliente: 'Asfalto Caliente', frio: 'Asfalto Frío' };
  const ESTADO = { entregado: 'Entregado en obra', transito: 'En tránsito' };
  const RANGO = { hoy: 'Hoy', semana: 'Últimos 7 días', mes: 'Últimos 30 días' };
  const HEAD = ['Folio', 'Fecha', 'Hora', 'Placa', 'Chofer', 'Mezcla', 'Cantidad (m³)', 'Temp. salida (°C)', 'Obra de destino', 'Estado'];

  const fmt12 = h => { const [H, M] = h.split(':').map(Number); return `${String(H % 12 || 12).padStart(2, '0')}:${String(M).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; };
  const fmtFecha = f => f.split('-').reverse().join('/');
  const toRow = d => [d.folio, fmtFecha(d.fecha), d.hora, d.placa, d.chofer, MEZCLA[d.mezcla], d.m3, d.temp, d.obra, ESTADO[d.estado]];

  function summary(rows) {
    const vol = rows.reduce((a, d) => a + d.m3, 0);
    const hot = rows.filter(d => d.mezcla === 'caliente').reduce((a, d) => a + d.m3, 0);
    return { viajes: rows.length, vol, hot, cold: vol - hot, pctHot: vol ? Math.round(hot / vol * 100) : 0 };
  }
  function baseName(meta) {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `INGEVIAL_Reporte_Despachos_${meta.rango}_${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function stamp() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------------- CSV ---------------- */
  function csv(rows, meta) {
    const q = v => { v = String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const lines = [HEAD, ...rows.map(toRow)].map(r => r.map(q).join(';'));
    download(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), baseName(meta) + '.csv');
  }

  /* ---------------- XLSX (ZIP "stored" + CRC32) ---------------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const [name, content] of files) {
      const nm = enc.encode(name), data = enc.encode(content), crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), nm, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nm.length, true);
      ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), nm);
      offset += 30 + nm.length + data.length;
    }
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  const colLetter = i => String.fromCharCode(65 + i);
  const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const cell = (c, r, v, s) => {
    const ref = colLetter(c) + r, st = s ? ` s="${s}"` : '';
    return typeof v === 'number' ? `<c r="${ref}"${st}><v>${v}</v></c>` : `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  };
  const rowXml = (r, vals, s, ht) => `<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${vals.map((v, i) => cell(i, r, v, typeof s === 'function' ? s(i, v) : s)).join('')}</row>`;

  function xlsx(rows, meta) {
    const sm = summary(rows);
    const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
    // Hoja 1: Despachos
    const widths = [11, 12, 8, 11, 26, 17, 14, 17, 46, 19];
    let r = 1, sheet1 = '';
    sheet1 += rowXml(r++, ['INGEVIAL S.R.L. · Reporte de despachos — Planta Central de Mezclas'], 2, 24);
    sheet1 += rowXml(r++, [`Rango: ${RANGO[meta.rango]} · Generado: ${stamp()} · Usuario: ${meta.usuario}`], 3);
    r++;
    const hdr = r;
    sheet1 += rowXml(r++, HEAD, 1, 22);
    rows.forEach(d => { sheet1 += rowXml(r++, toRow(d), (i) => (i === 6 || i === 7) ? 4 : 0); });
    const last = r - 1;
    const s1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet ${NS}><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="${hdr}" topLeftCell="A${hdr + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${sheet1}</sheetData><autoFilter ref="A${hdr}:J${Math.max(last, hdr)}"/></worksheet>`;
    // Hoja 2: Resumen (con fórmulas vivas sobre la hoja 1)
    const n = Math.max(last, hdr + 1);
    const sum = [
      ['Indicador', 'Valor'],
      ['Total volquetas despachadas', { f: `COUNTA(Despachos!A${hdr + 1}:A${n})`, v: sm.viajes }],
      ['Total mezcla (m³)', { f: `SUM(Despachos!G${hdr + 1}:G${n})`, v: sm.vol }],
      ['Asfalto caliente (m³)', { f: `SUMIF(Despachos!F${hdr + 1}:F${n},"Asfalto Caliente",Despachos!G${hdr + 1}:G${n})`, v: sm.hot }],
      ['Asfalto frío (m³)', { f: `SUMIF(Despachos!F${hdr + 1}:F${n},"Asfalto Frío",Despachos!G${hdr + 1}:G${n})`, v: sm.cold }],
      ['% caliente', { f: `IF(B4=0,0,B5/B4)`, v: sm.vol ? sm.hot / sm.vol : 0, pct: true }],
    ];
    let sh2 = rowXml(1, [`Resumen · ${RANGO[meta.rango]}`], 2, 24);
    sum.forEach((row, i) => {
      const rr = i + 2;
      const c0 = cell(0, rr, row[0], i === 0 ? 1 : 0);
      const v = row[1];
      const c1 = typeof v === 'object'
        ? `<c r="B${rr}"${v.pct ? ' s="5"' : ' s="4"'}><f>${x(v.f)}</f><v>${v.v}</v></c>` : cell(1, rr, v, 1);
      sh2 += `<row r="${rr}">${c0}${c1}</row>`;
    });
    const s2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet ${NS}><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="2" width="16" customWidth="1"/></cols><sheetData>${sh2}</sheetData></worksheet>`;

    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet ${NS}>
<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="15"/><color rgb="FF2E1081"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF64748B"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF7C3AED"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="right"/></xf>
<xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="right"/></xf>
</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

    const files = [
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ${NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Despachos" sheetId="1" r:id="rId1"/><sheet name="Resumen" sheetId="2" r:id="rId2"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Despachos!$A$${hdr}:$J$${Math.max(last, hdr)}</definedName></definedNames><calcPr fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', styles],
      ['xl/worksheets/sheet1.xml', s1],
      ['xl/worksheets/sheet2.xml', s2],
    ];
    download(zip(files), baseName(meta) + '.xlsx');
  }

  /* ---------------- HTML del informe (PDF / Word / Imprimir) ---------------- */
  function reportHTML(rows, meta, { forWord = false } = {}) {
    const sm = summary(rows);
    const logo = forWord ? '' : `<img src="${new URL('assets/logo-ingevial.png', location.href).href}" style="height:34px">`;
    const body = rows.map(d => `<tr>
      <td><b>${esc(d.folio)}</b></td><td>${fmtFecha(d.fecha)}<br>${fmt12(d.hora)}</td><td><b>${esc(d.placa)}</b></td><td>${esc(d.chofer)}</td>
      <td>${d.mezcla === 'caliente' ? 'Caliente' : 'Frío'}</td><td style="text-align:right"><b>${d.m3}</b></td><td style="text-align:center">${d.temp}°C</td>
      <td>${esc(d.obra)}</td><td>${esc(ESTADO[d.estado])}</td></tr>`).join('');
    const st = `<style>
      .rp{font-family:"Segoe UI",Arial,sans-serif;color:#0f172a;font-size:10.5px}
      .rp .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #7c3aed;padding-bottom:10px;margin-bottom:14px}
      .rp h1{font-size:19px;margin:6px 0 2px;color:#2e1081}.rp .sub{color:#64748b;font-size:10px}
      .rp .kp{display:flex;gap:10px;margin:0 0 14px}.rp .kp div{flex:1;border:1px solid #e2e5f0;border-left:4px solid #7c3aed;border-radius:6px;padding:8px 12px}
      .rp .kp small{display:block;color:#64748b;font-size:8.5px;letter-spacing:.08em;text-transform:uppercase}.rp .kp b{font-size:18px}
      .rp table{width:100%;border-collapse:collapse}.rp th{background:#7c3aed;color:#fff;text-align:left;font-size:8.5px;letter-spacing:.06em;text-transform:uppercase;padding:6px 7px}
      .rp td{padding:5px 7px;border-bottom:1px solid #e8eaf3;vertical-align:top}.rp tr:nth-child(even) td{background:#faf8ff}
      .rp thead{display:table-header-group}.rp tr{page-break-inside:avoid}
      .rp .ft{margin-top:14px;font-size:9px;color:#94a3b8;display:flex;justify-content:space-between;border-top:1px solid #e8eaf3;padding-top:8px}
    </style>`;
    return `${st}<div class="rp">
      <div class="hd"><div>${logo}<h1>Reporte de despachos · Planta Central de Mezclas</h1><div class="sub">Periodo: <b>${RANGO[meta.rango]}</b>${meta.q ? ` · Filtro: “${esc(meta.q)}”` : ''}${meta.estado ? ` · Estado: ${ESTADO[meta.estado]}` : ''}</div></div>
      <div class="sub" style="text-align:right">Generado: ${stamp()}<br>Usuario: ${esc(meta.usuario)}</div></div>
      <div class="kp"><div><small>Volquetas despachadas</small><b>${sm.viajes}</b></div><div><small>Mezcla total</small><b>${sm.vol} m³</b></div>
      <div><small>Caliente</small><b>${sm.hot} m³</b> <span class="sub">(${sm.pctHot}%)</span></div><div><small>Frío</small><b>${sm.cold} m³</b> <span class="sub">(${100 - sm.pctHot}%)</span></div></div>
      <table><thead><tr><th>Folio</th><th>Fecha / Hora</th><th>Placa</th><th>Chofer</th><th>Mezcla</th><th style="text-align:right">m³</th><th>Temp.</th><th>Obra de destino</th><th>Estado</th></tr></thead><tbody>${body}</tbody></table>
      <div class="ft"><span>INGEVIAL S.R.L. · Sistema Integrado de Básculas</span><span>${rows.length} registros</span></div></div>`;
  }

  function doc(rows, meta) {
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Reporte</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]--><style>@page{size:A4 landscape;margin:1.5cm}</style></head><body>${reportHTML(rows, meta, { forWord: true })}</body></html>`;
    download(new Blob(['﻿' + html], { type: 'application/msword' }), baseName(meta) + '.doc');
  }

  /* ---------------- Imprimir / PDF ---------------- */
  function printHTML(html, { title, page = 'A4 landscape' } = {}) {
    document.getElementById('pageStyle').textContent = `@page{size:${page};margin:12mm}`;
    document.getElementById('printArea').innerHTML = html;
    const old = document.title;
    if (title) document.title = title;       // Chrome usa el título como nombre sugerido del PDF
    const done = () => { document.title = old; document.getElementById('printArea').innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    const imgs = [...document.querySelectorAll('#printArea img')];
    Promise.all(imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(() => window.print(), 60));
  }
  const pdf = (rows, meta) => printHTML(reportHTML(rows, meta), { title: baseName(meta) });

  return { csv, xlsx, doc, pdf, print: pdf, printHTML, summary, fmt12, fmtFecha, esc, _zip: zip, _crc32: crc32 };
})();

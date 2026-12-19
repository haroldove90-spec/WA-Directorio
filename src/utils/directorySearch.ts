import * as XLSX from 'xlsx';
import { BusinessRecord } from '../types/app';

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function singularizeWord(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ces') && word.length > 4) return `${word.slice(0, -3)}z`;
  if (word.endsWith('es') && word.length > 4 && !/[aeiou]es$/.test(word)) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function matchesWithPlural(queryNorm: string, targetNorm: string): boolean {
  if (!targetNorm) return false;
  if (queryNorm.includes(targetNorm)) return true;
  const queryWords = queryNorm.split(' ').map(singularizeWord);
  const targetWords = targetNorm.split(' ').map(singularizeWord);
  return targetWords.every((tw) => queryWords.includes(tw));
}

const GIRO_SYNONYMS: Record<string, string[]> = {
  arquitecto: ['arquitecto', 'arquitectos', 'arquitectura', 'remodelacion', 'remodelaciones', 'arq', 'planos'],
  plomero: ['plomero', 'plomeros', 'plomeria', 'fuga', 'fugas', 'boiler', 'drenaje', 'hidraulica'],
  electricista: ['electricista', 'electricistas', 'electrico', 'electrica', 'electricidad', 'corto', 'luz', 'tablero'],
  cerrajero: ['cerrajero', 'cerrajeros', 'cerrajeria', 'chapa', 'chapas', 'llave', 'llaves', 'cerradura'],
  abogado: ['abogado', 'abogados', 'juridico', 'legal', 'despacho', 'contrato', 'contratos', 'notaria'],
  veterinario: ['veterinario', 'veterinarios', 'veterinaria', 'mascota', 'mascotas', 'perro', 'gato', 'pet'],
};

export interface BotSearchResult {
  matches: BusinessRecord[];
  isFallback: boolean;
  detectedGiro?: string;
  detectedColonia?: string;
  replyText: string;
}

export function searchDirectoryForBot(
  rawQuery: string,
  records: BusinessRecord[]
): BotSearchResult {
  const queryNorm = normalizeText(rawQuery);

  if (!queryNorm || ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'menu', 'ayuda', 'info'].includes(queryNorm)) {
    const uniqueGiros = Array.from(new Set(records.map((r) => r.giro))).slice(0, 6);
    return {
      matches: [],
      isFallback: false,
      replyText: `¡Hola! Con gusto te ayudo a encontrar un especialista.\n\nGiros disponibles: *${uniqueGiros.join(', ')}*.\n\nEscríbeme por ejemplo:\n• *"arquitecto en centro"*\n• *"plomero roma"*\n• *"electricista"*`,
    };
  }

  // Collect all unique giros and colonias present in the current directory (including uploaded ones)
  const uniqueGiros = Array.from(new Set(records.map((r) => r.giro)));
  const uniqueColonias = Array.from(new Set(records.map((r) => r.colonia)));

  // 1. Detect Giro (exact, Spanish plural/singular, or synonym)
  let detectedGiro: string | undefined;
  for (const giro of uniqueGiros) {
    const giroNorm = normalizeText(giro);
    if (matchesWithPlural(queryNorm, giroNorm)) {
      detectedGiro = giro;
      break;
    }
    const synonyms = GIRO_SYNONYMS[giroNorm] || [];
    if (synonyms.some((syn) => queryNorm.split(' ').includes(syn) || queryNorm.includes(syn))) {
      detectedGiro = giro;
      break;
    }
  }

  // 2. Detect Colonia (check both known colonias and "en <colonia>" pattern)
  let detectedColonia: string | undefined;
  for (const colonia of uniqueColonias) {
    const colNorm = normalizeText(colonia);
    if (colNorm && queryNorm.includes(colNorm)) {
      detectedColonia = colonia;
      break;
    }
  }

  // Also check if user typed "en X" for a colonia that doesn't exist in DB
  let explicitUnknownColonia: string | undefined;
  if (!detectedColonia) {
    const enMatch = queryNorm.match(/\ben\s+(?:colonia\s+|la\s+)?([a-z0-9\s]{3,25})$/);
    if (enMatch && enMatch[1]) {
      explicitUnknownColonia = enMatch[1]
        .trim()
        .replace(/\b\w/g, (l) => l.toUpperCase());
    }
  }

  // 3. Filter records
  if (detectedGiro && (detectedColonia || explicitUnknownColonia)) {
    const targetColNorm = normalizeText(detectedColonia || explicitUnknownColonia || '');
    const exactMatches = records.filter(
      (r) =>
        normalizeText(r.giro) === normalizeText(detectedGiro!) &&
        normalizeText(r.colonia).includes(targetColNorm)
    );

    if (exactMatches.length > 0) {
      return {
        matches: exactMatches.slice(0, 5),
        isFallback: false,
        detectedGiro,
        detectedColonia: detectedColonia || explicitUnknownColonia,
        replyText: `Encontré *${exactMatches.length} ${exactMatches.length === 1 ? 'opción' : 'opciones'}* de *${detectedGiro}* en *${detectedColonia || explicitUnknownColonia}* 👇`,
      };
    }

    // Fallback: same giro in nearby colonias
    const nearbyMatches = records.filter(
      (r) => normalizeText(r.giro) === normalizeText(detectedGiro!)
    );

    if (nearbyMatches.length > 0) {
      return {
        matches: nearbyMatches.slice(0, 4),
        isFallback: true,
        detectedGiro,
        detectedColonia: detectedColonia || explicitUnknownColonia,
        replyText: `No tengo *${detectedGiro}* registrado exactamente en *${detectedColonia || explicitUnknownColonia}*, pero aquí tienes *${Math.min(nearbyMatches.length, 4)} opciones confiables* en colonias cercanas 👇`,
      };
    }
  }

  // Giro only
  if (detectedGiro) {
    const giroMatches = records.filter(
      (r) => normalizeText(r.giro) === normalizeText(detectedGiro!)
    );
    return {
      matches: giroMatches.slice(0, 4),
      isFallback: false,
      detectedGiro,
      replyText: `Aquí tienes *${Math.min(giroMatches.length, 4)} de ${giroMatches.length}* especialistas en *${detectedGiro}* disponibles en el directorio 👇`,
    };
  }

  // Colonia only
  if (detectedColonia) {
    const coloniaMatches = records.filter(
      (r) => normalizeText(r.colonia) === normalizeText(detectedColonia!)
    );
    return {
      matches: coloniaMatches.slice(0, 4),
      isFallback: false,
      detectedColonia,
      replyText: `Estos son algunos servicios verificados en la colonia *${detectedColonia}* 👇`,
    };
  }

  // General keyword match across nombre, giro, colonia, servicio
  const tokens = queryNorm
    .split(' ')
    .filter((t) => t.length >= 3 && !['busco', 'necesito', 'quiero', 'una', 'uno', 'por', 'para', 'colonia'].includes(t));

  if (tokens.length > 0) {
    const keywordMatches = records.filter((r) => {
      const haystack = normalizeText(`${r.nombre} ${r.giro} ${r.colonia} ${r.servicio}`);
      const haystackSingular = haystack.split(' ').map(singularizeWord).join(' ');
      return tokens.some((tok) => {
        const tokSing = singularizeWord(tok);
        return haystack.includes(tok) || haystackSingular.includes(tokSing);
      });
    });

    if (keywordMatches.length > 0) {
      return {
        matches: keywordMatches.slice(0, 4),
        isFallback: false,
        replyText: `Encontré *${keywordMatches.length} ${keywordMatches.length === 1 ? 'resultado' : 'resultados'}* relacionados con *"${rawQuery.trim()}"* 👇`,
      };
    }
  }

  return {
    matches: [],
    isFallback: false,
    replyText: `No encontré coincidencias para *"${rawQuery.trim()}"* en el archivo actual.\n\nPrueba escribiendo un giro y colonia, por ejemplo: *"arquitecto en centro"*, *"plomero roma"*, *"cerrajero polanco"* o *"veterinario condesa"*.`,
  };
}

function cleanPhone(raw: unknown): string {
  const str = String(raw ?? '').trim();
  return str || '55 5000 0000';
}

function toWhatsAppDigits(raw: unknown, fallbackPhone: string): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.startsWith('52') ? digits : `52${digits}`;
  }
  const phoneDigits = fallbackPhone.replace(/\D/g, '');
  if (phoneDigits.length >= 10) {
    return phoneDigits.startsWith('52') ? phoneDigits : `52${phoneDigits}`;
  }
  return '525550000000';
}

function pickField(row: Record<string, unknown>, candidates: string[]): string {
  const entries = Object.entries(row);
  for (const candidate of candidates) {
    const found = entries.find(([key]) => normalizeText(key).includes(candidate));
    if (found && found[1] !== undefined && found[1] !== null && String(found[1]).trim() !== '') {
      return String(found[1]).trim();
    }
  }
  return '';
}

function splitCsvRow(line: string, separator: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === separator && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvFallback(text: string): Record<string, unknown>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const separator = lines[0].includes(';') ? ';' : ',';
  const headers = splitCsvRow(lines[0], separator);

  return lines.slice(1).map((line) => {
    const cols = splitCsvRow(line, separator);
    const obj: Record<string, unknown> = {};
    headers.forEach((header, idx) => {
      obj[header] = cols[idx] ?? '';
    });
    return obj;
  });
}

export async function parseDirectoryFile(file: File): Promise<BusinessRecord[]> {
  let rawRows: Record<string, unknown>[] = [];
  const lowerName = file.name.toLowerCase();

  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (firstSheetName) {
      const sheet = workbook.Sheets[firstSheetName];
      rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
    }
  } catch {
    if (lowerName.endsWith('.csv') || lowerName.endsWith('.txt')) {
      const text = await file.text();
      rawRows = parseCsvFallback(text);
    } else {
      throw new Error('No se pudo leer el archivo. Verifica que sea un .xlsx o .csv válido.');
    }
  }

  const mapped: BusinessRecord[] = [];
  rawRows.forEach((row, index) => {
    const nombre = pickField(row, ['nombre', 'negocio', 'empresa', 'razon', 'business', 'name']);
    const giro = pickField(row, ['giro', 'categoria', 'rubro', 'oficio', 'especialidad', 'category']);
    const colonia = pickField(row, ['colonia', 'zona', 'ubicacion', 'alcaldia', 'ciudad', 'neighborhood']);
    const servicio = pickField(row, ['servicio', 'descripcion', 'detalle', 'service', 'description']);
    const telefono = cleanPhone(pickField(row, ['telefono', 'tel', 'celular', 'phone']));
    const waRaw = pickField(row, ['whatsapp', 'wa', 'enlace']);

    if (!nombre && !giro) return;

    mapped.push({
      id: `imp-${Date.now()}-${index}`,
      nombre: nombre || `Negocio #${index + 1}`,
      giro: giro || 'Servicios Generales',
      colonia: colonia || 'Centro',
      servicio: servicio || 'Atención profesional y cotización por WhatsApp',
      telefono,
      whatsapp: toWhatsAppDigits(waRaw, telefono),
    });
  });

  if (mapped.length === 0) {
    throw new Error(
      'El archivo no contiene columnas reconocibles (Nombre, Giro, Colonia, Servicio, Teléfono, WhatsApp).'
    );
  }

  return mapped;
}

export function downloadExcelTemplate(records: BusinessRecord[]): void {
  const rows = records.slice(0, 12).map((r) => ({
    Nombre: r.nombre,
    Giro: r.giro,
    Colonia: r.colonia,
    Servicio: r.servicio,
    Telefono: r.telefono,
    WhatsApp: r.whatsapp,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Directorio');
  XLSX.writeFile(workbook, 'plantilla_directorio_negocios_2026.xlsx');
}

export function exportLogsToCsv(
  logs: Array<{ timestamp: string; type: string; title: string; detail: string; source: string; status: string }>
): void {
  const headers = ['Hora', 'Tipo', 'Evento', 'Detalle', 'Origen', 'Estado'];
  const rows = logs.map((l) =>
    [l.timestamp, l.type, l.title, l.detail, l.source, l.status]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'historial_wa_directorio_autopost.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

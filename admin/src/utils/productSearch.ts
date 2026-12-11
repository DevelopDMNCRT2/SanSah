// Búsqueda de productos compartida por todos los buscadores del admin:
// nombre, marca, SKU, código de barras y números de serie (del producto y de sus variantes).

const norm = (v: unknown): string => (v == null ? '' : String(v)).toLowerCase().trim();

/** Textos por los que se puede encontrar un producto. */
export const productSearchFields = (p: any): string[] => {
  const campos = [p?.nombre, p?.marca, p?.sku, p?.codigo_barras, p?.numero_serie];
  for (const v of p?.variaciones || []) campos.push(v?.valor, v?.sku, v?.codigo_barras);
  for (const s of p?.series || []) campos.push(s?.serie);
  return campos.map(norm).filter(Boolean);
};

/** ¿El producto coincide con lo que se escribió en el buscador? */
export const productMatches = (p: any, query: string): boolean => {
  const q = norm(query);
  if (!q) return true;
  return productSearchFields(p).some(f => f.includes(q));
};

export interface CodeMatch {
  producto: any;
  variacion: any | null;
  serie: string | null;
}

/**
 * Busca por código exacto (lo que manda un lector): código de barras, SKU o número de serie,
 * primero en variantes y luego en el producto. Devuelve también la serie si fue lo escaneado.
 */
export const findByCode = (productos: any[], code: string): CodeMatch | null => {
  const c = norm(code);
  if (!c) return null;

  for (const p of productos) {
    const serie = (p.series || []).find((s: any) => norm(s.serie) === c);
    if (serie) {
      const variacion = serie.variante
        ? (p.variaciones || []).find((v: any) => v.valor === serie.variante) || null
        : null;
      return { producto: p, variacion, serie: serie.serie };
    }
  }
  for (const p of productos) {
    const v = (p.variaciones || []).find((v: any) => norm(v.codigo_barras) === c || norm(v.sku) === c);
    if (v) return { producto: p, variacion: v, serie: null };
  }
  const p = productos.find((p: any) =>
    norm(p.codigo_barras) === c || norm(p.sku) === c || norm(p.numero_serie) === c || String(p.id) === c
  );
  return p ? { producto: p, variacion: null, serie: null } : null;
};

/** Series disponibles de un producto (y variante, si aplica). */
export const seriesDisponibles = (p: any, variante?: string | null): string[] =>
  (p?.series || [])
    .filter((s: any) => !variante || !s.variante || s.variante === variante)
    .map((s: any) => s.serie);

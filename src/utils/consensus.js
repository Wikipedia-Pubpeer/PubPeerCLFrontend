/**
 * Consenso sulla classificazione di un commento.
 *  - Un voto per utente (se un utente ha più classificazioni conta l'ultima).
 *  - Restituisce { status, categories, top, total } dove status è:
 *      "none"   nessuna classificazione
 *      "single" una sola categoria più votata
 *      "tie"    più categorie a pari merito (ordinate alfabeticamente)
 */
export function computeConsensus(classifications) {
  const latestByUser = new Map();
  (classifications || []).forEach((cl, i) => {
    if (!cl || !cl.category) return;
    const key = cl.user || `#${i}`;
    const prev = latestByUser.get(key);
    if (!prev || new Date(cl.timestamp || 0) >= new Date(prev.timestamp || 0)) {
      latestByUser.set(key, cl);
    }
  });

  const total = latestByUser.size;
  if (!total) return { status: "none", categories: [], top: 0, total: 0 };

  const counts = new Map();
  latestByUser.forEach((cl) => counts.set(cl.category, (counts.get(cl.category) || 0) + 1));

  const top = Math.max(...counts.values());
  const categories = [...counts.entries()]
    .filter(([, n]) => n === top)
    .map(([cat]) => cat)
    .sort((a, b) => a.localeCompare(b));

  return { status: categories.length > 1 ? "tie" : "single", categories, top, total };
}

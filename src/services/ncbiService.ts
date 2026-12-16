export type NcbiDatabase = "nuccore" | "protein";

export interface NcbiSearchSummary {
  uid: string;
  accessionVersion: string;
  accession: string;
  title: string;
  organism: string;
  database: NcbiDatabase;
  length: number | null;
  molType: string;
  biomol: string;
  createDate: string;
  updateDate: string;
  taxId: string;
  extra: string;
  ncbiUrl: string;
}

export interface NcbiSearchResponse {
  query: string;
  database: NcbiDatabase;
  totalCount: number;
  page: number;
  pageSize: number;
  records: NcbiSearchSummary[];
}

export interface NcbiFastaRecord {
  accession: string;
  header: string;
  sequence: string;
  length: number;
  rawFasta: string;
  detectedType: "dna" | "rna" | "protein";
}

const EUTILS_BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const TOOL_NAME = "BioLab2.0";

// Optional: set VITE_NCBI_EMAIL in .env (never commit API keys to GitHub)
const CONTACT_EMAIL =
  (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_NCBI_EMAIL || "";

// Rate limiter: NCBI allows max 3 requests/sec without an API key (350ms spacing)
let lastRequestTime = 0;
let requestChain: Promise<void> = Promise.resolve();

function scheduleRateLimited<T>(task: () => Promise<T>): Promise<T> {
  const next = requestChain.then(async () => {
    const now = Date.now();
    const waitMs = Math.max(0, 350 - (now - lastRequestTime));
    if (waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    lastRequestTime = Date.now();
  });

  requestChain = next.catch(() => {});
  return next.then(task);
}

function buildParams(params: Record<string, string | number>): URLSearchParams {
  const search = new URLSearchParams();
  search.set("tool", TOOL_NAME);
  if (CONTACT_EMAIL) search.set("email", CONTACT_EMAIL);
  Object.entries(params).forEach(([k, v]) => search.set(k, String(v)));
  return search;
}

/**
 * Distinguishes standard NCBI accession patterns (e.g. NM_000207.3, NP_000509, NC_000011)
 * from general keyword/gene/organism searches.
 */
export function buildNcbiQuery(rawQuery: string): string {
  const trimmed = rawQuery.trim();
  if (!trimmed) return "";

  const accessionPattern =
    /^(?:[A-Z]{1,2}_?\d{5,9}|[A-Z]{3}\d{5,8}|[A-Z]{4}\d{8,10})(?:\.\d+)?$/i;

  if (accessionPattern.test(trimmed)) {
    return `${trimmed}[Accession]`;
  }
  return trimmed;
}

async function fetchWithTimeout(
  url: string,
  signal?: AbortSignal,
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 429) {
      throw new Error(
        "NCBI rate limit reached (HTTP 429). Please wait a moment and try again."
      );
    }
    if (!res.ok) {
      throw new Error(`NCBI service error (HTTP ${res.status}).`);
    }
    return res;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out or was cancelled.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

export async function searchNcbiDatabase(
  rawQuery: string,
  database: NcbiDatabase,
  page = 1,
  pageSize = 10,
  signal?: AbortSignal
): Promise<NcbiSearchResponse> {
  const formattedQuery = buildNcbiQuery(rawQuery);
  if (!formattedQuery) {
    throw new Error("Please enter a search term or accession number.");
  }

  const retstart = (page - 1) * pageSize;

  // 1. ESearch: get UIDs and total count
  const esearchParams = buildParams({
    db: database,
    term: formattedQuery,
    retmode: "json",
    retstart,
    retmax: pageSize,
  });

  const esearchData = await scheduleRateLimited(async () => {
    const res = await fetchWithTimeout(
      `${EUTILS_BASE}/esearch.fcgi?${esearchParams.toString()}`,
      signal
    );
    return res.json();
  });

  const result = esearchData?.esearchresult;
  if (!result) {
    throw new Error("Unexpected response format from NCBI ESearch.");
  }
  if (result.ERROR) {
    throw new Error(`NCBI ESearch error: ${result.ERROR}`);
  }

  const totalCount = Number.parseInt(result.count ?? "0", 10) || 0;
  const idList: string[] = Array.isArray(result.idlist) ? result.idlist : [];

  if (idList.length === 0) {
    return {
      query: rawQuery.trim(),
      database,
      totalCount,
      page,
      pageSize,
      records: [],
    };
  }

  // 2. ESummary: fetch genuine metadata for returned UIDs
  const esummaryParams = buildParams({
    db: database,
    id: idList.join(","),
    retmode: "json",
  });

  const esummaryData = await scheduleRateLimited(async () => {
    const res = await fetchWithTimeout(
      `${EUTILS_BASE}/esummary.fcgi?${esummaryParams.toString()}`,
      signal
    );
    return res.json();
  });

  const summaryResult = esummaryData?.result;
  if (!summaryResult) {
    throw new Error("Unexpected response format from NCBI ESummary.");
  }

  const seen = new Set<string>();
  const records: NcbiSearchSummary[] = [];

  for (const uid of idList) {
    if (seen.has(uid)) continue;
    seen.add(uid);

    const doc = summaryResult[uid];
    if (!doc) continue;

    const accessionVersion =
      doc.accessionversion || doc.caption || "Not available";
    const accession = doc.caption || accessionVersion;
    const rawLen = Number(doc.slen);
    const length = Number.isFinite(rawLen) && rawLen > 0 ? rawLen : null;

    records.push({
      uid,
      accessionVersion,
      accession,
      title: doc.title || "Not available",
      organism: doc.organism || "Not available",
      database,
      length,
      molType: doc.moltype || "Not available",
      biomol: doc.biomol || "Not available",
      createDate: doc.createdate || "Not available",
      updateDate: doc.updatedate || "Not available",
      taxId: doc.taxid ? String(doc.taxid) : "Not available",
      extra: doc.extra || "Not available",
      ncbiUrl: `https://www.ncbi.nlm.nih.gov/${database}/${encodeURIComponent(
        accessionVersion !== "Not available" ? accessionVersion : uid
      )}`,
    });
  }

  return {
    query: rawQuery.trim(),
    database,
    totalCount,
    page,
    pageSize,
    records,
  };
}

/**
 * 3. EFetch: retrieve genuine FASTA sequence without altering biological characters.
 */
export async function fetchNcbiFasta(
  uidOrAccession: string,
  database: NcbiDatabase,
  molTypeHint?: string,
  signal?: AbortSignal
): Promise<NcbiFastaRecord> {
  const efetchParams = buildParams({
    db: database,
    id: uidOrAccession,
    rettype: "fasta",
    retmode: "text",
  });

  const rawText = await scheduleRateLimited(async () => {
    const res = await fetchWithTimeout(
      `${EUTILS_BASE}/efetch.fcgi?${efetchParams.toString()}`,
      signal,
      20000
    );
    return res.text();
  });

  const trimmed = rawText.trim();
  if (!trimmed || !trimmed.startsWith(">")) {
    throw new Error("NCBI returned an empty or invalid FASTA response.");
  }

  const lines = trimmed.split(/\r?\n/);
  const header = lines[0].trim();
  const sequence = lines
    .slice(1)
    .map((l) => l.trim())
    .join("");

  if (!sequence) {
    throw new Error("Retrieved FASTA record contains no sequence data.");
  }

  const accessionMatch = header.slice(1).split(/\s+/)[0] || uidOrAccession;

  let detectedType: "dna" | "rna" | "protein" = "dna";
  if (database === "protein") {
    detectedType = "protein";
  } else if (
    (molTypeHint && /rna/i.test(molTypeHint)) ||
    (/U/i.test(sequence) && !/T/i.test(sequence))
  ) {
    detectedType = "rna";
  }

  return {
    accession: accessionMatch,
    header,
    sequence,
    length: sequence.length,
    rawFasta: trimmed,
    detectedType,
  };
}

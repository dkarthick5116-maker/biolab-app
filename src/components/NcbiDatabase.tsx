import React, { useRef, useState } from "react";
import {
  fetchNcbiFasta,
  NcbiDatabase as NcbiDbType,
  NcbiFastaRecord,
  NcbiSearchResponse,
  NcbiSearchSummary,
  searchNcbiDatabase,
} from "../services/ncbiService";

export interface NcbiTransferPayload {
  fasta: string;
  sequence: string;
  header: string;
  accession: string;
  targetAnalyzer: "dna" | "rna" | "protein";
}

interface NcbiDatabaseProps {
  onBack?: () => void;
  onOpenInAnalyzer?: (payload: NcbiTransferPayload) => void;
  onCompareSequence?: (payload: NcbiTransferPayload) => void;
}

const EXAMPLES: { label: string; db: NcbiDbType; query: string }[] = [
  { label: "Homo sapiens insulin", db: "nuccore", query: "Homo sapiens insulin" },
  { label: "human hemoglobin beta", db: "protein", query: "human hemoglobin beta" },
  { label: "BRCA1 Homo sapiens", db: "nuccore", query: "BRCA1 Homo sapiens" },
  { label: "insulin receptor", db: "protein", query: "insulin receptor" },
];

export const NcbiDatabase: React.FC<NcbiDatabaseProps> = ({
  onBack,
  onOpenInAnalyzer,
  onCompareSequence,
}) => {
  const [database, setDatabase] = useState<NcbiDbType>("nuccore");
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [searchResult, setSearchResult] = useState<NcbiSearchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedRecord, setSelectedRecord] = useState<NcbiSearchSummary | null>(null);
  const [fastaRecord, setFastaRecord] = useState<NcbiFastaRecord | null>(null);
  const [fastaLoading, setFastaLoading] = useState<boolean>(false);
  const [fastaError, setFastaError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const pageSize = 10;

  const runSearch = async (
    targetQuery: string,
    targetDb: NcbiDbType,
    targetPage: number
  ) => {
    if (!targetQuery.trim()) {
      setError("Enter a gene name, organism, keyword, or NCBI accession.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setSelectedRecord(null);
    setFastaRecord(null);
    setFastaError(null);

    try {
      const data = await searchNcbiDatabase(
        targetQuery,
        targetDb,
        targetPage,
        pageSize,
        controller.signal
      );
      setSearchResult(data);
      setPage(targetPage);
    } catch (err) {
      if (err instanceof Error && err.message.includes("cancelled")) return;
      setError(err instanceof Error ? err.message : "Failed to query NCBI.");
      setSearchResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, database, 1);
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setQuery("");
    setSearchResult(null);
    setSelectedRecord(null);
    setFastaRecord(null);
    setError(null);
    setFastaError(null);
    setPage(1);
  };

  const handleRetrieveFasta = async (record: NcbiSearchSummary) => {
    setSelectedRecord(record);
    setFastaRecord(null);
    setFastaError(null);
    setFastaLoading(true);

    try {
      const fasta = await fetchNcbiFasta(
        record.accessionVersion !== "Not available"
          ? record.accessionVersion
          : record.uid,
        record.database,
        record.molType
      );
      setFastaRecord(fasta);
    } catch (err) {
      setFastaError(
        err instanceof Error ? err.message : "Failed to retrieve FASTA sequence."
      );
    } finally {
      setFastaLoading(false);
    }
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(`${label} copied`);
      setTimeout(() => setCopyStatus(null), 2000);
    } catch {
      setCopyStatus("Clipboard copy failed");
      setTimeout(() => setCopyStatus(null), 2000);
    }
  };

  const handleDownloadFasta = (fasta: NcbiFastaRecord) => {
    const safeAcc = fasta.accession.replace(/[^a-zA-Z0-9._-]/g, "_");
    const blob = new Blob([fasta.rawFasta], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeAcc}.fasta`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const buildPayload = (fasta: NcbiFastaRecord): NcbiTransferPayload => ({
    fasta: fasta.rawFasta,
    sequence: fasta.sequence,
    header: fasta.header,
    accession: fasta.accession,
    targetAnalyzer: fasta.detectedType,
  });

  const totalPages = searchResult
    ? Math.max(1, Math.ceil(searchResult.totalCount / pageSize))
    : 1;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">
            NCBI Entrez Database
          </h2>
          <p className="text-xs text-slate-400">
            Live search &amp; FASTA retrieval via official NCBI E-utilities
          </p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            &larr; Back to Dashboard
          </button>
        )}
      </div>

      {/* Search Panel */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg"
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDatabase("nuccore")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              database === "nuccore"
                ? "bg-cyan-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Nucleotide (nuccore)
          </button>
          <button
            type="button"
            onClick={() => setDatabase("protein")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              database === "protein"
                ? "bg-violet-500 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Protein (protein)
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gene, organism, keyword, or accession (e.g. NM_000207.3)..."
            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search NCBI"}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-700"
          >
            Clear
          </button>
        </div>

        {/* Search Examples */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Examples:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => {
                setDatabase(ex.db);
                setQuery(ex.query);
                runSearch(ex.query, ex.db, 1);
              }}
              className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-slate-300 transition hover:border-cyan-500/60 hover:text-cyan-300"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Results List */}
      {searchResult && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Found{" "}
              <strong className="text-white">
                {searchResult.totalCount.toLocaleString()}
              </strong>{" "}
              records in{" "}
              <strong className="text-cyan-400">{searchResult.database}</strong>{" "}
              for &ldquo;{searchResult.query}&rdquo;
            </span>
            <span>
              Page {page} of {totalPages.toLocaleString()}
            </span>
          </div>

          {searchResult.records.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
              No NCBI records matched your query. Check spelling or try a broader
              term.
            </div>
          ) : (
            <div className="grid gap-3">
              {searchResult.records.map((rec) => (
                <div
                  key={`${rec.database}-${rec.uid}`}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-slate-700"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-white">
                        {rec.title}
                      </h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span>
                          Accession:{" "}
                          <strong className="font-mono text-cyan-300">
                            {rec.accessionVersion}
                          </strong>
                        </span>
                        <span>Organism: {rec.organism}</span>
                        <span>
                          Length:{" "}
                          {rec.length !== null
                            ? `${rec.length.toLocaleString()} ${
                                rec.database === "protein" ? "aa" : "bp"
                              }`
                            : "Not available"}
                        </span>
                        <span>Molecule: {rec.molType}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRecord(rec);
                          setFastaRecord(null);
                          setFastaError(null);
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRetrieveFasta(rec)}
                        className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Retrieve FASTA
                      </button>
                      <a
                        href={rec.ncbiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300 hover:bg-violet-500/20"
                      >
                        NCBI Record &nearr;
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {searchResult.totalCount > pageSize && (
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => runSearch(searchResult.query, searchResult.database, page - 1)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              >
                &larr; Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => runSearch(searchResult.query, searchResult.database, page + 1)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              >
                Next &rarr;
              </button>
            </div>
          )}
        </div>
      )}

      {/* Record Details & FASTA Panel */}
      {selectedRecord && (
        <div className="space-y-4 rounded-xl border border-cyan-500/30 bg-slate-900/90 p-5 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Record Details
              </span>
              <h3 className="mt-1 text-base font-bold text-white">
                {selectedRecord.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedRecord(null);
                setFastaRecord(null);
              }}
              className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-300 hover:bg-slate-700"
            >
              Close
            </button>
          </div>

          <dl className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-slate-400">Accession</dt>
              <dd className="font-mono font-semibold text-cyan-300">
                {selectedRecord.accessionVersion}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Organism</dt>
              <dd className="text-slate-100">{selectedRecord.organism}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Sequence Length</dt>
              <dd className="text-slate-100">
                {selectedRecord.length !== null
                  ? `${selectedRecord.length.toLocaleString()} ${
                      selectedRecord.database === "protein" ? "aa" : "bp"
                    }`
                  : "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Molecule Type</dt>
              <dd className="text-slate-100">{selectedRecord.molType}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Source Database</dt>
              <dd className="text-slate-100">{selectedRecord.database}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Taxonomy ID</dt>
              <dd className="text-slate-100">{selectedRecord.taxId}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Updated</dt>
              <dd className="text-slate-100">{selectedRecord.updateDate}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-2">
            {!fastaRecord && (
              <button
                type="button"
                disabled={fastaLoading}
                onClick={() => handleRetrieveFasta(selectedRecord)}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
              >
                {fastaLoading ? "Retrieving FASTA..." : "Retrieve FASTA"}
              </button>
            )}
            <a
              href={selectedRecord.ncbiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-xs font-medium text-violet-300 hover:bg-violet-500/20"
            >
              Open Official NCBI Record &nearr;
            </a>
          </div>

          {fastaError && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
              {fastaError}
            </div>
          )}

          {fastaRecord && (
            <div className="space-y-3 border-t border-slate-800 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-300">
                  Actual Retrieved Length:{" "}
                  <strong className="text-emerald-400">
                    {fastaRecord.length.toLocaleString()}{" "}
                    {fastaRecord.detectedType === "protein" ? "aa" : "nt"}
                  </strong>
                  {copyStatus && (
                    <span className="ml-3 text-cyan-400">{copyStatus}</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(fastaRecord.rawFasta, "FASTA")}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    Copy FASTA
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(fastaRecord.sequence, "Sequence")}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    Copy Sequence
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadFasta(fastaRecord)}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    Download FASTA
                  </button>
                </div>
              </div>

              <pre className="max-h-60 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-200 whitespace-pre-wrap break-all">
                {fastaRecord.rawFasta}
              </pre>

              {/* Integration with BioLab Analyzers & Sequence Comparison */}
              <div className="flex flex-wrap gap-2 pt-1">
                {onOpenInAnalyzer && (
                  <button
                    type="button"
                    onClick={() => onOpenInAnalyzer(buildPayload(fastaRecord))}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Open in BioLab Analyzer (
                    {fastaRecord.detectedType.toUpperCase()})
                  </button>
                )}
                {onCompareSequence && (
                  <button
                    type="button"
                    onClick={() => onCompareSequence(buildPayload(fastaRecord))}
                    className="rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-400"
                  >
                    Compare with Another Sequence
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NcbiDatabase;

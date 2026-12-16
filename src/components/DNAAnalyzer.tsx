import React, { useMemo, useState } from "react";

interface DNAAnalyzerProps {
  onBack?: () => void;
}

const DEFAULT_DNA = "ATGCGTAACGTTAGCTAGGCTAA";

function cleanDna(raw: string): string {
  return raw
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith(">"))
    .join("")
    .replace(/[^ACGTacgt]/g, "")
    .toUpperCase();
}

function getComplement(seq: string): string {
  const map: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
  return seq
    .split("")
    .map((b) => map[b] || b)
    .join("");
}

export const DNAAnalyzer: React.FC<DNAAnalyzerProps> = ({ onBack }) => {
  const [input, setInput] = useState<string>(DEFAULT_DNA);

  const stats = useMemo(() => {
    const seq = cleanDna(input);
    const len = seq.length;
    let a = 0, t = 0, g = 0, c = 0;

    for (const base of seq) {
      if (base === "A") a++;
      else if (base === "T") t++;
      else if (base === "G") g++;
      else if (base === "C") c++;
    }

    const gcPercent = len > 0 ? ((g + c) / len) * 100 : 0;
    const atPercent = len > 0 ? ((a + t) / len) * 100 : 0;
    const complement = getComplement(seq);
    const reverseComplement = complement.split("").reverse().join("");
    const rna = seq.replace(/T/g, "U");

    return {
      seq,
      len,
      a,
      t,
      g,
      c,
      gcPercent,
      atPercent,
      complement,
      reverseComplement,
      rna,
    };
  }, [input]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">DNA Analyzer</h2>
          <p className="text-xs text-slate-400">
            Base composition, GC/AT content, reverse complement, and RNA transcription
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

      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        <label htmlFor="dna-input" className="mb-2 block text-sm font-semibold text-white">
          DNA Sequence (FASTA or raw A/T/G/C)
        </label>
        <textarea
          id="dna-input"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste DNA sequence or FASTA..."
          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Length</p>
          <p className="mt-1 text-2xl font-bold text-white">{stats.len} bp</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">GC Content</p>
          <p className="mt-1 text-2xl font-bold text-cyan-400">
            {stats.gcPercent.toFixed(2)}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">AT Content</p>
          <p className="mt-1 text-2xl font-bold text-violet-400">
            {stats.atPercent.toFixed(2)}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Base Counts</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-200">
            A:{stats.a} T:{stats.t} G:{stats.g} C:{stats.c}
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 font-mono text-xs">
        <div>
          <p className="mb-1 font-sans text-xs font-semibold text-slate-400">
            Complement (3&prime; &rarr; 5&prime;)
          </p>
          <div className="break-all rounded-lg bg-slate-950 p-3 text-slate-200">
            {stats.complement || "—"}
          </div>
        </div>
        <div>
          <p className="mb-1 font-sans text-xs font-semibold text-slate-400">
            Reverse Complement (5&prime; &rarr; 3&prime;)
          </p>
          <div className="break-all rounded-lg bg-slate-950 p-3 text-cyan-300">
            {stats.reverseComplement || "—"}
          </div>
        </div>
        <div>
          <p className="mb-1 font-sans text-xs font-semibold text-slate-400">
            Transcribed mRNA (5&prime; &rarr; 3&prime;)
          </p>
          <div className="break-all rounded-lg bg-slate-950 p-3 text-emerald-300">
            {stats.rna || "—"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DNAAnalyzer;
  

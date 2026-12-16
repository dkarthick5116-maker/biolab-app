import React, { useState } from "react";
import { DNAAnalyzer as DnaAnalyzer } from "./components/DNAAnalyzer";
import { RNAAnalyzer as RnaAnalyzer } from "./components/RNAAnalyzer";
import { ProteinAnalyzer } from "./components/ProteinAnalyzer";
import SequenceComparison from "./components/SequenceComparison";
import NcbiDatabase, { NcbiTransferPayload } from "./components/NcbiDatabase";

type ActiveView =
  | "dashboard"
  | "dna"
  | "rna"
  | "protein"
  | "comparison"
  | "ncbi";

interface ModuleCard {
  id: Exclude<ActiveView, "dashboard">;
  title: string;
  subtitle: string;
  badge: string;
  accent: string;
}

const MODULE_CARDS: ModuleCard[] = [
  {
    id: "dna",
    title: "DNA Analyzer",
    subtitle:
      "GC content, reverse complement, ORF detection, transcription, and motif scanning.",
    badge: "Step 2",
    accent: "from-cyan-500/20 to-sky-500/5 border-cyan-500/30 hover:border-cyan-400",
  },
  {
    id: "rna",
    title: "RNA Analyzer",
    subtitle:
      "Codon analysis, translation to protein, secondary structure metrics, and base composition.",
    badge: "Step 3",
    accent: "from-teal-500/20 to-emerald-500/5 border-teal-500/30 hover:border-teal-400",
  },
  {
    id: "protein",
    title: "Protein Analyzer",
    subtitle:
      "Molecular weight, isoelectric point, hydropathy profile, and amino acid composition.",
    badge: "Step 4",
    accent: "from-violet-500/20 to-purple-500/5 border-violet-500/30 hover:border-violet-400",
  },
  {
    id: "comparison",
    title: "Sequence Comparison",
    subtitle:
      "Needleman–Wunsch global, Smith–Waterman local, BLOSUM62 scoring, and CSV/FASTA exports.",
    badge: "Step 5",
    accent: "from-sky-500/20 to-indigo-500/5 border-sky-500/30 hover:border-sky-400",
  },
  {
    id: "ncbi",
    title: "NCBI Database",
    subtitle:
      "Live NCBI Entrez search (Nucleotide & Protein), record inspection, and real FASTA retrieval.",
    badge: "Step 6.1",
    accent: "from-emerald-500/20 to-cyan-500/5 border-emerald-500/30 hover:border-emerald-400",
  },
];

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [transferredSeq, setTransferredSeq] =
    useState<NcbiTransferPayload | null>(null);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const handleBackToDashboard = () => {
    setActiveView("dashboard");
  };

  const handleOpenInAnalyzer = (payload: NcbiTransferPayload) => {
    setTransferredSeq(payload);
    setActiveView(payload.targetAnalyzer);
  };

  const handleCompareSequence = (payload: NcbiTransferPayload) => {
    setTransferredSeq(payload);
    setActiveView("comparison");
  };

  const handleCopyTransferred = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(`${label} copied`);
      setTimeout(() => setCopiedLabel(null), 2000);
    } catch {
      setCopiedLabel("Copy failed");
      setTimeout(() => setCopiedLabel(null), 2000);
    }
  };
    return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-violet-500 text-sm font-bold text-slate-950 shadow">
              BL
            </span>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">
                BioLab 2.0
              </h1>
              <p className="text-[11px] text-slate-400">
                Bioinformatics Workstation
              </p>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["dashboard", "Dashboard"],
                ["dna", "DNA"],
                ["rna", "RNA"],
                ["protein", "Protein"],
                ["comparison", "Compare"],
                ["ncbi", "NCBI DB"],
              ] as [ActiveView, string][]
            ).map(([view, label]) => (
              <button
                key={view}
                type="button"
                onClick={() => setActiveView(view)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeView === view
                    ? "bg-cyan-500 text-slate-950 font-semibold"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {/* Transferred NCBI Sequence Banner */}
        {transferredSeq && activeView !== "dashboard" && activeView !== "ncbi" && (
          <div className="mb-5 rounded-xl border border-cyan-500/40 bg-cyan-950/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Sequence Loaded from NCBI ({transferredSeq.accession})
                </p>
                <p className="text-xs text-slate-300">
                  Length: {transferredSeq.sequence.length.toLocaleString()}{" "}
                  {transferredSeq.targetAnalyzer === "protein" ? "aa" : "nt"}
                  {copiedLabel && (
                    <span className="ml-3 font-medium text-emerald-400">
                      {copiedLabel}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyTransferred(transferredSeq.fasta, "FASTA")
                  }
                  className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  Copy FASTA
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyTransferred(transferredSeq.sequence, "Sequence")
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  Copy Sequence
                </button>
                <button
                  type="button"
                  onClick={() => setTransferredSeq(null)}
                  className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-400 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard View */}
        {activeView === "dashboard" && (
          <div className="space-y-8">
            <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 sm:p-8">
              <span className="inline-block rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                BioLab 2.0 &middot; Live NCBI Integration
              </span>
              <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Modern Bioinformatics Analysis Workstation
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Analyze DNA, RNA, and protein sequences, run Needleman–Wunsch
                and Smith–Waterman alignments, and retrieve live records
                directly from the official NCBI Entrez database.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MODULE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveView(card.id)}
                  className={`group flex flex-col justify-between rounded-xl border bg-gradient-to-br p-5 text-left transition ${card.accent}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                        {card.badge}
                      </span>
                      <span className="text-xs text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white">
                        Open &rarr;
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
                     {/* Analyzer & Tool Views */}
        {activeView === "dna" && (
          <DnaAnalyzer onBack={handleBackToDashboard} />
        )}

        {activeView === "rna" && (
          <RnaAnalyzer onBack={handleBackToDashboard} />
        )}

        {activeView === "protein" && (
          <ProteinAnalyzer onBack={handleBackToDashboard} />
        )}

        {activeView === "comparison" && (
          <SequenceComparison onBack={handleBackToDashboard} />
        )}

        {activeView === "ncbi" && (
          <NcbiDatabase
            onBack={handleBackToDashboard}
            onOpenInAnalyzer={handleOpenInAnalyzer}
            onCompareSequence={handleCompareSequence}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
        BioLab 2.0 &middot; Powered by Official NCBI Entrez E-utilities
      </footer>
    </div>
  );
}

export default App;

// Dedicated module structure for DNA Analyzer view rendering if separated into a new file
export function renderDNAAnalyzerView() {
    return `
        <section id="dna-analyzer" class="view">
            <div class="page-header flex items-center justify-between mb-6">
                <div class="flex items-center gap-3">
                    <div class="tool-icon-wrap">
                        <i data-lucide="dna" class="w-6 h-6 text-[#19C5D8]"></i>
                    </div>
                    <div>
                        <h1>DNA Sequence Analyzer</h1>
                        <p>Analyze nucleotide composition, sequence properties, and genetic information.</p>
                    </div>
                </div>
                <button class="chip" onclick="switchView('dashboard')">&larr; Back to Dashboard</button>
            </div>

            <!-- Input Panel -->
            <div class="settings-card">
                <div class="flex justify-between items-center mb-3">
                    <label class="font-semibold text-sm">Sequence Input (FASTA or Raw)</label>
                    <div class="flex gap-2">
                        <button class="chip" onclick="loadSampleDNA()">Load Sample</button>
                        <button class="chip" onclick="clearDNAInput()">Clear</button>
                    </div>
                </div>
                <textarea id="dnaInputText" rows="5" class="w-full bg-[#0B1120] border border-[#1E293B] rounded-lg p-3 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#19C5D8]" placeholder="Paste sequence here (e.g., >Sample\nATGGCCATTGTA)..."></textarea>
                <div class="flex justify-between items-center mt-3">
                    <span id="dnaInputFeedback" class="text-xs text-[#94A3B8]">Length: 0 bp</span>
                    <button class="primary-btn" onclick="executeDNAAnalysis()">Run Analysis</button>
                </div>
            </div>

            <!-- Results Workspace -->
            <div id="dnaResultsWorkspace" class="mt-6 space-y-6" style="display: none;">
                <div class="category-chips">
                    <button class="chip active" onclick="switchDnaTab('overview')">Overview</button>
                    <button class="chip" onclick="switchDnaTab('composition')">Composition</button>
                    <button class="chip" onclick="switchDnaTab('operations')">Operations</button>
                    <button class="chip" onclick="switchDnaTab('translation')">Translation</button>
                    <button class="chip" onclick="switchDnaTab('orfs')">ORF Finder</button>
                </div>

                <!-- Tab 1: Overview -->
                <div id="dnaTabOverview" class="dna-tab-content space-y-4">
                    <div class="tools-grid">
                        <div class="tool-card">
                            <h3>Sequence Length</h3>
                            <p id="statLength" class="text-xl font-bold text-[#19C5D8] mt-2">0 bp</p>
                        </div>
                        <div class="tool-card">
                            <h3>GC Content</h3>
                            <p id="statGC" class="text-xl font-bold text-[#8B7CFF] mt-2">0.00%</p>
                        </div>
                        <div class="tool-card">
                            <h3>AT Content</h3>
                            <p id="statAT" class="text-xl font-bold text-[#27C98B] mt-2">0.00%</p>
                        </div>
                    </div>
                </div>

                <!-- Tab 2: Composition -->
                <div id="dnaTabComposition" class="dna-tab-content settings-card" style="display: none;">
                    <h3 class="mb-3 font-semibold">Nucleotide Distribution</h3>
                    <div id="compositionBreakdown" class="space-y-2 text-sm"></div>
                </div>

                <!-- Tab 3: Operations -->
                <div id="dnaTabOperations" class="dna-tab-content space-y-4" style="display: none;">
                    <div class="settings-card">
                        <h3>Reverse Complement</h3>
                        <textarea id="outRC" rows="3" class="w-full bg-[#0B1120] border border-[#1E293B] rounded-lg p-2 text-xs font-mono mt-2" readonly></textarea>
                        <button class="chip mt-2" onclick="downloadFile('reverse_complement.txt', document.getElementById('outRC').value)">Download FASTA</button>
                    </div>
                    <div class="settings-card">
                        <h3>Transcription (RNA)</h3>
                        <textarea id="outRNA" rows="3" class="w-full bg-[#0B1120] border border-[#1E293B] rounded-lg p-2 text-xs font-mono mt-2" readonly></textarea>
                        <button class="chip mt-2" onclick="downloadFile('transcript.txt', document.getElementById('outRNA').value)">Download RNA</button>
                    </div>
                </div>

                <!-- Tab 4: Translation -->
                <div id="dnaTabTranslation" class="dna-tab-content settings-card" style="display: none;">
                    <div class="flex justify-between items-center mb-3">
                        <h3>Amino Acid Translation</h3>
                        <select id="transFrame" onchange="updateTranslation()" class="bg-[#0B1120] border border-[#1E293B] rounded px-2 py-1 text-xs text-[#F1F5F9]">
                            <option value="1">Frame +1</option>
                            <option value="2">Frame +2</option>
                            <option value="3">Frame +3</option>
                        </select>
                    </div>
                    <textarea id="outProtein" rows="4" class="w-full bg-[#0B1120] border border-[#1E293B] rounded-lg p-2 text-xs font-mono" readonly></textarea>
                    <button class="chip mt-3" onclick="downloadFile('protein.faa', document.getElementById('outProtein').value)">Download Protein FASTA</button>
                </div>

                <!-- Tab 5: ORFs -->
                <div id="dnaTabOrfs" class="dna-tab-content settings-card" style="display: none;">
                    <h3>Open Reading Frames (ORFs)</h3>
                    <div id="orfTableContainer" class="mt-3 overflow-x-auto text-xs"></div>
                </div>
            </div>
        </section>
    `;
}

import { renderDNAAnalyzerView } from './utils/dnaAnalyzerView.js';
import { runDNAUnitTests } from './utils/dnaTests.js';
import { parseFastaOrRaw, validateAndCleanDNA, calculateStats, getReverseComplement, transcribeDNA, translateDNA, findORFs } from './utils/dnaEngine.js';

// Run internal unit tests on startup
runDNAUnitTests();

// Centralized Tool & Database Catalogs
const TOOLS_DATA = [
    { 
        id: 'dna-analyzer', 
        name: 'DNA Analyzer', 
        category: 'Sequence Analysis', 
        description: 'Base frequency calculation, GC/AT skew, reverse complement generation, translation, and ORF detection.', 
        badge: 'Ready',
        icon: 'dna'
    },
    { 
        id: 'rna-analyzer', 
        name: 'RNA Analyzer', 
        category: 'Sequence Analysis', 
        description: 'RNA composition, transcription, and sequence analysis.', 
        badge: 'Coming Soon',
        icon: 'binary'
    },
    { 
        id: 'protein-analyzer', 
        name: 'Protein Analyzer', 
        category: 'Proteomics', 
        description: 'Protein composition, sequence properties, and molecular statistics.', 
        badge: 'Coming Soon',
        icon: 'flask-conical'
    },
    { 
        id: 'sequence-alignment', 
        name: 'Sequence Alignment', 
        category: 'Sequence Comparison', 
        description: 'Compare biological sequences using alignment tools.', 
        badge: 'Coming Soon',
        icon: 'git-compare'
    },
    { 
        id: 'dot-matrix', 
        name: 'Dot Matrix', 
        category: 'Sequence Comparison', 
        description: 'Visual sequence comparison.', 
        badge: 'Coming Soon',
        icon: 'network'
    },
    { 
        id: 'blast-search', 
        name: 'BLAST Search', 
        category: 'Sequence Comparison', 
        description: 'Similarity search against biological sequence databases.', 
        badge: 'Coming Soon',
        icon: 'cpu'
    }
];

const DATABASES_DATA = [
    { 
        name: 'NCBI', 
        description: 'Nucleotide sequences, genomes, BLAST and biological records.', 
        status: 'Integration Planned' 
    },
    { 
        name: 'UniProt', 
        description: 'Protein sequences, protein function and annotations.', 
        status: 'Integration Planned' 
    },
    { 
        name: 'EMBL-EBI', 
        description: 'Bioinformatics services, biological databases and sequence-analysis resources.', 
        status: 'Integration Planned' 
    },
    { 
        name: 'Ensembl', 
        description: 'Genome data, gene annotations and comparative genomics.', 
        status: 'Integration Planned' 
    },
    { 
        name: 'PDB', 
        description: 'Three-dimensional molecular structures.', 
        status: 'Not Connected' 
    },
    { 
        name: 'KEGG', 
        description: 'Pathways, metabolism and biological systems.', 
        status: 'Not Connected' 
    }
];

let favorites = [];
let currentFilter = 'All';
let currentAnalyzedSeq = '';

// Initialize UI on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    renderQuickAccessTools();
    renderDashboardDatabases();
    renderExploreTools();
    renderDatabasesPage();
    setupEventListeners();
    
    if (window.lucide) {
        lucide.createIcons();
    }
});

// Setup Event Listeners
function setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            if (target === 'dna') {
                switchView('dna-analyzer');
            } else {
                switchView(target);
            }
            closeMobileSidebar();
        });
    });

    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            switchView('explore');
            setExploreFilter(category);
        });
    });

    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const closeBtn = document.getElementById('sidebarCloseBtn');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.add('mobile-open');
            backdrop.classList.add('active');
        });
    }

    const closeMobileSidebar = () => {
        if (sidebar) sidebar.classList.remove('mobile-open');
        if (backdrop) backdrop.classList.remove('active');
    };

    if (backdrop) backdrop.addEventListener('click', closeMobileSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileSidebar);

    const globalSearch = document.getElementById('globalSearch');
    if (globalSearch) {
        globalSearch.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            if (query.trim() !== '') {
                switchView('explore');
                document.getElementById('exploreSearch').value = query;
                filterExploreTools(query);
            }
        });
    }

    const exploreSearch = document.getElementById('exploreSearch');
    if (exploreSearch) {
        exploreSearch.addEventListener('input', (e) => {
            filterExploreTools(e.target.value.toLowerCase());
        });
    }

    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            if (chip.getAttribute('data-filter')) {
                document.querySelectorAll('.chip').forEach(c => {
                    if (c.getAttribute('data-filter')) c.classList.remove('active');
                });
                chip.classList.add('active');
                currentFilter = chip.getAttribute('data-filter');
                const searchEl = document.getElementById('exploreSearch');
                filterExploreTools(searchEl ? searchEl.value.toLowerCase() : '');
            }
        });
    });
}

// Router Switcher
function ensureDNAAnalyzerLoaded() {
    let dnaViewElement = document.getElementById('dna-analyzer');
    if (!dnaViewElement) {
        const contentBody = document.querySelector('.content-body');
        if (contentBody) {
            contentBody.insertAdjacentHTML('beforeend', renderDNAAnalyzerView());
        }
    }
}

window.switchView = function(viewId) {
    if (viewId === 'dna-analyzer' || viewId === 'dna') {
        ensureDNAAnalyzerLoaded();
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view'));
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        
        const targetView = document.getElementById('dna-analyzer');
        if (targetView) targetView.classList.add('active-view');
        
        const targetNav = document.querySelector(`.nav-item[data-target="dna"]`) || document.querySelector(`.nav-item[data-target="dna-analyzer"]`);
        if (targetNav) targetNav.classList.add('active');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.lucide) lucide.createIcons();
        return;
    }

    document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view'));
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));

    const targetNav = document.querySelector(`.nav-item[data-target="${viewId}"]`);
    if (targetNav) {
        targetNav.classList.add('active');
    }

    const routeMap = ['dashboard', 'explore', 'databases', 'history', 'favorites', 'settings'];
    if (routeMap.includes(viewId)) {
        document.getElementById(viewId).classList.add('active-view');
        if (viewId === 'favorites') {
            renderFavorites();
        }
    } else {
        document.getElementById('placeholderView').classList.add('active-view');
        const toolTitles = {
            'rna': 'RNA Transcription & Folding',
            'protein': 'Protein Properties & pI',
            'alignment': 'Sequence Alignment Suite',
            'genomics': 'Genomic Annotation Engine',
            'proteomics': 'Proteomics Analysis Workspace',
            'molecular': 'Molecular Biology Workstation'
        };
        document.getElementById('placeholderTitle').textContent = toolTitles[viewId] || 'Bioinformatics Module';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (window.lucide) lucide.createIcons();
};

// Renderers
function renderQuickAccessTools() {
    const grid = document.getElementById('quickAccessGrid');
    if (!grid) return;
    grid.innerHTML = TOOLS_DATA.map(tool => `
        <div class="tool-card" onclick="switchView('${tool.id}')">
            <div>
                <div class="tool-card-header">
                    <div class="tool-icon-wrap">
                        <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                    </div>
                    <span class="status-badge ${tool.badge === 'Ready' ? 'emerald' : 'amber'}">${tool.badge}</span>
                </div>
                <h3>${tool.name}</h3>
                <p>${tool.description}</p>
            </div>
            <div class="tool-card-footer">
                <span class="text-xs text-[#19C5D8]">Launch Tool &rarr;</span>
                <button class="icon-btn" onclick="toggleFavorite('${tool.id}', event)">
                    <i data-lucide="bookmark" class="w-4 h-4 ${favorites.includes(tool.id) ? 'text-[#F4B860] fill-[#F4B860]' : ''}"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function renderDashboardDatabases() {
    const grid = document.getElementById('dashboardDbGrid');
    if (!grid) return;
    grid.innerHTML = DATABASES_DATA.slice(0, 4).map(db => `
        <div class="db-card">
            <div>
                <div class="db-card-top">
                    <h3>${db.name}</h3>
                    <span class="status-badge ${db.status === 'Integration Planned' ? 'amber' : 'emerald'}">${db.status}</span>
                </div>
                <p>${db.description}</p>
            </div>
        </div>
    `).join('');
}

function renderExploreTools() {
    const grid = document.getElementById('exploreToolsGrid');
    if (!grid) return;
    grid.innerHTML = TOOLS_DATA.map(tool => `
        <div class="tool-card" onclick="switchView('${tool.id}')">
            <div>
                <div class="tool-card-header">
                    <div class="tool-icon-wrap">
                        <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                    </div>
                    <span class="status-badge ${tool.badge === 'Ready' ? 'emerald' : 'amber'}">${tool.badge}</span>
                </div>
                <h3>${tool.name}</h3>
                <p>${tool.description}</p>
            </div>
            <div class="tool-card-footer">
                <span class="text-xs text-[#94A3B8]">Category: ${tool.category}</span>
                <button class="icon-btn" onclick="toggleFavorite('${tool.id}', event)">
                    <i data-lucide="bookmark" class="w-4 h-4 ${favorites.includes(tool.id) ? 'text-[#F4B860] fill-[#F4B860]' : ''}"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function renderDatabasesPage() {
    const grid = document.getElementById('fullDbGrid');
    if (!grid) return;
    grid.innerHTML = DATABASES_DATA.map(db => `
        <div class="db-card">
            <div>
                <div class="db-card-top">
                    <h3>${db.name}</h3>
                    <span class="status-badge ${db.status === 'Integration Planned' ? 'amber' : 'emerald'}">${db.status}</span>
                </div>
                <p>${db.description}</p>
            </div>
        </div>
    `).join('');
}

function renderFavorites() {
    const grid = document.getElementById('favoritesGrid');
    if (!grid) return;
    const favTools = TOOLS_DATA.filter(t => favorites.includes(t.id));
    
    if (favTools.length === 0) {
        grid.innerHTML = `
            <div class="empty-state-card" style="grid-column: 1 / -1;">
                <i data-lucide="bookmark" class="w-10 h-10 text-[#94A3B8] opacity-40 mb-3"></i>
                <h3>No favorites pinned yet</h3>
                <p>Click the bookmark icon on any tool card to add it to your quick access favorites.</p>
            </div>
        `;
    } else {
        grid.innerHTML = favTools.map(tool => `
            <div class="tool-card" onclick="switchView('${tool.id}')">
                <div>
                    <div class="tool-card-header">
                        <div class="tool-icon-wrap">
                            <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                        </div>
                        <span class="status-badge ${tool.badge === 'Ready' ? 'emerald' : 'amber'}">${tool.badge}</span>
                    </div>
                    <h3>${tool.name}</h3>
                    <p>${tool.description}</p>
                </div>
                <div class="tool-card-footer">
                    <span class="text-xs text-[#19C5D8]">Launch Tool &rarr;</span>
                    <button class="icon-btn" onclick="toggleFavorite('${tool.id}', event)">
                        <i data-lucide="bookmark" class="w-4 h-4 text-[#F4B860] fill-[#F4B860]"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    if (window.lucide) lucide.createIcons();
}

// DNA Analyzer Controller Logic
window.loadSampleDNA = function() {
    const inputEl = document.getElementById('dnaInputText');
    if (inputEl) {
        inputEl.value = ">Sample_GENE_1\nATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG";
        window.updateInputFeedback();
    }
};

window.clearDNAInput = function() {
    const inputEl = document.getElementById('dnaInputText');
    const wsEl = document.getElementById('dnaResultsWorkspace');
    if (inputEl) inputEl.value = '';
    if (wsEl) wsEl.style.display = 'none';
    window.updateInputFeedback();
};

window.updateInputFeedback = function() {
    const inputEl = document.getElementById('dnaInputText');
    if (!inputEl) return;
    const val = inputEl.value;
    const { rawSeq } = parseFastaOrRaw(val);
    const validation = validateAndCleanDNA(rawSeq);
    
    const feedback = document.getElementById('dnaInputFeedback');
    if (feedback) {
        if (!validation.isValid) {
            feedback.innerHTML = `<span class="text-[#F4B860]">Invalid characters found at positions: ${validation.invalidPositions.map(p => p.index).join(', ')}</span>`;
        } else {
            feedback.textContent = `Length: ${rawSeq.length} bp (Valid DNA)`;
        }
    }
};

window.executeDNAAnalysis = function() {
    const inputEl = document.getElementById('dnaInputText');
    if (!inputEl) return;
    const val = inputEl.value;
    const { rawSeq } = parseFastaOrRaw(val);
    const validation = validateAndCleanDNA(rawSeq);

    if (!validation.isValid) {
        alert("Please correct invalid nucleotide characters before analysis.");
        return;
    }
    if (rawSeq.length === 0) {
        alert("Please enter a valid DNA sequence.");
        return;
    }

    currentAnalyzedSeq = validation.cleaned;
    
    const stats = calculateStats(currentAnalyzedSeq);
    document.getElementById('statLength').textContent = `${stats.length} bp`;
    document.getElementById('statGC').textContent = `${stats.gcPercent}%`;
    document.getElementById('statAT').textContent = `${stats.atPercent}%`;

    document.getElementById('compositionBreakdown').innerHTML = `
        <div>Adenine (A): ${stats.counts.A} (${stats.percentages.A}%)</div>
        <div>Thymine (T): ${stats.counts.T} (${stats.percentages.T}%)</div>
        <div>Guanine (G): ${stats.counts.G} (${stats.percentages.G}%)</div>
        <div>Cytosine (C): ${stats.counts.C} (${stats.percentages.C}%)</div>
        <div>Ambiguous (N): ${stats.counts.Ambiguous} (${stats.percentages.Ambiguous}%)</div>
    `;

    document.getElementById('outRC').value = getReverseComplement(currentAnalyzedSeq);
    document.getElementById('outRNA').value = transcribeDNA(currentAnalyzedSeq);

    window.updateTranslation();

    const orfs = findORFs(currentAnalyzedSeq);
    const orfContainer = document.getElementById('orfTableContainer');
    if (orfContainer) {
        orfContainer.innerHTML = orfs.length === 0 ? '<p class="text-[#94A3B8]">No ORFs detected.</p>' : `
            <table class="w-full text-left border-collapse">
                <thead><tr class="border-b border-[#1E293B]"><th class="p-2">Frame</th><th class="p-2">Start</th><th class="p-2">End</th><th class="p-2">Length</th></tr></thead>
                <tbody>
                    ${orfs.map(o => `<tr class="border-b border-[#1E293B]/50"><td class="p-2">+${o.frame}</td><td class="p-2">${o.start}</td><td class="p-2">${o.end}</td><td class="p-2">${o.length} bp</td></tr>`).join('')}
                </tbody>
            </table>
        `;
    }

    const ws = document.getElementById('dnaResultsWorkspace');
    if (ws) ws.style.display = 'block';
    if (window.lucide) lucide.createIcons();
};

window.updateTranslation = function() {
    const frameSel = document.getElementById('transFrame');
    const outProtein = document.getElementById('outProtein');
    if (frameSel && outProtein) {
        const frame = parseInt(frameSel.value);
        outProtein.value = translateDNA(currentAnalyzedSeq, frame);
    }
};

window.switchDnaTab = function(tabName) {
    document.querySelectorAll('.dna-tab-content').forEach(el => el.style.display = 'none');
    const targetTab = document.getElementById(`dnaTab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
    if (targetTab) targetTab.style.display = 'block';
};

window.downloadFile = function(filename, text) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
};

window.toggleFavorite = function(toolId, event) {
    event.stopPropagation();
    if (favorites.includes(toolId)) {
        favorites = favorites.filter(id => id !== toolId);
    } else {
        favorites.push(toolId);
    }
    renderQuickAccessTools();
    renderExploreTools();
    if (document.getElementById('favorites').classList.contains('active-view')) {
        renderFavorites();
    }
    if (window.lucide) lucide.createIcons();
};

window.setExploreFilter = function(categoryName) {
    currentFilter = categoryName;
    document.querySelectorAll('.chip').forEach(chip => {
        if (chip.getAttribute('data-filter') === categoryName) {
            chip.classList.add('active');
        } else if (chip.getAttribute('data-filter')) {
            chip.classList.remove('active');
        }
    });
    const searchEl = document.getElementById('exploreSearch');
    filterExploreTools(searchEl ? searchEl.value.toLowerCase() : '');
};

function filterExploreTools(query) {
    const grid = document.getElementById('exploreToolsGrid');
    if (!grid) return;
    const filtered = TOOLS_DATA.filter(tool => {
        const matchesCategory = currentFilter === 'All' || tool.category === currentFilter;
        const matchesQuery = tool.name.toLowerCase().includes(query) || tool.description.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state-card" style="grid-column: 1 / -1;">
                <i data-lucide="search" class="w-10 h-10 text-[#94A3B8] opacity-40 mb-3"></i>
                <h3>No matching tools found</h3>
                <p>Try adjusting your search query or selecting a different category filter.</p>
            </div>
        `;
    } else {
        grid.innerHTML = filtered.map(tool => `
            <div class="tool-card" onclick="switchView('${tool.id}')">
                <div>
                    <div class="tool-card-header">
                        <div class="tool-icon-wrap">
                            <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                        </div>
                        <span class="status-badge ${tool.badge === 'Ready' ? 'emerald' : 'amber'}">${tool.badge}</span>
                    </div>
                    <h3>${tool.name}</h3>
                    <p>${tool.description}</p>
                </div>
                <div class="tool-card-footer">
                    <span class="text-xs text-[#94A3B8]">Category: ${tool.category}</span>
                    <button class="icon-btn" onclick="toggleFavorite('${tool.id}', event)">
                        <i data-lucide="bookmark" class="w-4 h-4 ${favorites.includes(tool.id) ? 'text-[#F4B860] fill-[#F4B860]' : ''}"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    if (window.lucide) lucide.createIcons();
}

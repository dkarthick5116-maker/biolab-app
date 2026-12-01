// Centralized Tool & Database Catalogs
const TOOLS_DATA = [
    // Update TOOLS_DATA entry for DNA Analyzer
{ 
    id: 'dna-analyzer', 
    name: 'DNA Analyzer', 
    category: 'Sequence Analysis', 
    description: 'Base frequency calculation, GC/AT skew, reverse complement generation, translation, and ORF detection.', 
    badge: 'Ready', // Changed from Coming Soon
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
    // Navigation handling
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            switchView(target);
            closeMobileSidebar();
        });
    });

    // Category Card clicks on dashboard
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            switchView('explore');
            setExploreFilter(category);
        });
    });

    // Mobile Sidebar Toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const closeBtn = document.getElementById('sidebarCloseBtn');

    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.add('mobile-open');
        backdrop.classList.add('active');
    });

    const closeMobileSidebar = () => {
        sidebar.classList.remove('mobile-open');
        backdrop.classList.remove('active');
    };

    backdrop.addEventListener('click', closeMobileSidebar);
    closeBtn.addEventListener('click', closeMobileSidebar);

    // Global Search Filter
    const globalSearch = document.getElementById('globalSearch');
    globalSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (query.trim() !== '') {
            switchView('explore');
            document.getElementById('exploreSearch').value = query;
            filterExploreTools(query);
        }
    });

    // Explore Search Filter
    const exploreSearch = document.getElementById('exploreSearch');
    exploreSearch.addEventListener('input', (e) => {
        filterExploreTools(e.target.value.toLowerCase());
    });

    // Explore Category Chips
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentFilter = chip.getAttribute('data-filter');
            filterExploreTools(exploreSearch.value.toLowerCase());
        });
    });
}

// Router Switcher
function switchView(viewId) {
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
        // Render tool placeholder page
        document.getElementById('placeholderView').classList.add('active-view');
        const toolTitles = {
            'dna': 'DNA Analysis Module',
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
}

// Renderers
function renderQuickAccessTools() {
    const grid = document.getElementById('quickAccessGrid');
    grid.innerHTML = TOOLS_DATA.map(tool => `
        <div class="tool-card" onclick="switchView('${getRouteId(tool.id)}')">
            <div>
                <div class="tool-card-header">
                    <div class="tool-icon-wrap">
                        <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                    </div>
                    <span class="status-badge amber">${tool.badge}</span>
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
    grid.innerHTML = TOOLS_DATA.map(tool => `
        <div class="tool-card" onclick="switchView('${getRouteId(tool.id)}')">
            <div>
                <div class="tool-card-header">
                    <div class="tool-icon-wrap">
                        <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                    </div>
                    <span class="status-badge amber">${tool.badge}</span>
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
            <div class="tool-card" onclick="switchView('${getRouteId(tool.id)}')">
                <div>
                    <div class="tool-card-header">
                        <div class="tool-icon-wrap">
                            <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                        </div>
                        <span class="status-badge amber">${tool.badge}</span>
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

// Helpers
function getRouteId(toolId) {
    if (toolId.includes('dna')) return 'dna';
    if (toolId.includes('rna')) return 'rna';
    if (toolId.includes('protein')) return 'protein';
    if (toolId.includes('alignment')) return 'alignment';
    if (toolId.includes('dot')) return 'molecular';
    return 'explore';
}

function toggleFavorite(toolId, event) {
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
}

function setExploreFilter(categoryName) {
    currentFilter = categoryName;
    document.querySelectorAll('.chip').forEach(chip => {
        if (chip.getAttribute('data-filter') === categoryName) {
            chip.classList.add('active');
        } else {
            chip.classList.remove('active');
        }
    });
    filterExploreTools('');
}

function filterExploreTools(query) {
    const grid = document.getElementById('exploreToolsGrid');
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
            <div class="tool-card" onclick="switchView('${getRouteId(tool.id)}')">
                <div>
                    <div class="tool-card-header">
                        <div class="tool-icon-wrap">
                            <i data-lucide="${tool.icon}" class="w-4 h-4"></i>
                        </div>
                        <span class="status-badge amber">${tool.badge}</span>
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
                        

import { useState, useMemo } from 'react';
import {
  Dna,
  FileCode,
  Activity,
  Compass,
  Search,
  Globe,
  Database,
  Star,
  Clock,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  FlaskConical,
  Binary
} from 'lucide-react';

export interface RecentActivityItem {
  id: string;
  toolName: string;
  description: string;
  timestamp: string;
  viewId: string;
}

export interface DashboardProps {
  onNavigate: (viewId: string) => void;
  recentActivities?: RecentActivityItem[];
  favoriteToolIds?: string[];
  onToggleFavorite?: (toolId: string) => void;
}

interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: 'Sequence Analysis' | 'Sequence Comparison' | 'Genomics' | 'Proteomics' | 'Molecular Biology';
  icon: typeof Dna;
  status: 'Ready' | 'In Development' | 'Planned';
  badgeColor: string;
  isAvailable: boolean;
}

interface DatabaseResource {
  id: string;
  name: string;
  fullName: string;
  description: string;
  url: string;
  status: 'External Link' | 'API Planned';
}

const TOOLS_CATALOG: ToolDefinition[] = [
  {
    id: 'dna-analyzer',
    name: 'DNA Analyzer',
    description: 'Nucleotide composition, reverse complement, transcription, translation, and open reading frames.',
    category: 'Sequence Analysis',
    icon: Dna,
    status: 'Ready',
    badgeColor: '#27C98B',
    isAvailable: true,
  },
  {
    id: 'rna-analyzer',
    name: 'RNA Analyzer',
    description: 'RNA secondary structure predictions, GC/AU profiles, and codon usage calculation.',
    category: 'Sequence Analysis',
    icon: FileCode,
    status: 'In Development',
    badgeColor: '#8B7CFF',
    isAvailable: false,
  },
  {
    id: 'protein-analyzer',
    name: 'Protein Analyzer',
    description: 'Isoelectric point (pI), molecular weight, extinction coefficient, and hydrophobicity.',
    category: 'Proteomics',
    icon: Activity,
    status: 'In Development',
    badgeColor: '#8B7CFF',
    isAvailable: false,
  },
  {
    id: 'sequence-alignment',
    name: 'Sequence Alignment',
    description: 'Pairwise Needleman-Wunsch global and Smith-Waterman local alignment engines.',
    category: 'Sequence Comparison',
    icon: Compass,
    status: 'Planned',
    badgeColor: '#94A3B8',
    isAvailable: false,
  },
  {
    id: 'blast-search',
    name: 'BLAST Search',
    description: 'Local and remote alignment queries against curated nucleotide and protein references.',
    category: 'Sequence Comparison',
    icon: Binary,
    status: 'Planned',
    badgeColor: '#94A3B8',
    isAvailable: false,
  },
  {
    id: 'genome-explorer',
    name: 'Genome Explorer',
    description: 'Structural feature visualization, exon-intron coordinate mapping, and FASTA tracks.',
    category: 'Genomics',
    icon: Globe,
    status: 'Planned',
    badgeColor: '#94A3B8',
    isAvailable: false,
  }
];

const EXTERNAL_DATABASES: DatabaseResource[] = [
  {
    id: 'ncbi',
    name: 'NCBI',
    fullName: 'National Center for Biotechnology Information',
    description: 'GenBank, PubMed, and nucleotide references.',
    url: 'https://www.ncbi.nlm.nih.gov/',
    status: 'External Link',
  },
  {
    id: 'uniprot',
    name: 'UniProt',
    fullName: 'Universal Protein Resource',
    description: 'Comprehensive protein sequence and functional annotation repository.',
    url: 'https://www.uniprot.org/',
    status: 'External Link',
  },
  {
    id: 'embl-ebi',
    name: 'EMBL-EBI',
    fullName: 'European Bioinformatics Institute',
    description: 'Data infrastructure, Ensembl, and analytical biology web services.',
    url: 'https://www.ebi.ac.uk/',
    status: 'External Link',
  },
  {
    id: 'ensembl',
    name: 'Ensembl',
    fullName: 'Ensembl Genome Browser',
    description: 'Vertebrate genome annotation, comparative analysis, and variation data.',
    url: 'https://www.ensembl.org/',
    status: 'External Link',
  },
  {
    id: 'pdb',
    name: 'PDB',
    fullName: 'Protein Data Bank',
    description: '3D structural data of proteins, nucleic acids, and complex assemblies.',
    url: 'https://www.rcsb.org/',
    status: 'External Link',
  },
  {
    id: 'kegg',
    name: 'KEGG',
    fullName: 'Kyoto Encyclopedia of Genes and Genomes',
    description: 'Metabolic pathway wiring diagrams and functional chemical databases.',
    url: 'https://www.kegg.jp/',
    status: 'External Link',
  }
];

const ANALYSIS_CATEGORIES = [
  'All',
  'Sequence Analysis',
  'Sequence Comparison',
  'Genomics',
  'Proteomics',
  'Molecular Biology'
] as const;
    export default function Dashboard({
  onNavigate,
  recentActivities = [],
  favoriteToolIds = [],
  onToggleFavorite
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Filter tools by category and search term
  const filteredTools = useMemo(() => {
    return TOOLS_CATALOG.filter((tool) => {
      const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const favoriteTools = useMemo(() => {
    return TOOLS_CATALOG.filter((tool) => favoriteToolIds.includes(tool.id));
  }, [favoriteToolIds]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* 1. Hero & Welcome Section */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: '#162338',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          padding: '32px 28px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '640px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '4px 12px', borderRadius: '20px', backgroundColor: 'rgba(25, 197, 216, 0.1)', border: '1px solid rgba(25, 197, 216, 0.25)', marginBottom: '16px' }}>
            <Sparkles size={14} color="#19C5D8" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#19C5D8', letterSpacing: '0.04em' }}>BIOINFORMATICS SUITE</span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 700, margin: '0 0 10px 0', color: '#F1F5F9', lineHeight: 1.25 }}>
            Welcome to BioLab <span style={{ color: '#19C5D8' }}>2.0</span>
          </h1>
          <p style={{ margin: 0, fontSize: '0.95rem', color: '#94A3B8', lineHeight: 1.6 }}>
            Your intelligent workspace for computational biology and sequence analysis.
          </p>
        </div>

        {/* Ambient Scientific Glow Accent */}
        <div
          style={{
            position: 'absolute',
            right: '-40px',
            top: '-50px',
            width: '280px',
            height: '280px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(25, 197, 216, 0.15) 0%, rgba(139, 124, 255, 0.08) 50%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
      </section>

      {/* 2. Quick Search & Category Filters */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', flex: '1 1 320px', maxWidth: '480px' }}>
            <Search size={18} color="#64748B" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools, algorithms, or analysis types..."
              style={{
                width: '100%',
                padding: '11px 16px 11px 42px',
                backgroundColor: '#0F1929',
                border: '1px solid #1E293B',
                borderRadius: '10px',
                color: '#F1F5F9',
                fontSize: '0.9rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Category Chips */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', maxWidth: '100%' }}>
            {ANALYSIS_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  style={{
                    whiteSpace: 'nowrap',
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    backgroundColor: isActive ? 'rgba(25, 197, 216, 0.15)' : '#0F1929',
                    color: isActive ? '#19C5D8' : '#94A3B8',
                    border: isActive ? '1px solid #19C5D8' : '1px solid #1E293B',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>
                  {/* 3. Quick Access Tool Cards */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#F1F5F9', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FlaskConical size={18} color="#19C5D8" /> Sequence Analysis Tools
          </h2>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>{filteredTools.length} modules</span>
        </div>

        {filteredTools.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#0F1929', border: '1px dashed #1E293B', borderRadius: '12px' }}>
            <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.9rem' }}>No bioinformatics tools matched "{searchQuery}".</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {filteredTools.map((tool) => {
              const IconComponent = tool.icon;
              const isFav = favoriteToolIds.includes(tool.id);

              return (
                <div
                  key={tool.id}
                  onClick={() => tool.isAvailable && onNavigate(tool.id)}
                  style={{
                    backgroundColor: '#162338',
                    border: '1px solid #1E293B',
                    borderRadius: '12px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: tool.isAvailable ? 'pointer' : 'default',
                    opacity: tool.isAvailable ? 1 : 0.75,
                    transition: 'border-color 0.2s ease, transform 0.15s ease',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(25, 197, 216, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IconComponent size={20} color="#19C5D8" />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {onToggleFavorite && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(tool.id);
                            }}
                            title="Toggle Favorite"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', color: isFav ? '#F59E0B' : '#64748B' }}
                          >
                            <Star size={16} fill={isFav ? '#F59E0B' : 'none'} />
                          </button>
                        )}
                        <span
                          style={{
                            fontSize: '0.72rem',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontWeight: 600,
                            color: tool.badgeColor,
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: `1px solid ${tool.badgeColor}33`,
                          }}
                        >
                          {tool.status}
                        </span>
                      </div>
                    </div>

                    <h3 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: 600, color: '#F1F5F9' }}>
                      {tool.name}
                    </h3>
                    <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: '#94A3B8', lineHeight: 1.5 }}>
                      {tool.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{tool.category}</span>
                    {tool.isAvailable ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#19C5D8', fontWeight: 500 }}>
                        Launch <ArrowRight size={14} />
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>In Pipeline</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Favorites & Pinned Tools */}
      <section>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#F1F5F9', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Star size={18} color="#F59E0B" /> Pinned & Favorites
        </h2>
        {favoriteTools.length === 0 ? (
          <div style={{ padding: '24px', backgroundColor: '#0F1929', border: '1px solid #1E293B', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Star size={18} color="#F59E0B" />
            </div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 500, color: '#F1F5F9' }}>No pinned tools yet</div>
              <div style={{ fontSize: '0.8rem', color: '#64748B' }}>Mark your frequent biological analysis tools with a star to access them faster.</div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
            {favoriteTools.map((fav) => (
              <div
                key={fav.id}
                onClick={() => fav.isAvailable && onNavigate(fav.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  backgroundColor: '#162338',
                  border: '1px solid #1E293B',
                  borderRadius: '10px',
                  cursor: fav.isAvailable ? 'pointer' : 'default',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <fav.icon size={18} color="#19C5D8" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#F1F5F9' }}>{fav.name}</span>
                </div>
                <ChevronRight size={16} color="#64748B" />
              </div>
            ))}
          </div>
        )}
      </section>
            {/* 5. Database Resources Section */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#F1F5F9', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} color="#8B7CFF" /> Curated Biological Databases
          </h2>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Reference Repositories</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
          {EXTERNAL_DATABASES.map((db) => (
            <a
              key={db.id}
              href={db.url}
              target="_blank"
              rel="noreferrer noopener"
              style={{
                textDecoration: 'none',
                backgroundColor: '#0F1929',
                border: '1px solid #1E293B',
                borderRadius: '10px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'border-color 0.15s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#F1F5F9' }}>{db.name}</span>
                  <ExternalLink size={14} color="#64748B" />
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94A3B8', lineHeight: 1.4 }}>
                  {db.description}
                </p>
              </div>
              <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#64748B' }} />
                <span style={{ fontSize: '0.72rem', color: '#64748B' }}>{db.status}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 6. Recent Activity Log */}
      <section style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#F1F5F9', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} color="#27C98B" /> Recent Analyses
        </h2>

        {recentActivities.length === 0 ? (
          <div
            style={{
              padding: '28px',
              backgroundColor: '#0F1929',
              border: '1px dashed #1E293B',
              borderRadius: '12px',
              textAlign: 'center',
            }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.03)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
              <Clock size={18} color="#64748B" />
            </div>
            <div style={{ fontSize: '0.9rem', color: '#F1F5F9', fontWeight: 500, marginBottom: '4px' }}>No analysis history yet</div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748B' }}>
              Sequences evaluated in the DNA Analyzer or other modules will appear here automatically.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {recentActivities.map((act) => (
              <div
                key={act.id}
                onClick={() => onNavigate(act.viewId)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 18px',
                  backgroundColor: '#162338',
                  border: '1px solid #1E293B',
                  borderRadius: '10px',
                  cursor: 'pointer',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#F1F5F9' }}>{act.toolName}</div>
                  <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>{act.description}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{act.timestamp}</span>
                  <ChevronRight size={16} color="#64748B" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
    }

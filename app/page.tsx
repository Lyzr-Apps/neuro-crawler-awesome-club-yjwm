'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import {
  Home,
  Search,
  Clock,
  Settings,
  Database,
  Zap,
  BarChart3,
  Activity,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ExternalLink,
  Download,
  Trash2,
  Play,
  ArrowUpDown,
  AlertCircle,
  FileText,
  TrendingUp,
  AlertTriangle,
  Layers,
  Lightbulb,
  Star,
  Eye,
  RotateCcw,
  Brain,
  Plus,
  X,
  Check,
  FileDown
} from 'lucide-react'

// ========== CONSTANTS ==========

const MANAGER_AGENT_ID = '69996108730bbd74d53e89b8'
const EXPORT_AGENT_ID = '6999610833bee1a8dbeac320'

const THEME_VARS = {
  '--background': '231 18% 14%',
  '--foreground': '60 30% 96%',
  '--card': '232 16% 18%',
  '--card-foreground': '60 30% 96%',
  '--primary': '265 89% 72%',
  '--primary-foreground': '231 18% 14%',
  '--secondary': '232 16% 24%',
  '--secondary-foreground': '60 30% 96%',
  '--muted': '232 16% 28%',
  '--muted-foreground': '228 10% 62%',
  '--accent': '135 94% 60%',
  '--accent-foreground': '231 18% 14%',
  '--destructive': '0 100% 62%',
  '--destructive-foreground': '60 30% 96%',
  '--border': '232 16% 28%',
  '--input': '232 16% 32%',
  '--ring': '265 89% 72%',
  '--radius': '0.875rem',
  '--sidebar-background': '231 18% 12%',
  '--sidebar-foreground': '60 30% 96%',
  '--sidebar-border': '232 16% 22%',
  '--sidebar-primary': '265 89% 72%',
  '--sidebar-primary-foreground': '231 18% 14%',
} as React.CSSProperties

const PLATFORMS = ['Kaggle', 'Zenodo', 'OpenNeuro', 'PhysioNet', 'Google Dataset Search', 'NIH', 'IEEE DataPort', 'ACM']
const MODALITIES = ['EEG', 'fMRI', 'Speech', 'Behavioral', 'Facial', 'Eye-tracking', 'Genetic']

const AGENTS_INFO = [
  { id: MANAGER_AGENT_ID, name: 'Dataset Discovery Coordinator', role: 'Manager - orchestrates crawling, analysis, synthesis' },
  { id: EXPORT_AGENT_ID, name: 'Report Export Agent', role: 'Independent - generates downloadable reports' },
]

// ========== TYPES ==========

interface DiscoveryScores {
  clinical_relevance?: number
  modality_richness?: number
  ai_readiness?: number
  label_quality?: number
  dataset_size?: number
  recency?: number
}

interface RankedDataset {
  rank?: number
  name?: string
  disorder?: string
  modality?: string
  sample_size?: string
  label_type?: string
  license?: string
  access_link?: string
  access_type?: string
  ai_suitability_score?: number
  final_score?: number
  scores?: DiscoveryScores
  justification?: string
  suggested_pipelines?: string[]
}

interface StrategicSummary {
  trends?: string[]
  gaps?: string[]
  common_modalities?: string[]
  recommendations?: string[]
}

interface DiscoverySummary {
  total_datasets_found?: number
  platforms_crawled?: number
  avg_ai_readiness?: number
  top_modality?: string
  disorder_focus?: string
}

interface Top10Highlight {
  name?: string
  score?: number
  highlight?: string
  best_for?: string
}

interface DiscoveryReport {
  discovery_summary?: DiscoverySummary
  ranked_datasets?: RankedDataset[]
  strategic_summary?: StrategicSummary
  top_10_highlights?: Top10Highlight[]
}

interface DiscoveryRun {
  id: string
  date: string
  config: {
    disorderFocus: string
    selectedPlatforms: string[]
    selectedModalities: string[]
    keywordOverrides: string
    scoringWeights: Record<string, number>
  }
  totalDatasets: number
  avgScore: number
  topModality: string
  status: string
  report: DiscoveryReport
}

interface ExportFile {
  file_url?: string
  name?: string
  format_type?: string
}

// ========== SAMPLE DATA ==========

const SAMPLE_REPORT: DiscoveryReport = {
  discovery_summary: {
    total_datasets_found: 47,
    platforms_crawled: 6,
    avg_ai_readiness: 7.3,
    top_modality: 'EEG',
    disorder_focus: 'Both',
  },
  ranked_datasets: [
    { rank: 1, name: 'OpenNeuro ASD EEG Resting State', disorder: 'ASD', modality: 'EEG', sample_size: '1,200 subjects', label_type: 'Clinical Diagnosis', license: 'CC-BY-4.0', access_link: 'https://openneuro.org/datasets/ds003', access_type: 'Open', ai_suitability_score: 9.2, final_score: 9.4, scores: { clinical_relevance: 9.5, modality_richness: 8.0, ai_readiness: 9.2, label_quality: 9.8, dataset_size: 9.0, recency: 8.7 }, justification: 'Large-scale, well-labeled EEG dataset with resting-state paradigm ideal for deep learning classification.', suggested_pipelines: ['CNN-LSTM for EEG classification', 'Transformer-based EEG encoder', 'Spectral feature extraction + XGBoost'] },
    { rank: 2, name: 'ABIDE I - Autism fMRI', disorder: 'ASD', modality: 'fMRI', sample_size: '1,112 subjects', label_type: 'Clinical + Phenotypic', license: 'CC-BY-SA', access_link: 'https://fcon_1000.projects.nitrc.org/indi/abide/', access_type: 'Open', ai_suitability_score: 9.0, final_score: 9.1, scores: { clinical_relevance: 9.3, modality_richness: 7.5, ai_readiness: 9.0, label_quality: 9.5, dataset_size: 8.8, recency: 7.2 }, justification: 'Gold-standard multi-site fMRI dataset with comprehensive phenotypic data.', suggested_pipelines: ['Graph Neural Networks on connectivity matrices', 'BrainNetCNN', '3D-CNN on volumetric data'] },
    { rank: 3, name: 'COBRE Schizophrenia fMRI', disorder: 'Schizophrenia', modality: 'fMRI', sample_size: '146 subjects', label_type: 'DSM-IV Diagnosis', license: 'CC-BY-4.0', access_link: 'https://fcon_1000.projects.nitrc.org/indi/retro/cobre.html', access_type: 'Open', ai_suitability_score: 8.5, final_score: 8.7, scores: { clinical_relevance: 9.0, modality_richness: 7.0, ai_readiness: 8.5, label_quality: 9.2, dataset_size: 6.0, recency: 7.0 }, justification: 'Well-curated schizophrenia fMRI dataset with strict diagnostic criteria.', suggested_pipelines: ['Functional connectivity + SVM', 'Dynamic causal modeling', 'LSTM on fMRI time series'] },
    { rank: 4, name: 'PhysioNet Schizophrenia EEG', disorder: 'Schizophrenia', modality: 'EEG', sample_size: '81 subjects', label_type: 'Clinical Diagnosis', license: 'PhysioNet Open', access_link: 'https://physionet.org/content/eeg-schizophrenia/', access_type: 'Open', ai_suitability_score: 7.8, final_score: 8.0, scores: { clinical_relevance: 8.5, modality_richness: 6.5, ai_readiness: 7.8, label_quality: 8.0, dataset_size: 5.5, recency: 6.0 }, justification: 'Valuable EEG dataset for schizophrenia with event-related potential paradigms.', suggested_pipelines: ['ERP analysis + Random Forest', 'Wavelet-CNN', 'Transfer learning from healthy EEG models'] },
    { rank: 5, name: 'Kaggle ASD Screening Behavioral', disorder: 'ASD', modality: 'Behavioral', sample_size: '704 subjects', label_type: 'Screening Score', license: 'CC0', access_link: 'https://kaggle.com/datasets/asd-screening', access_type: 'Open', ai_suitability_score: 7.5, final_score: 7.6, scores: { clinical_relevance: 7.0, modality_richness: 5.0, ai_readiness: 7.5, label_quality: 7.0, dataset_size: 6.5, recency: 8.0 }, justification: 'Accessible behavioral screening data suitable for baseline ML models.', suggested_pipelines: ['Gradient Boosted Trees', 'Neural network classifier', 'Ensemble methods'] },
  ],
  strategic_summary: {
    trends: [
      'Increasing availability of multi-modal datasets combining neuroimaging with behavioral measures',
      'Growing adoption of open-access licensing across major repositories',
      'Shift toward larger sample sizes through multi-site collaborations',
      'Rising interest in longitudinal datasets for developmental trajectory analysis',
    ],
    gaps: [
      'Limited speech and voice-based datasets for neurodevelopmental disorders',
      'Insufficient eye-tracking data with clinical-grade annotations',
      'Lack of standardized genetic + imaging combined datasets',
      'Few datasets include real-world ecological validity measures',
    ],
    common_modalities: ['EEG', 'fMRI', 'Behavioral', 'Genetic', 'Speech'],
    recommendations: [
      'Prioritize datasets with both clinical diagnosis labels and continuous severity scores for regression tasks',
      'Consider data augmentation strategies for smaller schizophrenia datasets',
      'Leverage transfer learning from large healthy-population neuroimaging datasets',
      'Establish data harmonization pipelines for multi-site dataset integration',
    ],
  },
  top_10_highlights: [
    { name: 'OpenNeuro ASD EEG Resting State', score: 9.4, highlight: 'Largest open-access ASD EEG dataset with clinical-grade labels', best_for: 'Deep learning EEG classification' },
    { name: 'ABIDE I - Autism fMRI', score: 9.1, highlight: 'Multi-site fMRI with comprehensive phenotypic data', best_for: 'Graph neural networks on brain connectivity' },
    { name: 'COBRE Schizophrenia fMRI', score: 8.7, highlight: 'Well-curated schizophrenia fMRI with strict DSM-IV criteria', best_for: 'Functional connectivity analysis' },
    { name: 'PhysioNet Schizophrenia EEG', score: 8.0, highlight: 'Event-related potential EEG data for schizophrenia', best_for: 'ERP analysis and wavelet-based classification' },
    { name: 'Kaggle ASD Screening Behavioral', score: 7.6, highlight: 'Accessible behavioral data for quick prototyping', best_for: 'Baseline ML models and feature engineering' },
  ],
}

const SAMPLE_HISTORY: DiscoveryRun[] = [
  {
    id: 'sample-1',
    date: '2025-02-20T14:30:00Z',
    config: { disorderFocus: 'Both', selectedPlatforms: ['Kaggle', 'Zenodo', 'OpenNeuro', 'PhysioNet'], selectedModalities: ['EEG', 'fMRI'], keywordOverrides: '', scoringWeights: { clinical_relevance: 5, modality_richness: 5, ai_readiness: 5, label_quality: 5, dataset_size: 5, recency: 5 } },
    totalDatasets: 47,
    avgScore: 7.3,
    topModality: 'EEG',
    status: 'complete',
    report: SAMPLE_REPORT,
  },
  {
    id: 'sample-2',
    date: '2025-02-18T09:15:00Z',
    config: { disorderFocus: 'ASD', selectedPlatforms: ['OpenNeuro', 'PhysioNet'], selectedModalities: ['EEG'], keywordOverrides: 'resting state', scoringWeights: { clinical_relevance: 8, modality_richness: 3, ai_readiness: 7, label_quality: 9, dataset_size: 5, recency: 6 } },
    totalDatasets: 23,
    avgScore: 8.1,
    topModality: 'EEG',
    status: 'complete',
    report: SAMPLE_REPORT,
  },
]

// ========== HELPERS ==========

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

// ========== INLINE COMPONENTS ==========

function ScoreBadge({ score, label }: { score: number; label?: string }) {
  const safeScore = typeof score === 'number' ? score : 0
  const color = safeScore >= 8 ? 'hsl(135,94%,60%)' : safeScore >= 5 ? 'hsl(31,100%,65%)' : 'hsl(0,100%,62%)'
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-bold" style={{ backgroundColor: `${color}20`, color }}>
      {label && <span className="font-sans font-normal opacity-70">{label}</span>}
      {safeScore.toFixed(1)}
    </span>
  )
}

function MetricCard({ icon: Icon, title, value, subtitle }: { icon: React.ElementType; title: string; value: string | number; subtitle?: string }) {
  return (
    <Card className="bg-card border-border shadow-xl shadow-black/30">
      <CardContent className="p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-[0.875rem] bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function StrategicSection({ title, icon: Icon, items, colorClass }: { title: string; icon: React.ElementType; items: string[]; colorClass: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button className="w-full flex items-center justify-between p-4 bg-card border border-border rounded-[0.875rem] hover:bg-secondary/50 transition-colors">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${colorClass}`}>
              <Icon className="h-4 w-4" />
            </div>
            <span className="font-semibold text-foreground">{title}</span>
            <Badge variant="secondary" className="text-xs">{items.length}</Badge>
          </div>
          {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 space-y-2 px-4 pb-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2 p-3 bg-secondary/30 rounded-lg">
              <ChevronRight className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">{item}</p>
            </div>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="bg-card border-border shadow-xl shadow-black/30">
      <CardHeader className="pb-3 px-4 pt-4">
        <CardTitle className="text-xs font-semibold text-foreground flex items-center gap-2">
          <Brain className="h-3.5 w-3.5 text-primary" /> Agent Pipeline
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1.5 px-4 pb-4">
        {AGENTS_INFO.map((agent) => (
          <div key={agent.id} className="flex items-center gap-2 p-1.5 rounded-lg bg-secondary/30">
            <div className={`h-2 w-2 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-[hsl(135,94%,60%)] animate-pulse' : 'bg-muted-foreground/40'}`} />
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-foreground truncate">{agent.name}</p>
              <p className="text-[9px] text-muted-foreground truncate">{agent.role}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// ========== ERROR BOUNDARY ==========

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ========== MAIN PAGE ==========

export default function Page() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'dashboard' | 'discovery' | 'results' | 'history' | 'settings'>('dashboard')

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Discovery state
  const [discoveryLoading, setDiscoveryLoading] = useState(false)
  const [discoveryStage, setDiscoveryStage] = useState<string>('')
  const [discoveryProgress, setDiscoveryProgress] = useState(0)
  const [currentReport, setCurrentReport] = useState<DiscoveryReport | null>(null)
  const [discoveryHistory, setDiscoveryHistory] = useState<DiscoveryRun[]>([])
  const [error, setError] = useState<string | null>(null)

  // Configuration
  const [disorderFocus, setDisorderFocus] = useState<'ASD' | 'Schizophrenia' | 'Both'>('Both')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['Kaggle', 'Zenodo', 'OpenNeuro', 'PhysioNet'])
  const [selectedModalities, setSelectedModalities] = useState<string[]>([])
  const [keywordOverrides, setKeywordOverrides] = useState('')
  const [scoringWeights, setScoringWeights] = useState<Record<string, number>>({
    clinical_relevance: 5,
    modality_richness: 5,
    ai_readiness: 5,
    label_quality: 5,
    dataset_size: 5,
    recency: 5,
  })

  // Export
  const [exportLoading, setExportLoading] = useState(false)
  const [exportFiles, setExportFiles] = useState<ExportFile[]>([])
  const [exportStatus, setExportStatus] = useState<string | null>(null)

  // Results table
  const [sortField, setSortField] = useState<string>('rank')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [filterDisorder, setFilterDisorder] = useState<string>('all')
  const [filterModality, setFilterModality] = useState<string>('all')
  const [expandedRow, setExpandedRow] = useState<number | null>(null)
  const [scoreRangeMin, setScoreRangeMin] = useState(0)

  // Agent activity
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('discovery_history')
      if (saved) {
        setDiscoveryHistory(JSON.parse(saved))
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Sample data effect
  useEffect(() => {
    if (showSampleData) {
      setCurrentReport(SAMPLE_REPORT)
      setDiscoveryHistory(SAMPLE_HISTORY)
    } else {
      setCurrentReport(null)
      try {
        const saved = localStorage.getItem('discovery_history')
        if (saved) {
          setDiscoveryHistory(JSON.parse(saved))
        } else {
          setDiscoveryHistory([])
        }
      } catch {
        setDiscoveryHistory([])
      }
    }
  }, [showSampleData])

  // Dashboard metrics
  const dashboardMetrics = useMemo(() => {
    const history = discoveryHistory
    const totalDatasets = history.reduce((sum, run) => sum + (run?.totalDatasets ?? 0), 0)
    const avgScores = history.filter(r => (r?.avgScore ?? 0) > 0)
    const avgScore = avgScores.length > 0 ? avgScores.reduce((s, r) => s + (r?.avgScore ?? 0), 0) / avgScores.length : 0
    const modalities = history.map(r => r?.topModality).filter(Boolean)
    const modalityCounts: Record<string, number> = {}
    modalities.forEach(m => { if (m) modalityCounts[m] = (modalityCounts[m] || 0) + 1 })
    const topModality = Object.entries(modalityCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'N/A'
    return { totalDatasets, avgScore, runsThisMonth: history.length, topModality }
  }, [discoveryHistory])

  // Toggle platform
  const togglePlatform = useCallback((platform: string) => {
    setSelectedPlatforms(prev => prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform])
  }, [])

  // Toggle modality
  const toggleModality = useCallback((mod: string) => {
    setSelectedModalities(prev => prev.includes(mod) ? prev.filter(m => m !== mod) : [...prev, mod])
  }, [])

  // Run discovery
  const handleRunDiscovery = useCallback(async () => {
    setDiscoveryLoading(true)
    setError(null)
    setDiscoveryStage('Crawling platforms...')
    setDiscoveryProgress(15)
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = JSON.stringify({
      disorder_focus: disorderFocus,
      platforms: selectedPlatforms,
      modalities: selectedModalities,
      keywords: keywordOverrides,
      scoring_weights: scoringWeights,
    })

    const progressInterval = setInterval(() => {
      setDiscoveryProgress(prev => {
        if (prev < 30) { setDiscoveryStage('Crawling platforms...'); return prev + 2 }
        if (prev < 60) { setDiscoveryStage('Analyzing relevance...'); return prev + 1.5 }
        if (prev < 85) { setDiscoveryStage('Synthesizing report...'); return prev + 1 }
        return prev
      })
    }, 800)

    const result = await callAIAgent(message, MANAGER_AGENT_ID)
    clearInterval(progressInterval)
    setDiscoveryProgress(100)
    setDiscoveryStage('Complete!')
    setActiveAgentId(null)

    if (result.success && result?.response?.status === 'success') {
      const data = result.response.result as DiscoveryReport
      setCurrentReport(data)
      const run: DiscoveryRun = {
        id: String(Date.now()),
        date: new Date().toISOString(),
        config: { disorderFocus, selectedPlatforms, selectedModalities, keywordOverrides, scoringWeights },
        totalDatasets: data?.discovery_summary?.total_datasets_found ?? 0,
        avgScore: data?.discovery_summary?.avg_ai_readiness ?? 0,
        topModality: data?.discovery_summary?.top_modality ?? 'N/A',
        status: 'complete',
        report: data,
      }
      setDiscoveryHistory(prev => {
        const newHistory = [run, ...prev]
        localStorage.setItem('discovery_history', JSON.stringify(newHistory))
        return newHistory
      })
      setTimeout(() => setActiveTab('results'), 1000)
    } else {
      setError(result?.response?.message || result?.error || 'Discovery failed. Please try again.')
    }

    setDiscoveryLoading(false)
  }, [disorderFocus, selectedPlatforms, selectedModalities, keywordOverrides, scoringWeights])

  // Export report
  const handleExportReport = useCallback(async () => {
    if (!currentReport) return
    setExportLoading(true)
    setError(null)
    setExportStatus(null)
    setActiveAgentId(EXPORT_AGENT_ID)

    const message = JSON.stringify({
      action: 'export',
      report: currentReport,
    })

    const result = await callAIAgent(message, EXPORT_AGENT_ID)
    setActiveAgentId(null)

    if (result.success) {
      const exportData = result?.response?.result
      setExportStatus(exportData?.export_status ?? 'Export complete')
      if (Array.isArray(result?.module_outputs?.artifact_files)) {
        setExportFiles(result.module_outputs.artifact_files as ExportFile[])
      }
    } else {
      setError(result?.response?.message || result?.error || 'Export failed.')
    }

    setExportLoading(false)
  }, [currentReport])

  // Sorted and filtered datasets
  const processedDatasets = useMemo(() => {
    const datasets = Array.isArray(currentReport?.ranked_datasets) ? [...currentReport.ranked_datasets] : []
    let filtered = datasets

    if (filterDisorder !== 'all') {
      filtered = filtered.filter(d => (d?.disorder ?? '').toLowerCase() === filterDisorder.toLowerCase())
    }
    if (filterModality !== 'all') {
      filtered = filtered.filter(d => (d?.modality ?? '').toLowerCase().includes(filterModality.toLowerCase()))
    }
    if (scoreRangeMin > 0) {
      filtered = filtered.filter(d => (d?.final_score ?? 0) >= scoreRangeMin)
    }

    filtered.sort((a, b) => {
      const aVal = (a as Record<string, unknown>)?.[sortField] ?? 0
      const bVal = (b as Record<string, unknown>)?.[sortField] ?? 0
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal
      }
      return sortDirection === 'asc' ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal))
    })
    return filtered
  }, [currentReport, sortField, sortDirection, filterDisorder, filterModality, scoreRangeMin])

  // Sort handler
  const handleSort = useCallback((field: string) => {
    setSortField(prev => {
      if (prev === field) {
        setSortDirection(d => d === 'asc' ? 'desc' : 'asc')
        return prev
      }
      setSortDirection('asc')
      return field
    })
  }, [])

  // Delete run
  const deleteRun = useCallback((id: string) => {
    setDiscoveryHistory(prev => {
      const updated = prev.filter(r => r.id !== id)
      localStorage.setItem('discovery_history', JSON.stringify(updated))
      return updated
    })
  }, [])

  // Load run
  const loadRun = useCallback((run: DiscoveryRun) => {
    setCurrentReport(run.report)
    setActiveTab('results')
  }, [])

  // Re-run from history
  const rerunFromHistory = useCallback((run: DiscoveryRun) => {
    const config = run.config
    if (config) {
      setDisorderFocus((config.disorderFocus as 'ASD' | 'Schizophrenia' | 'Both') ?? 'Both')
      setSelectedPlatforms(Array.isArray(config.selectedPlatforms) ? config.selectedPlatforms : ['Kaggle', 'Zenodo', 'OpenNeuro', 'PhysioNet'])
      setSelectedModalities(Array.isArray(config.selectedModalities) ? config.selectedModalities : [])
      setKeywordOverrides(config.keywordOverrides ?? '')
      if (config.scoringWeights) setScoringWeights(config.scoringWeights)
    }
    setActiveTab('discovery')
  }, [])

  // Nav items
  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: Home },
    { key: 'discovery' as const, label: 'New Discovery', icon: Search },
    { key: 'results' as const, label: 'Results', icon: FileText },
    { key: 'history' as const, label: 'History', icon: Clock },
    { key: 'settings' as const, label: 'Settings', icon: Settings },
  ]

  // Format date
  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    } catch {
      return dateStr
    }
  }

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground flex font-sans">
        {/* LEFT SIDEBAR */}
        <aside className="w-64 shrink-0 bg-[hsl(231,18%,12%)] border-r border-[hsl(232,16%,22%)] flex flex-col h-screen sticky top-0">
          <div className="p-5 border-b border-[hsl(232,16%,22%)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-[0.875rem] bg-primary/20">
                <Brain className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-foreground leading-tight">NeuroDataset</h1>
                <p className="text-[10px] text-muted-foreground leading-tight">AI-Powered Dataset Discovery</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.key
              return (
                <button key={item.key} onClick={() => setActiveTab(item.key)} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-[0.875rem] text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary/15 text-primary shadow-lg shadow-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
                  <item.icon className={`h-4 w-4 ${isActive ? 'text-primary' : ''}`} />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="p-3 border-t border-[hsl(232,16%,22%)]">
            <AgentStatusPanel activeAgentId={activeAgentId} />
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 min-h-screen overflow-y-auto">
          {/* Top Bar */}
          <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border px-8 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">{navItems.find(n => n.key === activeTab)?.label ?? 'Dashboard'}</h2>
              <p className="text-xs text-muted-foreground">NeuroDataset Intelligence Platform</p>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} />
            </div>
          </header>

          {/* Error Banner */}
          {error && (
            <div className="mx-8 mt-4 p-4 bg-destructive/10 border border-destructive/30 rounded-[0.875rem] flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
              <p className="text-sm text-destructive flex-1">{error}</p>
              <Button variant="ghost" size="sm" onClick={() => setError(null)} className="text-destructive hover:bg-destructive/10">
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="p-8">
            {/* ======== DASHBOARD ======== */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricCard icon={Database} title="Total Datasets Found" value={dashboardMetrics.totalDatasets} subtitle="Across all runs" />
                  <MetricCard icon={Zap} title="Avg AI Readiness" value={dashboardMetrics.avgScore > 0 ? dashboardMetrics.avgScore.toFixed(1) : '--'} subtitle="Mean score" />
                  <MetricCard icon={BarChart3} title="Runs This Month" value={dashboardMetrics.runsThisMonth} subtitle="Discovery crawls" />
                  <MetricCard icon={Activity} title="Top Modality" value={dashboardMetrics.topModality} subtitle="Most frequent" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Recent Runs */}
                  <div className="lg:col-span-2">
                    <Card className="bg-card border-border shadow-xl shadow-black/30">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold">Recent Discovery Runs</CardTitle>
                        <CardDescription className="text-muted-foreground text-xs">Browse your past discovery crawls</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {discoveryHistory.length === 0 ? (
                          <div className="text-center py-12">
                            <Database className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">No Discovery Runs Yet</h3>
                            <p className="text-sm text-muted-foreground mb-4">Start your first discovery to explore neuro-AI datasets across multiple platforms.</p>
                            <Button onClick={() => setActiveTab('discovery')} className="bg-primary text-primary-foreground hover:bg-primary/90">
                              <Search className="h-4 w-4 mr-2" /> Start First Discovery
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {discoveryHistory.slice(0, 5).map((run) => (
                              <div key={run.id} className="flex items-center justify-between p-3 rounded-[0.875rem] bg-secondary/30 hover:bg-secondary/50 transition-colors">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                                    <FileText className="h-4 w-4 text-primary" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">{run?.config?.disorderFocus ?? 'N/A'} - {(run?.config?.selectedPlatforms?.length ?? 0)} platforms</p>
                                    <p className="text-xs text-muted-foreground">{formatDate(run?.date ?? '')}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  <Badge variant="secondary" className="text-xs">{run?.totalDatasets ?? 0} datasets</Badge>
                                  <ScoreBadge score={run?.avgScore ?? 0} />
                                  <Button variant="ghost" size="sm" onClick={() => loadRun(run)} className="text-primary hover:text-primary/80 hover:bg-primary/10">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-4">
                    <Card className="bg-gradient-to-br from-primary/20 to-primary/5 border-primary/30 shadow-xl shadow-black/30">
                      <CardContent className="p-6 text-center">
                        <div className="p-3 rounded-full bg-primary/20 w-fit mx-auto mb-4">
                          <Search className="h-8 w-8 text-primary" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground mb-2">New Discovery</h3>
                        <p className="text-sm text-muted-foreground mb-4">Configure and launch a new dataset discovery crawl across multiple platforms.</p>
                        <Button onClick={() => setActiveTab('discovery')} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20">
                          <Plus className="h-4 w-4 mr-2" /> Launch Discovery
                        </Button>
                      </CardContent>
                    </Card>

                    {currentReport && (
                      <Card className="bg-card border-border shadow-xl shadow-black/30">
                        <CardContent className="p-6 text-center">
                          <FileText className="h-8 w-8 text-[hsl(135,94%,60%)] mx-auto mb-2" />
                          <h3 className="text-sm font-semibold text-foreground mb-1">Latest Report Available</h3>
                          <p className="text-xs text-muted-foreground mb-3">{currentReport?.discovery_summary?.total_datasets_found ?? 0} datasets found</p>
                          <Button variant="outline" size="sm" onClick={() => setActiveTab('results')} className="w-full border-border hover:bg-secondary/50">
                            View Results
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ======== DISCOVERY CONFIGURATION ======== */}
            {activeTab === 'discovery' && (
              <div className="space-y-6">
                {discoveryLoading ? (
                  <Card className="bg-card border-border shadow-xl shadow-black/30">
                    <CardContent className="p-12">
                      <div className="max-w-md mx-auto text-center">
                        <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-6" />
                        <h3 className="text-xl font-bold text-foreground mb-2">Discovery in Progress</h3>
                        <p className="text-sm text-muted-foreground mb-6">{discoveryStage}</p>
                        <Progress value={discoveryProgress} className="h-3 mb-4" />
                        <div className="flex justify-between text-xs text-muted-foreground mt-3">
                          <span className={discoveryProgress >= 15 ? 'text-primary font-semibold' : ''}>Crawling</span>
                          <span className={discoveryProgress >= 30 ? 'text-primary font-semibold' : ''}>Analyzing</span>
                          <span className={discoveryProgress >= 60 ? 'text-primary font-semibold' : ''}>Synthesizing</span>
                          <span className={discoveryProgress >= 100 ? 'text-[hsl(135,94%,60%)] font-semibold' : ''}>Complete</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Data Selection */}
                      <Card className="bg-card border-border shadow-xl shadow-black/30">
                        <CardHeader>
                          <CardTitle className="text-base font-semibold flex items-center gap-2">
                            <Database className="h-4 w-4 text-primary" /> Data Selection
                          </CardTitle>
                          <CardDescription className="text-xs text-muted-foreground">Choose disorders, platforms, and modalities</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          {/* Disorder Focus */}
                          <div>
                            <Label className="text-sm font-medium text-foreground mb-3 block">Disorder Focus</Label>
                            <div className="flex gap-2">
                              {(['ASD', 'Schizophrenia', 'Both'] as const).map((d) => (
                                <Button key={d} variant={disorderFocus === d ? 'default' : 'outline'} size="sm" onClick={() => setDisorderFocus(d)} className={disorderFocus === d ? 'bg-primary text-primary-foreground' : 'border-border text-foreground hover:bg-secondary/50'}>
                                  {d}
                                </Button>
                              ))}
                            </div>
                          </div>

                          <Separator className="bg-border" />

                          {/* Platform Selection */}
                          <div>
                            <Label className="text-sm font-medium text-foreground mb-3 block">Platforms</Label>
                            <div className="grid grid-cols-2 gap-2">
                              {PLATFORMS.map((p) => (
                                <label key={p} className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary/30 cursor-pointer transition-colors">
                                  <Checkbox checked={selectedPlatforms.includes(p)} onCheckedChange={() => togglePlatform(p)} />
                                  <span className="text-sm text-foreground">{p}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <Separator className="bg-border" />

                          {/* Modality Filters */}
                          <div>
                            <Label className="text-sm font-medium text-foreground mb-3 block">Modality Filters</Label>
                            <div className="flex flex-wrap gap-2">
                              {MODALITIES.map((m) => {
                                const isSelected = selectedModalities.includes(m)
                                return (
                                  <button key={m} onClick={() => toggleModality(m)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${isSelected ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-secondary text-foreground hover:bg-secondary/80 border border-border'}`}>
                                    {isSelected && <Check className="h-3 w-3 inline mr-1" />}{m}
                                  </button>
                                )
                              })}
                            </div>
                            {selectedModalities.length === 0 && (
                              <p className="text-xs text-muted-foreground mt-2">No filter applied - all modalities will be included</p>
                            )}
                          </div>
                        </CardContent>
                      </Card>

                      {/* Scoring Config */}
                      <Card className="bg-card border-border shadow-xl shadow-black/30">
                        <CardHeader>
                          <CardTitle className="text-base font-semibold flex items-center gap-2">
                            <Settings className="h-4 w-4 text-primary" /> Scoring Configuration
                          </CardTitle>
                          <CardDescription className="text-xs text-muted-foreground">Adjust scoring weights and keyword overrides</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          {/* Keywords */}
                          <div>
                            <Label className="text-sm font-medium text-foreground mb-2 block">Keyword Overrides</Label>
                            <Textarea placeholder="Enter additional search keywords (e.g., resting state, task-based, longitudinal)..." value={keywordOverrides} onChange={(e) => setKeywordOverrides(e.target.value)} className="bg-input border-border text-foreground placeholder:text-muted-foreground min-h-[80px] rounded-[0.875rem]" />
                            <p className="text-xs text-muted-foreground mt-1">Optional - refine search with specific terms</p>
                          </div>

                          <Separator className="bg-border" />

                          {/* Scoring Weights */}
                          <div>
                            <Label className="text-sm font-medium text-foreground mb-4 block">Scoring Dimension Weights (0-10)</Label>
                            <div className="space-y-5">
                              {Object.entries(scoringWeights).map(([key, value]) => {
                                const label = key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
                                return (
                                  <div key={key} className="space-y-2">
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm text-foreground">{label}</span>
                                      <span className="text-sm font-mono text-primary font-bold">{value}</span>
                                    </div>
                                    <Slider value={[value]} min={0} max={10} step={1} onValueChange={(v) => setScoringWeights(prev => ({ ...prev, [key]: v[0] ?? prev[key] }))} className="w-full" />
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Run Button */}
                    <div className="flex flex-col items-center gap-2">
                      <Button onClick={handleRunDiscovery} disabled={selectedPlatforms.length === 0} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/30 px-12 py-6 text-base font-semibold rounded-[0.875rem]">
                        <Play className="h-5 w-5 mr-2" /> Run Discovery
                      </Button>
                      {selectedPlatforms.length === 0 && (
                        <p className="text-sm text-destructive">Please select at least one platform</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ======== RESULTS ======== */}
            {activeTab === 'results' && (
              <div className="space-y-6">
                {!currentReport ? (
                  <Card className="bg-card border-border shadow-xl shadow-black/30">
                    <CardContent className="p-12 text-center">
                      <FileText className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-foreground mb-2">No Results Yet</h3>
                      <p className="text-sm text-muted-foreground mb-4">Run a discovery first to see results here, or toggle Sample Data to preview.</p>
                      <Button onClick={() => setActiveTab('discovery')} className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Search className="h-4 w-4 mr-2" /> Start Discovery
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {/* Summary Stats Bar */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      <div className="p-3 bg-card border border-border rounded-[0.875rem] text-center shadow-lg shadow-black/20">
                        <p className="text-xs text-muted-foreground">Datasets Found</p>
                        <p className="text-xl font-bold text-foreground">{currentReport?.discovery_summary?.total_datasets_found ?? 0}</p>
                      </div>
                      <div className="p-3 bg-card border border-border rounded-[0.875rem] text-center shadow-lg shadow-black/20">
                        <p className="text-xs text-muted-foreground">Platforms Crawled</p>
                        <p className="text-xl font-bold text-foreground">{currentReport?.discovery_summary?.platforms_crawled ?? 0}</p>
                      </div>
                      <div className="p-3 bg-card border border-border rounded-[0.875rem] text-center shadow-lg shadow-black/20">
                        <p className="text-xs text-muted-foreground">Avg AI Readiness</p>
                        <p className="text-xl font-bold text-[hsl(135,94%,60%)]">{typeof currentReport?.discovery_summary?.avg_ai_readiness === 'number' ? currentReport.discovery_summary.avg_ai_readiness.toFixed(1) : '--'}</p>
                      </div>
                      <div className="p-3 bg-card border border-border rounded-[0.875rem] text-center shadow-lg shadow-black/20">
                        <p className="text-xs text-muted-foreground">Top Modality</p>
                        <p className="text-xl font-bold text-primary">{currentReport?.discovery_summary?.top_modality ?? 'N/A'}</p>
                      </div>
                      <div className="p-3 bg-card border border-border rounded-[0.875rem] text-center shadow-lg shadow-black/20">
                        <p className="text-xs text-muted-foreground">Disorder Focus</p>
                        <p className="text-xl font-bold text-foreground">{currentReport?.discovery_summary?.disorder_focus ?? 'N/A'}</p>
                      </div>
                    </div>

                    {/* Strategic Summary */}
                    <Card className="bg-card border-border shadow-xl shadow-black/30">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Lightbulb className="h-4 w-4 text-[hsl(31,100%,65%)]" /> Strategic Summary
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <StrategicSection title="Trends" icon={TrendingUp} items={Array.isArray(currentReport?.strategic_summary?.trends) ? currentReport.strategic_summary.trends : []} colorClass="bg-[hsl(191,97%,70%)]/20 text-[hsl(191,97%,70%)]" />
                        <StrategicSection title="Gaps" icon={AlertTriangle} items={Array.isArray(currentReport?.strategic_summary?.gaps) ? currentReport.strategic_summary.gaps : []} colorClass="bg-destructive/20 text-destructive" />
                        <StrategicSection title="Common Modalities" icon={Layers} items={Array.isArray(currentReport?.strategic_summary?.common_modalities) ? currentReport.strategic_summary.common_modalities : []} colorClass="bg-primary/20 text-primary" />
                        <StrategicSection title="Recommendations" icon={Lightbulb} items={Array.isArray(currentReport?.strategic_summary?.recommendations) ? currentReport.strategic_summary.recommendations : []} colorClass="bg-[hsl(135,94%,60%)]/20 text-[hsl(135,94%,60%)]" />
                      </CardContent>
                    </Card>

                    {/* Filters */}
                    <Card className="bg-card border-border shadow-xl shadow-black/30">
                      <CardContent className="p-4">
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-muted-foreground whitespace-nowrap">Disorder:</Label>
                            <select value={filterDisorder} onChange={(e) => setFilterDisorder(e.target.value)} className="bg-input border border-border text-foreground text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-ring">
                              <option value="all">All</option>
                              <option value="ASD">ASD</option>
                              <option value="Schizophrenia">Schizophrenia</option>
                            </select>
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-muted-foreground whitespace-nowrap">Modality:</Label>
                            <select value={filterModality} onChange={(e) => setFilterModality(e.target.value)} className="bg-input border border-border text-foreground text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-ring">
                              <option value="all">All</option>
                              {MODALITIES.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-muted-foreground whitespace-nowrap">Min Score:</Label>
                            <Input type="number" min={0} max={10} step={0.5} value={scoreRangeMin} onChange={(e) => setScoreRangeMin(parseFloat(e.target.value) || 0)} className="w-20 bg-input border-border text-foreground text-sm rounded-lg" />
                          </div>
                          <Badge variant="secondary" className="text-xs">{processedDatasets.length} results</Badge>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Dataset Table */}
                    <Card className="bg-card border-border shadow-xl shadow-black/30 overflow-hidden">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Database className="h-4 w-4 text-primary" /> Ranked Datasets
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <div className="min-w-[950px]">
                            {/* Table Header */}
                            <div className="grid grid-cols-[50px_1fr_100px_90px_100px_90px_90px_80px_70px_70px] gap-2 px-4 py-3 bg-secondary/30 border-b border-border text-xs font-semibold text-muted-foreground">
                              <button onClick={() => handleSort('rank')} className="flex items-center gap-1 hover:text-foreground transition-colors">
                                # <ArrowUpDown className="h-3 w-3" />
                              </button>
                              <button onClick={() => handleSort('name')} className="flex items-center gap-1 hover:text-foreground transition-colors text-left">
                                Name <ArrowUpDown className="h-3 w-3" />
                              </button>
                              <span>Disorder</span>
                              <span>Modality</span>
                              <span>Sample Size</span>
                              <span>Label</span>
                              <span>License</span>
                              <span>Access</span>
                              <button onClick={() => handleSort('ai_suitability_score')} className="flex items-center gap-1 hover:text-foreground transition-colors">
                                AI <ArrowUpDown className="h-3 w-3" />
                              </button>
                              <button onClick={() => handleSort('final_score')} className="flex items-center gap-1 hover:text-foreground transition-colors">
                                Final <ArrowUpDown className="h-3 w-3" />
                              </button>
                            </div>

                            {/* Table Rows */}
                            {processedDatasets.length === 0 ? (
                              <div className="p-8 text-center text-muted-foreground text-sm">No datasets match the current filters</div>
                            ) : (
                              processedDatasets.map((ds, idx) => (
                                <React.Fragment key={idx}>
                                  <button onClick={() => setExpandedRow(expandedRow === idx ? null : idx)} className="w-full grid grid-cols-[50px_1fr_100px_90px_100px_90px_90px_80px_70px_70px] gap-2 px-4 py-3 border-b border-border/50 text-sm hover:bg-secondary/20 transition-colors text-left items-center">
                                    <span className="font-mono text-muted-foreground text-xs">{ds?.rank ?? idx + 1}</span>
                                    <span className="font-medium text-foreground truncate text-xs">{ds?.name ?? 'Unknown'}</span>
                                    <Badge variant="outline" className="text-[10px] w-fit">{ds?.disorder ?? 'N/A'}</Badge>
                                    <span className="text-xs text-muted-foreground">{ds?.modality ?? 'N/A'}</span>
                                    <span className="text-xs text-muted-foreground">{ds?.sample_size ?? 'N/A'}</span>
                                    <span className="text-xs text-muted-foreground truncate">{ds?.label_type ?? 'N/A'}</span>
                                    <span className="text-xs text-muted-foreground truncate">{ds?.license ?? 'N/A'}</span>
                                    <div>
                                      {(ds?.access_type ?? '').toLowerCase() === 'restricted' ? (
                                        <Badge variant="destructive" className="text-[10px]">Restricted</Badge>
                                      ) : (
                                        <Badge variant="secondary" className="text-[10px]">{ds?.access_type ?? 'N/A'}</Badge>
                                      )}
                                    </div>
                                    <ScoreBadge score={ds?.ai_suitability_score ?? 0} />
                                    <ScoreBadge score={ds?.final_score ?? 0} />
                                  </button>

                                  {/* Expanded Detail */}
                                  {expandedRow === idx && (
                                    <div className="px-6 py-4 bg-secondary/10 border-b border-border space-y-4">
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                          <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Justification</h4>
                                          <p className="text-sm text-foreground">{ds?.justification ?? 'No justification provided'}</p>
                                          {ds?.access_link && (
                                            <a href={ds.access_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 mt-2 underline">
                                              <ExternalLink className="h-3 w-3" /> Access Dataset
                                            </a>
                                          )}
                                        </div>
                                        <div>
                                          <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Dimension Scores</h4>
                                          <div className="grid grid-cols-2 gap-2">
                                            <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Clinical Relevance</span><ScoreBadge score={ds?.scores?.clinical_relevance ?? 0} /></div>
                                            <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Modality Richness</span><ScoreBadge score={ds?.scores?.modality_richness ?? 0} /></div>
                                            <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">AI Readiness</span><ScoreBadge score={ds?.scores?.ai_readiness ?? 0} /></div>
                                            <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Label Quality</span><ScoreBadge score={ds?.scores?.label_quality ?? 0} /></div>
                                            <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Dataset Size</span><ScoreBadge score={ds?.scores?.dataset_size ?? 0} /></div>
                                            <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Recency</span><ScoreBadge score={ds?.scores?.recency ?? 0} /></div>
                                          </div>
                                        </div>
                                      </div>
                                      {Array.isArray(ds?.suggested_pipelines) && ds.suggested_pipelines.length > 0 && (
                                        <div>
                                          <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Suggested ML Pipelines</h4>
                                          <div className="flex flex-wrap gap-2">
                                            {ds.suggested_pipelines.map((pipeline, pIdx) => (
                                              <Badge key={pIdx} variant="secondary" className="text-xs bg-primary/10 text-primary border-primary/20">{pipeline}</Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </React.Fragment>
                              ))
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Top 10 Highlights */}
                    {Array.isArray(currentReport?.top_10_highlights) && currentReport.top_10_highlights.length > 0 && (
                      <Card className="bg-card border-border shadow-xl shadow-black/30">
                        <CardHeader>
                          <CardTitle className="text-base font-semibold flex items-center gap-2">
                            <Star className="h-4 w-4 text-[hsl(31,100%,65%)]" /> Top Highlights
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {currentReport.top_10_highlights.map((highlight, idx) => (
                              <div key={idx} className="p-4 bg-secondary/30 rounded-[0.875rem] border border-border/50 hover:border-primary/30 transition-colors">
                                <div className="flex items-start justify-between mb-2">
                                  <h4 className="text-sm font-semibold text-foreground leading-tight flex-1 mr-2">{highlight?.name ?? 'Unknown'}</h4>
                                  <ScoreBadge score={highlight?.score ?? 0} />
                                </div>
                                <p className="text-xs text-muted-foreground mb-3">{highlight?.highlight ?? ''}</p>
                                <div className="flex items-center gap-1">
                                  <Zap className="h-3 w-3 text-[hsl(31,100%,65%)]" />
                                  <span className="text-xs text-[hsl(31,100%,65%)] font-medium">Best for: {highlight?.best_for ?? 'N/A'}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Export Footer */}
                    <Card className="bg-card border-border shadow-xl shadow-black/30">
                      <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div>
                            <h4 className="text-sm font-semibold text-foreground">Export Report</h4>
                            <p className="text-xs text-muted-foreground">Generate downloadable JSON and Markdown files</p>
                          </div>
                          <div className="flex items-center gap-3">
                            {exportStatus && (
                              <Badge variant="secondary" className="text-xs text-[hsl(135,94%,60%)]">
                                <Check className="h-3 w-3 mr-1" /> {exportStatus}
                              </Badge>
                            )}
                            <Button onClick={handleExportReport} disabled={exportLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                              {exportLoading ? (
                                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Exporting...</>
                              ) : (
                                <><FileDown className="h-4 w-4 mr-2" /> Export Report</>
                              )}
                            </Button>
                          </div>
                        </div>

                        {Array.isArray(exportFiles) && exportFiles.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Download Files</h4>
                            <div className="flex flex-wrap gap-3">
                              {exportFiles.map((file, idx) => (
                                <a key={idx} href={file?.file_url ?? '#'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/50 rounded-[0.875rem] border border-border text-sm text-foreground hover:bg-secondary hover:border-primary/30 transition-colors">
                                  <Download className="h-4 w-4 text-primary" />
                                  {file?.name ?? file?.format_type ?? `File ${idx + 1}`}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            )}

            {/* ======== HISTORY ======== */}
            {activeTab === 'history' && (
              <div className="space-y-6">
                <Card className="bg-card border-border shadow-xl shadow-black/30">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" /> Discovery History
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">Browse and manage past discovery runs</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {discoveryHistory.length === 0 ? (
                      <div className="text-center py-12">
                        <Clock className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No History</h3>
                        <p className="text-sm text-muted-foreground mb-4">Your discovery runs will appear here once completed.</p>
                        <Button onClick={() => setActiveTab('discovery')} className="bg-primary text-primary-foreground hover:bg-primary/90">
                          <Search className="h-4 w-4 mr-2" /> Start Discovery
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {discoveryHistory.map((run) => (
                          <div key={run.id} className="p-4 rounded-[0.875rem] bg-secondary/20 border border-border/50 hover:border-border transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                                  <FileText className="h-5 w-5 text-primary" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-foreground">{run?.config?.disorderFocus ?? 'N/A'} Discovery</p>
                                  <p className="text-xs text-muted-foreground">{formatDate(run?.date ?? '')}</p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {Array.isArray(run?.config?.selectedPlatforms) && run.config.selectedPlatforms.slice(0, 4).map((p, i) => (
                                      <Badge key={i} variant="secondary" className="text-[10px]">{p}</Badge>
                                    ))}
                                    {(run?.config?.selectedPlatforms?.length ?? 0) > 4 && (
                                      <Badge variant="secondary" className="text-[10px]">+{(run.config.selectedPlatforms.length) - 4}</Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <div className="text-right">
                                  <p className="text-sm font-bold text-foreground">{run?.totalDatasets ?? 0} <span className="text-xs font-normal text-muted-foreground">datasets</span></p>
                                  <ScoreBadge score={run?.avgScore ?? 0} label="Avg" />
                                </div>
                                <div className="flex gap-1">
                                  <Button variant="ghost" size="sm" onClick={() => loadRun(run)} title="View Report" className="text-primary hover:bg-primary/10">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => rerunFromHistory(run)} title="Re-run with same config" className="text-[hsl(191,97%,70%)] hover:bg-[hsl(191,97%,70%)]/10">
                                    <RotateCcw className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => deleteRun(run.id)} title="Delete" className="text-destructive hover:bg-destructive/10">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* ======== SETTINGS ======== */}
            {activeTab === 'settings' && (
              <div className="space-y-6 max-w-2xl">
                <Card className="bg-card border-border shadow-xl shadow-black/30">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <Settings className="h-4 w-4 text-primary" /> Application Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">About</h4>
                      <p className="text-sm text-muted-foreground">NeuroDataset Intelligence is an AI-powered platform for discovering, analyzing, and scoring neuro-AI research datasets. It focuses on ASD and Schizophrenia datasets across multiple open-data platforms.</p>
                    </div>

                    <Separator className="bg-border" />

                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">Agent Architecture</h4>
                      <p className="text-sm text-muted-foreground mb-3">This platform uses a manager-subagent architecture with 5 specialized AI agents:</p>
                      <div className="space-y-2">
                        {[
                          { name: 'Dataset Discovery Coordinator (Manager)', desc: 'Orchestrates crawling, analysis, and synthesis. Routes requests to sub-agents.' },
                          { name: 'Platform Crawler Agent', desc: 'Searches across Kaggle, Zenodo, OpenNeuro, PhysioNet, and more.' },
                          { name: 'Relevance Analyzer Agent', desc: 'Scores datasets on clinical relevance, AI readiness, and other dimensions.' },
                          { name: 'Report Synthesizer Agent', desc: 'Generates strategic summaries, rankings, and recommendations.' },
                          { name: 'Report Export Agent', desc: 'Generates downloadable JSON and Markdown report files.' },
                        ].map((agent, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-secondary/30">
                            <p className="text-sm font-medium text-foreground">{agent.name}</p>
                            <p className="text-xs text-muted-foreground">{agent.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator className="bg-border" />

                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">Data Management</h4>
                      <p className="text-sm text-muted-foreground mb-3">Discovery history is stored locally in your browser.</p>
                      <Button variant="outline" size="sm" onClick={() => { localStorage.removeItem('discovery_history'); setDiscoveryHistory([]); setCurrentReport(null) }} className="border-destructive/50 text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4 mr-2" /> Clear All History
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}

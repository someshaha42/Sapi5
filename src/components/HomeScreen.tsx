import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Check,
  CheckSquare,
  Copy,
  Edit3,
  MoreVertical,
  Plus,
  Settings,
  Trash2,
  X
} from 'lucide-react';
import {
  ASPECT_RATIO_META,
  AppRoute,
  EditorProject,
  LayerType,
  ProjectPanelMode,
  formatFileDate,
  formatShortTimeUs,
  getProjectEndingPointUs
} from '../types/editor';
import { useEditor } from '../state/useEditorStore';
import { DEMO_IMAGE_URL } from '../services/projectRepository';

type SortOption = 'DATE' | 'NAME' | 'DURATION';

export const HomeScreen: React.FC = () => {
  const {
    projects,
    openProject,
    setRoute,
    setProjectPanelMode,
    renameProject,
    duplicateProject,
    deleteProjects,
    activeExport,
    clearExportBanner
  } = useEditor();

  const [sortBy, setSortBy] = useState<SortOption>('DATE');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [menuProjectId, setMenuProjectId] = useState<string | null>(null);
  const [renamingProject, setRenamingProject] = useState<EditorProject | null>(null);
  const [renameText, setRenameText] = useState('');

  const sortedProjects = useMemo(() => {
    const list = [...projects];
    switch (sortBy) {
      case 'NAME':
        return list.sort((a, b) => a.name.localeCompare(b.name));
      case 'DURATION':
        return list.sort((a, b) => getProjectEndingPointUs(b) - getProjectEndingPointUs(a));
      default:
        return list.sort((a, b) => b.modifiedAtMillis - a.modifiedAtMillis);
    }
  }, [projects, sortBy]);

  const sortLabel = sortBy === 'DATE' ? 'Date Modified' : sortBy === 'NAME' ? 'Name (A-Z)' : 'Duration';

  const getThumbnail = (project: EditorProject): string | null => {
    if (project.coverUri) return project.coverUri;
    const visual = project.layers.find(
      (l) => l.type === LayerType.PHOTO || l.type === LayerType.VIDEO || l.type === LayerType.PNG
    );
    if (visual?.mediaUri) return visual.mediaUri;
    if (visual?.useDemoArt) return DEMO_IMAGE_URL;
    return null;
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    deleteProjects(Array.from(selectedIds));
    setSelectedIds(new Set());
    setSelectMode(false);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[var(--s5-bg)] text-[var(--s5-text)] overflow-hidden">
      <div className="flex-1 w-full max-w-xl mx-auto flex flex-col px-4 pt-5 pb-6 overflow-y-auto no-scrollbar">
        {/* Header */}
        <header className="flex items-center justify-between mb-5">
          <h1 className="text-[24px] font-bold tracking-tight leading-tight">Video Editor</h1>
          <button
            type="button"
            onClick={() => setRoute(AppRoute.SETTINGS)}
            aria-label="Settings"
            className="w-10 h-10 rounded-[12px] bg-[var(--s5-surface)] hover:bg-[var(--s5-elevated)] active:bg-[var(--s5-pressed)] flex items-center justify-center transition-colors shadow-xs border border-[var(--s5-divider)] cursor-pointer"
          >
            <Settings size={19} className="text-[var(--s5-text-secondary)]" />
          </button>
        </header>

        {/* Export Banner */}
        {activeExport && (
          <div className="mb-4 px-3.5 py-2.5 rounded-[14px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold truncate">
                {activeExport.status === 'EXPORTING'
                  ? `Exporting ${activeExport.projectName} · ${activeExport.progress}%`
                  : activeExport.status === 'DONE'
                  ? `Export complete: ${activeExport.projectName}`
                  : `Export failed: ${activeExport.projectName}`}
              </div>
              {activeExport.status === 'EXPORTING' && (
                <div className="w-full h-1.5 rounded-full bg-[var(--s5-recessed)] mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-[var(--s5-accent)] transition-all duration-150"
                    style={{ width: `${activeExport.progress}%` }}
                  />
                </div>
              )}
            </div>
            {activeExport.status === 'DONE' && activeExport.result ? (
              <a
                href={activeExport.result.blobUrl}
                download={activeExport.result.fileName}
                className="px-3 py-1 rounded-[8px] bg-[var(--s5-accent)] text-white text-[12px] font-medium shrink-0"
              >
                Save
              </a>
            ) : null}
            <button
              type="button"
              onClick={clearExportBanner}
              aria-label="Dismiss"
              className="p-1 text-[var(--s5-text-muted)] hover:text-[var(--s5-text)] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Create New Hero CTA */}
        <button
          type="button"
          onClick={() => setProjectPanelMode(ProjectPanelMode.CREATE_PROJECT)}
          className="w-full rounded-[18px] bg-[var(--s5-accent)] hover:bg-[var(--s5-accent-deep)] text-white py-5 px-5 flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer mb-5"
        >
          <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
            <Plus size={18} strokeWidth={2.5} />
          </span>
          <span className="text-[16px] font-semibold tracking-tight">Create New</span>
        </button>

        {/* Sort & Select Controls */}
        <div className="flex items-center justify-between mb-3 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSortMenu((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[var(--s5-surface)] hover:bg-[var(--s5-elevated)] text-[13px] font-medium text-[var(--s5-text-secondary)] border border-[var(--s5-divider)] cursor-pointer"
            >
              <ArrowDownUp size={14} />
              <span>{sortLabel}</span>
            </button>
            {showSortMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowSortMenu(false)} />
                <div className="absolute left-0 top-10 z-20 w-44 rounded-[12px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] shadow-lg py-1 overflow-hidden">
                  {([
                    ['DATE', 'Date Modified'],
                    ['NAME', 'Name (A-Z)'],
                    ['DURATION', 'Duration']
                  ] as Array<[SortOption, string]>).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setSortBy(val);
                        setShowSortMenu(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-[13px] hover:bg-[var(--s5-elevated)] flex items-center justify-between cursor-pointer"
                    >
                      <span>{label}</span>
                      {sortBy === val && <Check size={14} className="text-[var(--s5-accent)]" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {selectMode && selectedIds.size > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                disabled={selectedIds.size >= projects.length}
                className="flex items-center gap-1 px-3 py-1.5 rounded-[10px] bg-[var(--s5-danger-surface)] text-[var(--s5-danger)] text-[13px] font-medium disabled:opacity-40 cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Delete ({selectedIds.size})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectMode((v) => !v);
                setSelectedIds(new Set());
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[var(--s5-surface)] hover:bg-[var(--s5-elevated)] text-[13px] font-medium text-[var(--s5-text-secondary)] border border-[var(--s5-divider)] cursor-pointer"
            >
              <CheckSquare size={14} />
              <span>{selectMode ? 'Done' : 'Select'}</span>
            </button>
          </div>
        </div>

        {/* Project Cards */}
        <div className="flex flex-col gap-2.5">
          {sortedProjects.map((project) => {
            const thumb = getThumbnail(project);
            const isSelected = selectedIds.has(project.id);
            const ratioLabel = ASPECT_RATIO_META[project.aspectRatio]?.label ?? '9:16';
            const durLabel = formatShortTimeUs(getProjectEndingPointUs(project));
            return (
              <div
                key={project.id}
                onClick={() => (selectMode ? toggleSelect(project.id) : openProject(project.id))}
                className={`relative flex items-center gap-3.5 p-2.5 rounded-[16px] bg-[var(--s5-surface)] border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--s5-accent)] bg-[var(--s5-accent-surface)]'
                    : 'border-[var(--s5-divider)] hover:bg-[var(--s5-elevated)]/60'
                }`}
              >
                {/* Thumbnail */}
                <div className="w-[72px] h-[72px] rounded-[12px] overflow-hidden bg-[var(--s5-recessed)] shrink-0 relative">
                  {thumb ? (
                    <img src={thumb} alt={project.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[11px] font-semibold text-[var(--s5-text-muted)]">
                      {ratioLabel}
                    </div>
                  )}
                  {selectMode && (
                    <div
                      className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center border ${
                        isSelected
                          ? 'bg-[var(--s5-accent)] border-[var(--s5-accent)] text-white'
                          : 'bg-black/40 border-white/80'
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                  )}
                </div>

                {/* Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--s5-text)] truncate">
                    {project.name}
                  </div>
                  <div className="text-[12px] text-[var(--s5-text-muted)] mt-0.5">
                    {formatFileDate(project.modifiedAtMillis)}
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[var(--s5-text-secondary)] mt-1">
                    {ratioLabel} | {durLabel} | {project.sizeKb.toFixed(1)} KB
                  </div>
                </div>

                {/* Overflow Menu */}
                {!selectMode && (
                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setMenuProjectId(menuProjectId === project.id ? null : project.id)}
                      aria-label="Project options"
                      className="w-8 h-8 rounded-[8px] hover:bg-[var(--s5-elevated)] flex items-center justify-center text-[var(--s5-text-muted)] cursor-pointer"
                    >
                      <MoreVertical size={17} />
                    </button>
                    {menuProjectId === project.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setMenuProjectId(null)} />
                        <div className="absolute right-0 top-9 z-20 w-36 rounded-[12px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] shadow-lg py-1 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingProject(project);
                              setRenameText(project.name);
                              setMenuProjectId(null);
                            }}
                            className="w-full px-3 py-2 text-left text-[13px] hover:bg-[var(--s5-elevated)] flex items-center gap-2 cursor-pointer"
                          >
                            <Edit3 size={14} /> Rename
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              duplicateProject(project.id);
                              setMenuProjectId(null);
                            }}
                            className="w-full px-3 py-2 text-left text-[13px] hover:bg-[var(--s5-elevated)] flex items-center gap-2 cursor-pointer"
                          >
                            <Copy size={14} /> Duplicate
                          </button>
                          <button
                            type="button"
                            disabled={projects.length <= 1}
                            onClick={() => {
                              deleteProjects([project.id]);
                              setMenuProjectId(null);
                            }}
                            className="w-full px-3 py-2 text-left text-[13px] text-[var(--s5-danger)] hover:bg-[var(--s5-danger-surface)] flex items-center gap-2 disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Rename Modal */}
      {renamingProject && (
        <div className="fixed inset-0 z-50 bg-[var(--s5-scrim)] flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[18px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] p-5 shadow-xl">
            <h2 className="text-[16px] font-semibold mb-3">Rename Project</h2>
            <input
              type="text"
              value={renameText}
              onChange={(e) => setRenameText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  renameProject(renamingProject.id, renameText);
                  setRenamingProject(null);
                }
              }}
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-[10px] bg-[var(--s5-recessed)] border border-[var(--s5-border)] text-[14px] text-[var(--s5-text)] focus:outline-none focus:border-[var(--s5-accent)]"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setRenamingProject(null)}
                className="px-4 py-2 rounded-[10px] bg-[var(--s5-elevated)] text-[13px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  renameProject(renamingProject.id, renameText);
                  setRenamingProject(null);
                }}
                className="px-4 py-2 rounded-[10px] bg-[var(--s5-accent)] text-white text-[13px] font-medium cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

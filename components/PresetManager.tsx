
import React, { useState, useRef } from 'react';
import { Save, FolderOpen, Upload, Download, Search, Trash2, Edit2, Check, X, Bookmark, ChevronDown, ChevronRight, Plus, Share } from 'lucide-react';
import { Preset } from '../types';

interface PresetManagerProps {
  presets: Preset[];
  onLoad: (preset: Preset) => void;
  onSave: (name: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onImport: (file: File) => void;
  onExport: () => void;
  onExportSingle: (id: string) => void;
}

const PresetManager: React.FC<PresetManagerProps> = ({
  presets,
  onLoad,
  onSave,
  onDelete,
  onRename,
  onImport,
  onExport,
  onExportSingle
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  
  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPresets = presets.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartSave = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isOpen) setIsOpen(true);
    setNewPresetName(`Preset ${presets.length + 1}`);
    setIsSaving(true);
  };

  const handleConfirmSave = () => {
    if (newPresetName.trim()) {
      onSave(newPresetName);
      setIsSaving(false);
      setNewPresetName('');
    }
  };

  const handleStartEdit = (preset: Preset, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(preset.id);
    setEditingName(preset.name);
  };

  const handleConfirmEdit = () => {
    if (editingId && editingName.trim()) {
      onRename(editingId, editingName);
      setEditingId(null);
    }
  };

  const btnIconClass = "p-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 rounded transition-colors border border-slate-200 dark:border-slate-600";

  return (
    <div className="mb-6 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm transition-colors duration-300">
      <div 
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 text-[#267365] dark:text-[#F2CB05]">
          <Bookmark size={14} />
          <h2 className="font-semibold uppercase text-xs tracking-wider">Presets</h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleStartSave}
            className="p-1 text-slate-400 hover:text-[#267365] dark:hover:text-[#F2CB05] hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
            title="Create New Preset"
          >
            <Plus size={14} />
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full border border-slate-200 dark:border-transparent">{presets.length}</span>
          {isOpen ? <ChevronDown size={14} className="text-slate-400 dark:text-slate-500" /> : <ChevronRight size={14} className="text-slate-400 dark:text-slate-500" />}
        </div>
      </div>

      {isOpen && (
        <div className="p-3 pt-0 border-t border-slate-200 dark:border-slate-800/50 animate-in slide-in-from-top-1 fade-in duration-200">
          {/* Actions Bar */}
          <div className="flex gap-2 my-3">
            <div className="relative flex-1">
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded pl-7 pr-2 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-[#267365] outline-none"
              />
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              title="Import JSON"
              className={btnIconClass}
            >
              <Upload size={14} />
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              accept=".json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) onImport(e.target.files[0]);
                e.target.value = '';
              }}
            />
            <button 
              onClick={onExport}
              title="Export All Presets (Backup)"
              className={btnIconClass}
            >
              <Download size={14} />
            </button>
          </div>

          {/* Preset List */}
          <div className="space-y-1 max-h-40 overflow-y-auto pr-1 mb-3 custom-scrollbar">
            {filteredPresets.map(preset => (
              <div 
                key={preset.id}
                onClick={() => editingId === null && onLoad(preset)}
                className="group flex items-center justify-between p-2 rounded bg-white dark:bg-slate-900 border border-transparent hover:border-[#267365]/30 dark:hover:border-[#F2CB05]/30 cursor-pointer transition-all shadow-sm dark:shadow-none"
              >
                {editingId === preset.id ? (
                  <div className="flex items-center gap-1 w-full">
                    <input 
                      type="text" 
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-white px-1 py-0.5 rounded outline-none border border-[#267365]"
                      autoFocus
                      onKeyDown={(e) => {
                        if(e.key === 'Enter') handleConfirmEdit();
                        if(e.key === 'Escape') setEditingId(null);
                      }}
                    />
                    <button onClick={(e) => { e.stopPropagation(); handleConfirmEdit(); }} className="text-[#267365] hover:text-teal-500"><Check size={12} /></button>
                    <button onClick={(e) => { e.stopPropagation(); setEditingId(null); }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"><X size={12} /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 truncate flex-1">
                      <FolderOpen size={12} className="text-slate-400 group-hover:text-[#267365] dark:group-hover:text-[#F2CB05]" />
                      <span className="text-xs text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white truncate">{preset.name}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                         onClick={(e) => { e.stopPropagation(); onExportSingle(preset.id); }}
                         className="p-1 text-slate-400 hover:text-[#267365]"
                         title="Export this preset"
                      >
                        <Share size={12} />
                      </button>
                      <button 
                        onClick={(e) => handleStartEdit(preset, e)}
                        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        title="Rename"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(preset.id); }}
                        className="p-1 text-slate-400 hover:text-[#F23030]"
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {filteredPresets.length === 0 && (
              <div className="text-center py-4 text-xs text-slate-500 italic border border-dashed border-slate-200 dark:border-slate-800 rounded">
                No presets saved
              </div>
            )}
          </div>

          {/* Save New */}
          {isSaving ? (
            <div className="flex gap-2 items-center animate-in fade-in slide-in-from-top-1 duration-200">
              <input 
                type="text" 
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="Preset Name"
                className="flex-1 bg-white dark:bg-slate-900 border border-[#267365] rounded px-2 py-1.5 text-xs text-slate-800 dark:text-white outline-none"
                autoFocus
                onKeyDown={(e) => {
                    if(e.key === 'Enter') handleConfirmSave();
                    if(e.key === 'Escape') setIsSaving(false);
                }}
              />
              <button 
                onClick={handleConfirmSave}
                className="p-1.5 bg-[#267365] hover:bg-[#2a8c7a] text-white rounded"
              >
                <Check size={14} />
              </button>
              <button 
                onClick={() => setIsSaving(false)}
                className="p-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 rounded"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleStartSave}
              className="w-full flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 py-2 rounded text-xs font-medium transition-colors border border-slate-200 dark:border-slate-600"
            >
              <Save size={12} /> Save Current Layout as Preset
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PresetManager;
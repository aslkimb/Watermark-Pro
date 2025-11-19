
import React, { useState, useEffect } from 'react';
import { Plus, Download, Trash2, Image as ImageIcon, Film, AlertCircle, Check, Loader2, PanelRightClose, PanelRightOpen, Archive, Sun, Moon } from 'lucide-react';
import JSZip from 'jszip';
import ControlPanel from './components/ControlPanel';
import MediaPreview from './components/MediaPreview';
import { WatermarkLayer, createLayer, ProcessedFile, WatermarkType, Preset } from './types';
import { exportImage, exportVideo } from './services/mediaProcessor';

function App() {
  // --- Theme State ---
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('wm_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('wm_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // --- App Logic ---
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isQueueOpen, setIsQueueOpen] = useState(true);
  
  // Layer State
  const [layers, setLayers] = useState<WatermarkLayer[]>([createLayer(WatermarkType.TEXT, 1)]);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(layers[0].id);
  const [layerImages, setLayerImages] = useState<Record<string, HTMLImageElement>>({});
  
  // Presets State
  const [presets, setPresets] = useState<Preset[]>(() => {
    try {
      const saved = localStorage.getItem('wm_presets');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load presets", e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('wm_presets', JSON.stringify(presets));
    } catch (e) {
      console.error("Failed to save presets", e);
    }
  }, [presets]);

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // ZIP State
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: ProcessedFile[] = (Array.from(e.target.files) as File[]).map(f => ({
        id: Math.random().toString(36).substr(2, 9),
        file: f,
        previewUrl: URL.createObjectURL(f),
        type: f.type.startsWith('video') ? 'video' : 'image',
        status: 'pending'
      }));
      
      setFiles(prev => [...prev, ...newFiles]);
      if (!selectedId && newFiles.length > 0) {
        setSelectedId(newFiles[0].id);
      }
      // Auto-open queue when files are added if it was closed
      if (!isQueueOpen) setIsQueueOpen(true);
    }
  };

  const handleLayerImageUpload = (layerId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      const img = new Image();
      img.src = url;
      img.onload = () => {
        setLayerImages(prev => ({ ...prev, [layerId]: img }));
        updateLayer(layerId, { imageUrl: url });
      };
    }
  };

  const addLayer = (type: WatermarkType) => {
    const newLayer = createLayer(type, layers.length + 1);
    setLayers(prev => [...prev, newLayer]);
    setActiveLayerId(newLayer.id);
  };

  const removeLayer = (id: string) => {
    if (layers.length <= 1) {
        // Optional: prevent deleting last layer or just reset it
    }
    setLayers(prev => prev.filter(l => l.id !== id));
    if (activeLayerId === id) {
        setActiveLayerId(null);
    }
    // Clean up images
    if (layerImages[id]) {
        const newImages = { ...layerImages };
        delete newImages[id];
        setLayerImages(newImages);
    }
  };

  const updateLayer = (id: string, partial: Partial<WatermarkLayer>) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, ...partial } : l));
  };

  const moveLayer = (id: string, direction: 'forward' | 'backward') => {
    setLayers(prev => {
      const index = prev.findIndex(l => l.id === id);
      if (index === -1) return prev;
      
      const newLayers = [...prev];
      if (direction === 'forward' && index < newLayers.length - 1) {
        // Swap with next (move up/to front)
        [newLayers[index], newLayers[index + 1]] = [newLayers[index + 1], newLayers[index]];
      } else if (direction === 'backward' && index > 0) {
        // Swap with prev (move down/to back)
        [newLayers[index], newLayers[index - 1]] = [newLayers[index - 1], newLayers[index]];
      }
      return newLayers;
    });
  };

  const removeFile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFiles(prev => prev.filter(f => f.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  // --- Preset Handlers ---
  
  const handleSavePreset = (name: string) => {
    const layerSnapshot = JSON.parse(JSON.stringify(layers));
    const newPreset: Preset = {
      id: crypto.randomUUID(),
      name,
      layers: layerSnapshot,
      createdAt: Date.now()
    };
    setPresets(prev => [...prev, newPreset]);
  };

  const handleLoadPreset = (preset: Preset) => {
    const loadedLayers = JSON.parse(JSON.stringify(preset.layers));
    setLayers(loadedLayers);
    if (loadedLayers.length > 0) {
      setActiveLayerId(loadedLayers[0].id);
    }
  };

  const handleDeletePreset = (id: string) => {
    setPresets(prev => prev.filter(p => p.id !== id));
  };

  const handleRenamePreset = (id: string, name: string) => {
    setPresets(prev => prev.map(p => p.id === id ? { ...p, name } : p));
  };

  const handleExportPresets = () => {
    const dataStr = JSON.stringify(presets, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `watermark_master_all_presets_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportSinglePreset = (id: string) => {
    const preset = presets.find(p => p.id === id);
    if (!preset) return;
    
    const dataStr = JSON.stringify(preset, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `preset_${preset.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportPresets = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        let presetsToAdd: any[] = [];

        if (Array.isArray(imported)) {
          presetsToAdd = imported;
        } else if (typeof imported === 'object' && imported !== null && imported.layers) {
          // Handle single preset import
          presetsToAdd = [imported];
        } else {
            alert("Invalid JSON format: Expected a preset object or an array of presets.");
            return;
        }

        // Validate and Sanitize
        const validPresets = presetsToAdd.filter(p => p && Array.isArray(p.layers)).map(p => ({
            ...p,
            id: crypto.randomUUID(), // Always generate new ID to avoid conflicts
            name: `${p.name} (Imported)`,
            createdAt: Date.now()
        }));

        if (validPresets.length > 0) {
          setPresets(prev => [...prev, ...validPresets]);
        } else {
          alert("No valid presets found in the file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  };


  const handleExport = async () => {
    if (!selectedId) return;
    const currentFile = files.find(f => f.id === selectedId);
    if (!currentFile) return;

    setProcessing(true);
    setProgress(0);

    try {
      let resultUrl = '';
      if (currentFile.type === 'image') {
        resultUrl = await exportImage(currentFile.previewUrl, layers, layerImages);
      } else {
        resultUrl = await exportVideo(currentFile.previewUrl, layers, layerImages, (p) => setProgress(p));
      }

      const a = document.createElement('a');
      a.href = resultUrl;
      a.download = `watermarked_${currentFile.file.name.replace(/\.[^/.]+$/, "")}${currentFile.type === 'video' ? '.webm' : '.jpg'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setFiles(prev => prev.map(f => f.id === selectedId ? { ...f, status: 'done', resultUrl } : f));
    } catch (error) {
      console.error(error);
      setFiles(prev => prev.map(f => f.id === selectedId ? { ...f, status: 'error' } : f));
      alert('Export failed. See console.');
    } finally {
      setProcessing(false);
      setProgress(0);
    }
  };

  const handleExportZip = async () => {
    if (files.length === 0) return;
    setIsZipping(true);
    setZipProgress(0);

    try {
      const zip = new JSZip();
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        // Visual progress estimate
        setZipProgress(Math.round((i / files.length) * 100));
        
        let resultUrl = file.resultUrl;
        
        // If not processed yet, process now
        if (!resultUrl || file.status !== 'done') {
           try {
             if (file.type === 'image') {
               resultUrl = await exportImage(file.previewUrl, layers, layerImages);
             } else {
               // For videos in zip, we don't show granular progress to avoid UI flashing, just log
               resultUrl = await exportVideo(file.previewUrl, layers, layerImages, () => {}); 
             }
             // Update state to cache result
             setFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'done', resultUrl } : f));
           } catch (e) {
             console.error(`Failed to process ${file.file.name}`, e);
             setFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'error' } : f));
             continue; // Skip failed
           }
        }

        if (resultUrl) {
            const blob = await (await fetch(resultUrl)).blob();
            const ext = file.type === 'video' ? 'webm' : 'jpg';
            const fileName = `watermarked_${file.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
            zip.file(fileName, blob);
        }
      }

      setZipProgress(100);
      const content = await zip.generateAsync({ type: "blob" });
      
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `watermark_master_batch_${new Date().toISOString().slice(0,10)}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Zip export failed", error);
      alert("Failed to generate ZIP export. Check console for details.");
    } finally {
      setIsZipping(false);
      setZipProgress(0);
    }
  };

  const selectedFile = files.find(f => f.id === selectedId) || null;

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 transition-colors duration-300">
      
      {/* Header */}
      <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center px-4 justify-between shrink-0 transition-colors duration-300">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#267365] rounded-lg flex items-center justify-center shadow-lg shadow-[#267365]/20">
            <ImageIcon className="text-white" size={20} />
          </div>
          <h1 className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">Watermark Master</h1>
        </div>
        <div className="flex gap-3 items-center">
           
           <button 
             onClick={toggleTheme}
             className="p-2 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mr-2"
             title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
           >
             {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
           </button>

           <label className="cursor-pointer flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-1.5 rounded-md transition-colors text-sm font-medium border border-slate-200 dark:border-slate-700">
            <Plus size={16} />
            Add Media
            <input type="file" multiple accept="image/*,video/*" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={handleExportZip}
            disabled={files.length === 0 || isZipping || processing}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md transition-colors text-sm font-medium border ${
               files.length === 0 || isZipping || processing
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed border-slate-200 dark:border-slate-700'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
             {isZipping ? (
                 <>
                    <Loader2 size={16} className="animate-spin" />
                    {`Zipping ${zipProgress}%`}
                 </>
             ) : (
                 <>
                    <Archive size={16} />
                    Export All (ZIP)
                 </>
             )}
          </button>

          <button
            onClick={handleExport}
            disabled={!selectedFile || processing || isZipping}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md transition-colors text-sm font-medium shadow-lg shadow-[#267365]/20 ${
              !selectedFile || processing || isZipping
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-[#267365] hover:bg-[#2a8c7a] text-white'
            }`}
          >
             {processing ? (
                 <>
                    <Loader2 size={16} className="animate-spin" />
                    {selectedFile?.type === 'video' ? `Rendering ${Math.round(progress)}%` : 'Processing...'}
                 </>
             ) : (
                 <>
                    <Download size={16} />
                    Export Current
                 </>
             )}
          </button>
          <button 
            onClick={() => setIsQueueOpen(!isQueueOpen)}
            className={`ml-2 p-1.5 rounded-md transition-colors ${isQueueOpen ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            title="Toggle Batch Queue"
          >
            {isQueueOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Sidebar Controls */}
        <div className="w-80 shrink-0 z-10 bg-white dark:bg-slate-900 transition-colors duration-300">
          <ControlPanel 
            layers={layers}
            selectedLayerId={activeLayerId}
            onUpdateLayer={updateLayer}
            onAddLayer={addLayer}
            onRemoveLayer={removeLayer}
            onSelectLayer={setActiveLayerId}
            onMoveLayer={moveLayer}
            onImageUpload={handleLayerImageUpload}
            
            // Presets
            presets={presets}
            onLoadPreset={handleLoadPreset}
            onSavePreset={handleSavePreset}
            onDeletePreset={handleDeletePreset}
            onRenamePreset={handleRenamePreset}
            onImportPreset={handleImportPresets}
            onExportPresets={handleExportPresets}
            onExportSinglePreset={handleExportSinglePreset}
          />
        </div>

        {/* Center Preview */}
        <div className="flex-1 relative bg-slate-100 dark:bg-slate-950 flex flex-col transition-colors duration-300">
           <MediaPreview 
             file={selectedFile} 
             layers={layers}
             imageMap={layerImages}
           />
           
           {/* Empty State */}
           {!selectedFile && (
             <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="bg-white dark:bg-slate-900/80 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center max-w-md shadow-xl dark:shadow-none">
                   <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 dark:text-slate-600">
                     <Plus size={32} />
                   </div>
                   <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">Start Watermarking</h3>
                   <p className="text-slate-500 dark:text-slate-400 mb-6">Drag and drop images or videos here, or click "Add Media" above.</p>
                </div>
             </div>
           )}
        </div>

        {/* Right File List */}
        <div 
          className={`bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 transition-all duration-300 ease-in-out ${isQueueOpen ? 'w-64' : 'w-0 opacity-0 border-l-0 pointer-events-none'}`}
        >
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
            <h3 className="text-xs font-semibold uppercase text-[#F29F05] tracking-wider">Batch Queue ({files.length})</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {files.map(file => (
              <div 
                key={file.id}
                onClick={() => setSelectedId(file.id)}
                className={`group relative flex items-center gap-3 p-2 rounded-lg cursor-pointer border transition-all ${
                  selectedId === file.id 
                    ? 'bg-slate-100 dark:bg-slate-800 border-[#267365] shadow-sm' 
                    : 'bg-white dark:bg-slate-800/50 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-950 rounded overflow-hidden shrink-0 relative">
                   {file.type === 'video' ? (
                     <video src={file.previewUrl} className="w-full h-full object-cover" muted />
                   ) : (
                     <img src={file.previewUrl} className="w-full h-full object-cover" alt="" />
                   )}
                   {file.type === 'video' && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                       <Film size={12} className="text-white/80" />
                     </div>
                   )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 dark:text-slate-200 font-medium truncate">{file.file.name}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    {(file.file.size / 1024 / 1024).toFixed(1)} MB
                    {file.status === 'done' && <Check size={12} className="text-[#267365] ml-1" />}
                    {file.status === 'error' && <AlertCircle size={12} className="text-[#F23030] ml-1" />}
                  </p>
                </div>

                <button 
                  onClick={(e) => removeFile(file.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 dark:text-slate-500 hover:text-[#F23030] hover:bg-[#F23030]/10 rounded transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            {files.length === 0 && (
              <div className="text-center py-8 text-slate-400 dark:text-slate-600 text-sm">
                No files in queue
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
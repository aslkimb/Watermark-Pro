
import React, { useState } from 'react';
import { Settings, Type, Image as ImageIcon, Move, LayoutGrid, Square, Layers, Eye, EyeOff, Trash2, Plus, ChevronDown, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';
import { WatermarkLayer, WatermarkType, PositionAnchor, Preset } from '../types';
import { FONTS, ANCHORS } from '../constants';
import PresetManager from './PresetManager';

interface ControlPanelProps {
  layers: WatermarkLayer[];
  selectedLayerId: string | null;
  onUpdateLayer: (id: string, partial: Partial<WatermarkLayer>) => void;
  onAddLayer: (type: WatermarkType) => void;
  onRemoveLayer: (id: string) => void;
  onSelectLayer: (id: string) => void;
  onMoveLayer: (id: string, direction: 'forward' | 'backward') => void;
  onImageUpload: (id: string, e: React.ChangeEvent<HTMLInputElement>) => void;
  
  // Preset Props
  presets: Preset[];
  onLoadPreset: (preset: Preset) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
  onRenamePreset: (id: string, name: string) => void;
  onImportPreset: (file: File) => void;
  onExportPresets: () => void;
  onExportSinglePreset: (id: string) => void;
}

interface CollapsibleSectionProps {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
  rightElement?: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ 
  title, 
  icon: Icon, 
  children, 
  defaultOpen = true,
  rightElement
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="mb-4 border-b border-slate-200 dark:border-slate-800/50 last:border-0 pb-4 transition-colors duration-300">
      <div 
        className="flex items-center justify-between cursor-pointer mb-3 select-none group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h2 className="text-slate-600 dark:text-[#F2CB05] font-semibold uppercase text-xs tracking-wider flex items-center gap-2 group-hover:text-[#F2CB05] dark:group-hover:text-[#ffe045] transition-colors">
          <Icon size={14} /> {title}
        </h2>
        <div className="flex items-center gap-2">
           {rightElement}
           {isOpen ? <ChevronDown size={14} className="text-slate-400 dark:text-slate-500" /> : <ChevronRight size={14} className="text-slate-400 dark:text-slate-500" />}
        </div>
      </div>
      {isOpen && <div className="animate-in slide-in-from-top-2 duration-200">{children}</div>}
    </div>
  );
};

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  layers, 
  selectedLayerId, 
  onUpdateLayer, 
  onAddLayer, 
  onRemoveLayer,
  onSelectLayer,
  onMoveLayer,
  onImageUpload,
  presets,
  onLoadPreset,
  onSavePreset,
  onDeletePreset,
  onRenamePreset,
  onImportPreset,
  onExportPresets,
  onExportSinglePreset
}) => {
  
  const activeLayer = layers.find(l => l.id === selectedLayerId);

  const handleChange = <K extends keyof WatermarkLayer>(key: K, value: WatermarkLayer[K]) => {
    if (selectedLayerId) {
      onUpdateLayer(selectedLayerId, { [key]: value });
    }
  };

  // Create reversed copy for UI so top layer is at top of list
  const displayLayers = [...layers].reverse();

  const btnClass = "flex items-center justify-center gap-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-1.5 rounded text-xs transition-colors";
  const inputClass = "w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-slate-800 dark:text-slate-200 text-xs focus:border-[#267365] outline-none transition-colors";
  const selectClass = "w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2 py-2 text-slate-800 dark:text-slate-200 text-xs outline-none transition-colors";
  const colorWrapperClass = "flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded border border-slate-300 dark:border-slate-700 transition-colors";

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 text-sm select-none flex flex-col custom-scrollbar transition-colors duration-300">
      
      {/* --- Preset Manager --- */}
      <PresetManager 
        presets={presets}
        onLoad={onLoadPreset}
        onSave={onSavePreset}
        onDelete={onDeletePreset}
        onRename={onRenamePreset}
        onImport={onImportPreset}
        onExport={onExportPresets}
        onExportSingle={onExportSinglePreset}
      />

      {/* --- Layer Management --- */}
      <CollapsibleSection title="Layers" icon={Layers}>
        {/* Add Buttons */}
        <div className="grid grid-cols-3 gap-1 mb-3">
          <button onClick={() => onAddLayer(WatermarkType.TEXT)} className={btnClass}>
            <Plus size={12} /> Text
          </button>
           <button onClick={() => onAddLayer(WatermarkType.IMAGE)} className={btnClass}>
            <Plus size={12} /> Image
          </button>
           <button onClick={() => onAddLayer(WatermarkType.FRAME)} className={btnClass}>
            <Plus size={12} /> Frame
          </button>
        </div>

        {/* Layer List */}
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
          {displayLayers.map(layer => {
             // Determine position in original array
             const isTop = layer.id === layers[layers.length - 1].id;
             const isBottom = layer.id === layers[0].id;

             return (
              <div 
                key={layer.id}
                onClick={() => onSelectLayer(layer.id)}
                className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-all ${
                  selectedLayerId === layer.id 
                    ? 'bg-slate-100 dark:bg-slate-800 border-[#267365] shadow-sm' 
                    : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden flex-1 min-w-0">
                  {layer.type === WatermarkType.TEXT && <Type size={12} className="text-[#267365] shrink-0" />}
                  {layer.type === WatermarkType.IMAGE && <ImageIcon size={12} className="text-[#267365] shrink-0" />}
                  {layer.type === WatermarkType.FRAME && <Square size={12} className="text-[#267365] shrink-0" />}
                  <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">{layer.name}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onMoveLayer(layer.id, 'forward'); }}
                    disabled={isTop}
                    className={`p-1 ${isTop ? 'text-slate-300 dark:text-slate-700' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
                    title="Move Up"
                  >
                    <ArrowUp size={10} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onMoveLayer(layer.id, 'backward'); }}
                    disabled={isBottom}
                    className={`p-1 ${isBottom ? 'text-slate-300 dark:text-slate-700' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
                    title="Move Down"
                  >
                    <ArrowDown size={10} />
                  </button>
                  <div className="w-px h-3 bg-slate-300 dark:bg-slate-700 mx-1"></div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onUpdateLayer(layer.id, { isVisible: !layer.isVisible }); }}
                    className="p-1 text-slate-400 dark:text-slate-500 hover:text-[#F2CB05]"
                    title={layer.isVisible ? "Hide" : "Show"}
                  >
                    {layer.isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onRemoveLayer(layer.id); }}
                    className="p-1 text-slate-400 dark:text-slate-500 hover:text-[#F23030]"
                    title="Remove Layer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
             );
          })}
        </div>
      </CollapsibleSection>

      {/* --- Properties --- */}
      {activeLayer ? (
        <>
          <div className="mb-4 px-1">
             <label className="text-slate-500 text-xs mb-1 block">Layer Name</label>
             <input 
               type="text" 
               value={activeLayer.name} 
               onChange={(e) => handleChange('name', e.target.value)}
               className={inputClass}
             />
          </div>

          {activeLayer.type === WatermarkType.TEXT && (
            <CollapsibleSection title="Text Properties" icon={Settings}>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs">Content</label>
                  <textarea
                    rows={2}
                    value={activeLayer.text}
                    onChange={(e) => handleChange('text', e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-3 py-2 text-slate-800 dark:text-slate-200 focus:border-[#267365] outline-none resize-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                      <label className="text-slate-500 text-xs">Font</label>
                      <select
                        value={activeLayer.fontFamily}
                        onChange={(e) => handleChange('fontFamily', e.target.value)}
                        className={selectClass}
                      >
                        {FONTS.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
                      </select>
                  </div>
                  <div className="space-y-1">
                      <label className="text-slate-500 text-xs">Base Size (px)</label>
                      <input
                        type="number"
                        min="8"
                        max="200"
                        value={activeLayer.fontSize}
                        onChange={(e) => handleChange('fontSize', Number(e.target.value))}
                        className={selectClass}
                      />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500">
                    <label>Scale</label>
                    <span>{Math.round(activeLayer.textScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="5"
                    step="0.1"
                    value={activeLayer.textScale}
                    onChange={(e) => handleChange('textScale', parseFloat(e.target.value))}
                    className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-slate-500 text-xs">Color</label>
                    <div className={colorWrapperClass}>
                      <input
                        type="color"
                        value={activeLayer.textColor}
                        onChange={(e) => handleChange('textColor', e.target.value)}
                        className="w-6 h-6 rounded bg-transparent border-none cursor-pointer"
                      />
                      <span className="text-xs text-slate-500 dark:text-slate-400">{activeLayer.textColor}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-500 text-xs">Outline</label>
                    <div className={colorWrapperClass}>
                      <input
                        type="color"
                        value={activeLayer.textOutlineColor}
                        onChange={(e) => handleChange('textOutlineColor', e.target.value)}
                        className="w-6 h-6 rounded bg-transparent border-none cursor-pointer"
                      />
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={activeLayer.textOutlineWidth}
                        onChange={(e) => handleChange('textOutlineWidth', Number(e.target.value))}
                        className="w-8 bg-transparent text-xs text-right outline-none text-slate-600 dark:text-slate-300"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CollapsibleSection>
          )}

          {activeLayer.type === WatermarkType.IMAGE && (
            <CollapsibleSection title="Image Properties" icon={ImageIcon}>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-slate-500 text-xs">Upload Source</label>
                  <label className="flex items-center justify-center w-full px-4 py-3 border border-dashed border-slate-300 dark:border-slate-600 rounded cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-[#267365] transition-colors group">
                    <div className="text-center">
                        <span className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-[#F2CB05]">
                          {activeLayer.imageUrl ? 'Change Image' : 'Select Image File...'}
                        </span>
                    </div>
                    <input type="file" accept="image/*" onChange={(e) => onImageUpload(activeLayer.id, e)} className="hidden" />
                  </label>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500">
                    <label>Scale</label>
                    <span>{Math.round(activeLayer.imageScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={activeLayer.imageScale}
                    onChange={(e) => handleChange('imageScale', parseFloat(e.target.value))}
                    className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </CollapsibleSection>
          )}

          {activeLayer.type === WatermarkType.FRAME && (
            <CollapsibleSection title="Frame Properties" icon={Square}>
              <div className="space-y-4">
                {/* Outer Frame */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400">Outer Border</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-500 text-xs">Color</label>
                      <div className={colorWrapperClass}>
                        <input
                          type="color"
                          value={activeLayer.frameColor}
                          onChange={(e) => handleChange('frameColor', e.target.value)}
                          className="w-6 h-6 rounded bg-transparent border-none cursor-pointer"
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">{activeLayer.frameColor}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-slate-500 text-xs">Style</label>
                        <select
                          value={activeLayer.frameStyle}
                          onChange={(e) => handleChange('frameStyle', e.target.value as any)}
                          className={selectClass}
                        >
                          <option value="solid">Solid</option>
                          <option value="dashed">Dashed</option>
                          <option value="dotted">Dotted</option>
                        </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <label>Thickness</label>
                      <span>{activeLayer.frameThickness}px</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={activeLayer.frameThickness}
                      onChange={(e) => handleChange('frameThickness', Number(e.target.value))}
                      className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <label>Padding (Inset)</label>
                      <span>{activeLayer.framePadding}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="500"
                      value={activeLayer.framePadding}
                      onChange={(e) => handleChange('framePadding', Number(e.target.value))}
                      className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <label>Corner Radius</label>
                      <span>{activeLayer.frameCornerRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={activeLayer.frameCornerRadius}
                      onChange={(e) => handleChange('frameCornerRadius', Number(e.target.value))}
                      className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>

                   {(activeLayer.frameStyle === 'dashed' || activeLayer.frameStyle === 'dotted') && (
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/50">
                        {activeLayer.frameStyle === 'dashed' && (
                            <div className="space-y-1">
                                <label className="text-slate-500 text-xs">Dash</label>
                                <input type="number" value={activeLayer.frameDashWidth} onChange={e => handleChange('frameDashWidth', Number(e.target.value))} className={inputClass} />
                            </div>
                        )}
                        <div className="space-y-1">
                            <label className="text-slate-500 text-xs">Gap</label>
                            <input type="number" value={activeLayer.frameDashGap} onChange={e => handleChange('frameDashGap', Number(e.target.value))} className={inputClass} />
                        </div>
                    </div>
                  )}
                </div>

                {/* Inner Frame (Double) */}
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                   <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400">Inner Border</h3>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={activeLayer.frameInnerStroke} 
                          onChange={(e) => handleChange('frameInnerStroke', e.target.checked)} 
                          className="sr-only peer" 
                        />
                        <div className="w-9 h-5 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#267365] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#267365]"></div>
                      </label>
                   </div>

                   {activeLayer.frameInnerStroke && (
                     <>
                        <div className="grid grid-cols-2 gap-2">
                           <div className="space-y-1">
                            <label className="text-slate-500 text-xs">Color</label>
                            <div className={colorWrapperClass}>
                              <input
                                type="color"
                                value={activeLayer.frameInnerStrokeColor}
                                onChange={(e) => handleChange('frameInnerStrokeColor', e.target.value)}
                                className="w-6 h-6 rounded bg-transparent border-none cursor-pointer"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                             <label className="text-slate-500 text-xs">Width</label>
                             <input type="number" value={activeLayer.frameInnerStrokeWidth} onChange={e => handleChange('frameInnerStrokeWidth', Number(e.target.value))} className={inputClass} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-slate-500">
                            <label>Gap from Outer</label>
                            <span>{activeLayer.frameInnerStrokeGap}px</span>
                          </div>
                           <input
                            type="range"
                            min="0"
                            max="100"
                            value={activeLayer.frameInnerStrokeGap}
                            onChange={(e) => handleChange('frameInnerStrokeGap', Number(e.target.value))}
                            className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
                          />
                        </div>
                     </>
                   )}
                </div>
              </div>
            </CollapsibleSection>
          )}

          <CollapsibleSection title="Appearance" icon={LayoutGrid}>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-500">
                  <label>Opacity</label>
                  <span>{Math.round(activeLayer.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={activeLayer.opacity}
                  onChange={(e) => handleChange('opacity', parseFloat(e.target.value))}
                  className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {activeLayer.type !== WatermarkType.FRAME && (
                  <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500">
                      <label>Rotation</label>
                      <span>{activeLayer.rotate}°</span>
                  </div>
                  <input
                      type="range"
                      min="0"
                      max="360"
                      step="1"
                      value={activeLayer.rotate}
                      onChange={(e) => handleChange('rotate', parseInt(e.target.value))}
                      className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  </div>
              )}
            </div>
          </CollapsibleSection>

          {activeLayer.type !== WatermarkType.FRAME && (
            <CollapsibleSection title="Position" icon={Move}>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 p-2 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-transparent">
                {ANCHORS.filter(a => a.id !== PositionAnchor.TILED).map(anchor => (
                    <button
                    key={anchor.id}
                    onClick={() => handleChange('anchor', anchor.id)}
                    className={`h-8 rounded transition-colors ${
                        activeLayer.anchor === anchor.id 
                        ? 'bg-[#267365]' 
                        : 'bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600'
                    }`}
                    title={anchor.label}
                    />
                ))}
                </div>
                
                <button
                    onClick={() => handleChange('anchor', PositionAnchor.TILED)}
                    className={`w-full py-2 px-3 rounded-md text-center text-xs transition-colors ${
                    activeLayer.anchor === PositionAnchor.TILED 
                      ? 'bg-[#267365] text-white' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700'
                    }`}
                >
                    Tiled Pattern
                </button>

                {activeLayer.anchor === PositionAnchor.TILED ? (
                    <div className="space-y-3 mt-2">
                        <div className="space-y-1">
                            <label className="text-slate-500 text-xs">Gap X</label>
                            <input type="range" min="50" max="500" value={activeLayer.tileGapX} onChange={e => handleChange('tileGapX', Number(e.target.value))} className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-slate-500 text-xs">Gap Y</label>
                            <input type="range" min="50" max="500" value={activeLayer.tileGapY} onChange={e => handleChange('tileGapY', Number(e.target.value))} className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none" />
                        </div>
                    </div>
                ) : (
                    <>
                    <div className="grid grid-cols-2 gap-2 mt-4">
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-500">
                                <label>Margin X</label>
                                <span>{activeLayer.marginX}px</span>
                            </div>
                            <input type="range" min="0" max="500" value={activeLayer.marginX} onChange={e => handleChange('marginX', Number(e.target.value))} className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none" />
                        </div>
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-500">
                                <label>Margin Y</label>
                                <span>{activeLayer.marginY}px</span>
                            </div>
                            <input type="range" min="0" max="500" value={activeLayer.marginY} onChange={e => handleChange('marginY', Number(e.target.value))} className="w-full accent-[#F2CB05] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2 border-t border-slate-200 dark:border-slate-800 pt-2">
                        <div className="space-y-1">
                        <label className="text-slate-500 text-xs">Offset X</label>
                        <input type="number" value={activeLayer.offsetX} onChange={e => handleChange('offsetX', Number(e.target.value))} className={inputClass} />
                        </div>
                        <div className="space-y-1">
                        <label className="text-slate-500 text-xs">Offset Y</label>
                        <input type="number" value={activeLayer.offsetY} onChange={e => handleChange('offsetY', Number(e.target.value))} className={inputClass} />
                        </div>
                    </div>
                    </>
                )}
              </div>
            </CollapsibleSection>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
           <p>Select or add a layer to edit</p>
        </div>
      )}
    </div>
  );
};

export default ControlPanel;
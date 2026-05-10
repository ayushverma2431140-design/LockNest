import React, { useState, useRef } from 'react';
import { useVaultStore, FileItem } from '../../store';
import { Plus, Image as ImageIcon, Video, FileText, Upload, MoreVertical, Search, Lock, X, Tag, Trash2, AlertTriangle, History, Share2, Users, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

const FOLDER_COLORS = ['#ff2a85', '#8a2be2', '#00f0ff', '#39ff14', '#ffd700', '#ff8c00'];
const FOLDER_EMOJIS = ['📁', '🤫', '📓', '🔥', '✨', '💔', '🎮', '💸'];

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  else return (bytes / 1048576).toFixed(1) + ' MB';
};

export default function VaultTab() {
  const folders = useVaultStore((state) => state.folders);
  const files = useVaultStore((state) => state.files);
  const addFile = useVaultStore((state) => state.addFile);
  const addFolder = useVaultStore((state) => state.addFolder);
  const updateFile = useVaultStore((state) => state.updateFile);
  const deleteFile = useVaultStore((state) => state.deleteFile);
  const deleteFolder = useVaultStore((state) => state.deleteFolder);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [isEditingFolders, setIsEditingFolders] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderEmoji, setNewFolderEmoji] = useState('📁');
  const [newFolderColor, setNewFolderColor] = useState(FOLDER_COLORS[0]);

  const [isEditingNote, setIsEditingNote] = useState(false);
  const [editNoteContent, setEditNoteContent] = useState('');
  const [editNoteName, setEditNoteName] = useState('');
  const [showVersions, setShowVersions] = useState(false);

  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [showShareModal, setShowShareModal] = useState<string | null>(null);
  const [shareEmail, setShareEmail] = useState('');

  const [confirmDeleteFolder, setConfirmDeleteFolder] = useState<{ id: string, name: string } | null>(null);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<{ id: string, name: string } | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      
      const type = file.type.startsWith('image/') 
        ? 'image' 
        : file.type.startsWith('video/') ? 'video' : 'pdf';
      
      addFile({
        name: file.name,
        type,
        url: result,
        folderId: activeFolderId || undefined,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    addFolder({
      name: newFolderName.trim(),
      emoji: newFolderEmoji,
      color: newFolderColor
    });
    setIsCreatingFolder(false);
    setNewFolderName('');
    setNewFolderEmoji('📁');
    setNewFolderColor(FOLDER_COLORS[0]);
  };

  let displayedFiles = activeFolderId 
    ? files.filter(f => f.folderId === activeFolderId)
    : files;

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    displayedFiles = files.filter(f => 
      f.name.toLowerCase().includes(q) || 
      (f.tags && f.tags.some(tag => tag.toLowerCase().includes(q)))
    );
  }

  return (
    <div className="h-full w-full flex flex-col pt-8 pb-32 px-6">
      <div className="flex items-center justify-between mb-8">
        {isSelectMode ? (
          <div className="flex-1 flex justify-between items-center bg-white/10 rounded-2xl px-4 py-3 border border-white/20 backdrop-blur-md">
            <button 
              onClick={() => { setIsSelectMode(false); setSelectedFiles([]); setSelectedFolders([]); }} 
              className="text-white/70 font-medium"
            >
              Cancel
            </button>
            <span className="font-semibold text-white">{selectedFiles.length + selectedFolders.length} Selected</span>
            <div className="flex gap-4">
              <button 
                disabled={selectedFiles.length === 0}
                className={cn("font-semibold transition-colors", selectedFiles.length > 0 ? "text-neon-blue drop-shadow-md" : "text-white/20")} 
                onClick={() => setShowMoveMenu(true)}
              >
                Move
              </button>
              <button 
                disabled={selectedFiles.length === 0 && selectedFolders.length === 0}
                className={cn("font-semibold transition-colors", selectedFiles.length > 0 || selectedFolders.length > 0 ? "text-red-400 drop-shadow-md" : "text-white/20")}
                onClick={() => setConfirmBulkDelete(true)}
              >
                Delete
              </button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-pink to-neon-purple">
                My Vault
              </h1>
              <p className="text-white/40 text-sm mt-1">{files.length} Secure Items</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setIsSelectMode(true)}
                className="px-4 py-2 bg-white/5 rounded-xl flex items-center justify-center font-medium text-sm text-white hover:bg-white/10 transition-colors"
              >
                Select
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20 active:scale-95 transition-transform shrink-0"
              >
                <Upload size={20} className="text-neon-blue drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
              </button>
            </div>
          </>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileUpload} 
          accept="image/*,video/*,.pdf"
        />
      </div>

      {/* Folders Row */}
      {!activeFolderId && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold tracking-wider text-white/60 uppercase">Folders</h2>
            <button 
              onClick={() => setIsEditingFolders(!isEditingFolders)}
              className="text-neon-pink text-sm font-medium"
            >
              {isEditingFolders ? 'Done' : 'Edit'}
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 snap-x">
            {folders.map((folder) => (
              <motion.div
                whileTap={{ scale: 0.95 }}
                key={folder.id}
                onClick={() => {
                  if (isSelectMode) {
                    if (selectedFolders.includes(folder.id)) {
                      setSelectedFolders(prev => prev.filter(id => id !== folder.id));
                    } else {
                      setSelectedFolders(prev => [...prev, folder.id]);
                    }
                  } else {
                    !isEditingFolders && setActiveFolderId(folder.id);
                  }
                }}
                className={cn(
                  "min-w-[120px] h-[120px] rounded-3xl p-4 flex flex-col justify-between text-left snap-start relative overflow-hidden cursor-pointer transition-transform",
                  isSelectMode && selectedFolders.includes(folder.id) && "ring-2 ring-neon-blue scale-[0.98]"
                )}
                style={{ backgroundColor: `${folder.color}20`, border: `1px solid ${folder.color}40` }}
              >
                <div className="flex w-full justify-between items-start">
                  <div className="text-3xl drop-shadow-md">{folder.emoji}</div>
                  {isSelectMode ? (
                    <div className={cn("w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors", 
                      selectedFolders.includes(folder.id) ? "bg-neon-blue border-neon-blue" : "border-white/40 bg-black/20"
                    )}>
                      {selectedFolders.includes(folder.id) && <div className="w-2.5 h-2.5 rounded-full bg-black" />}
                    </div>
                  ) : isEditingFolders ? (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteFolder({ id: folder.id, name: folder.name });
                      }}
                      className="w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center backdrop-blur-md shrink-0 border border-red-500/50 hover:bg-red-500 hover:text-white transition-colors"
                    >
                      <X size={14} />
                    </button>
                  ) : null}
                </div>
                <div className="w-full">
                  <h3 className="font-semibold text-white/90 truncate">{folder.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <p className="text-xs text-white/50 bg-black/20 w-max px-2 py-0.5 rounded-full">
                      {files.filter(f => f.folderId === folder.id).length} items
                    </p>
                    {folder.sharedWith && folder.sharedWith.length > 0 && (
                      <div className="bg-black/20 text-neon-blue px-1.5 py-0.5 rounded-full flex items-center justify-center">
                        <Users size={12} />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            
            {/* Add Folder Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsCreatingFolder(true)}
              className="min-w-[120px] h-[120px] rounded-3xl p-4 flex flex-col items-center justify-center text-left snap-start border border-dashed border-white/20 bg-white/5"
            >
              <Plus size={24} className="text-white/40 mb-2" />
              <span className="text-sm text-white/50 font-medium">New</span>
            </motion.button>
          </div>
        </div>
      )}

      {/* Files Grid */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-4">
          {isSearching ? (
            <div className="flex-1 flex items-center gap-2 bg-white/5 rounded-full px-4 py-2 border border-white/10">
              <Search size={16} className="text-neon-blue" />
              <input 
                autoFocus
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files..."
                className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder:text-white/40"
              />
              <button onClick={() => {
                setIsSearching(false);
                setSearchQuery('');
              }} className="text-white/40 text-xs">Cancel</button>
            </div>
          ) : (
            <>
              <h2 className="text-sm font-semibold tracking-wider text-white/60 uppercase flex items-center gap-2">
                {activeFolderId && (
                  <button 
                    onClick={() => setActiveFolderId(null)}
                    className="text-neon-blue mr-2 hover:underline"
                  >
                    &larr; Back
                  </button>
                )}
                <span className="truncate max-w-[150px] sm:max-w-[200px]">
                  {activeFolderId ? folders.find(f => f.id === activeFolderId)?.name : 'Recent Files'}
                </span>
              </h2>
              <div className="flex items-center gap-4">
                {activeFolderId && (
                  <button onClick={() => setShowShareModal(activeFolderId)}>
                    <Share2 size={16} className="text-neon-blue hover:text-white transition-colors drop-shadow-md" />
                  </button>
                )}
                <button onClick={() => setIsSearching(true)}>
                  <Search size={16} className="text-white/40 hover:text-white transition-colors" />
                </button>
              </div>
            </>
          )}
        </div>

        {displayedFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 opacity-50">
            <Lock size={48} className="mb-4 text-white/20" />
            <p>Nothing here yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {displayedFiles.sort((a, b) => b.date - a.date).map((file) => (
              <motion.div
                layoutId={`file-${file.id}`}
                key={file.id}
                onClick={() => {
                  if (isSelectMode) {
                    if (selectedFiles.includes(file.id)) {
                      setSelectedFiles(prev => prev.filter(id => id !== file.id));
                    } else {
                      setSelectedFiles(prev => [...prev, file.id]);
                    }
                  } else {
                    setPreviewFile(file);
                  }
                }}
                className={cn("relative aspect-square rounded-2xl overflow-hidden glass-panel group cursor-pointer transition-transform",
                  isSelectMode && selectedFiles.includes(file.id) && "ring-2 ring-neon-blue scale-[0.98]"
                )}
              >
                {file.type === 'image' && file.url ? (
                  <img src={file.url} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-white/5">
                    {file.type === 'video' ? <Video size={32} className="text-neon-pink" /> 
                    : file.type === 'note' ? <FileText size={32} className="text-neon-blue" />
                    : file.type === 'pdf' ? <FileText size={32} className="text-red-500" />
                    : <ImageIcon size={32} className="text-neon-green" />}
                    <p className="mt-2 text-xs truncate max-w-full px-2">{file.name}</p>
                  </div>
                )}
                
                {/* Overlay details */}
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex justify-between items-end pointer-events-none">
                  <p className="text-xs text-white/70 truncate">{format(file.date, 'MMM d, yyyy')}</p>
                  {file.size && <p className="text-[10px] text-white/50 bg-black/40 px-1.5 py-0.5 rounded-md whitespace-nowrap ml-1">{formatFileSize(file.size)}</p>}
                </div>

                {!isSelectMode && file.tags && file.tags.length > 0 && (
                  <div className="absolute top-2 left-2 flex gap-1 flex-wrap w-[70%] z-10 pointer-events-none text-[10px]">
                    {file.tags.slice(0, 2).map((tag, i) => (
                      <span key={i} className="px-1.5 py-0.5 bg-black/60 backdrop-blur-md rounded-md text-white/90 border border-white/10 truncate max-w-[60px]">
                        #{tag}
                      </span>
                    ))}
                    {file.tags.length > 2 && (
                      <span className="px-1.5 py-0.5 bg-black/60 backdrop-blur-md rounded-md text-white/90 border border-white/10">
                        +{file.tags.length - 2}
                      </span>
                    )}
                  </div>
                )}

                {isSelectMode ? (
                  <div className={cn("absolute top-2 right-2 w-6 h-6 rounded-full border flex items-center justify-center transition-colors shadow-md z-10", 
                    selectedFiles.includes(file.id) ? "bg-neon-blue border-neon-blue" : "border-white/60 bg-black/40"
                  )}>
                    {selectedFiles.includes(file.id) && <div className="w-2.5 h-2.5 rounded-full bg-black" />}
                  </div>
                ) : (
                  <div 
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center opacity-0 md:group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical size={16} className="text-white" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isCreatingFolder && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm glass-panel rounded-3xl p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-display font-bold">New Folder</h2>
                <button onClick={() => setIsCreatingFolder(false)} className="text-white/50 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-xs text-white/50 uppercase tracking-wider font-semibold mb-2 block">Folder Name</label>
                  <input 
                    type="text" 
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="e.g. Secret Memes"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-neon-pink transition-colors text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/50 uppercase tracking-wider font-semibold mb-2 block">Emoji</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {FOLDER_EMOJIS.map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => setNewFolderEmoji(emoji)}
                        className={`min-w-[40px] h-[40px] rounded-full text-xl flex items-center justify-center transition-all ${
                          newFolderEmoji === emoji ? 'bg-white/20 border border-white/40' : 'bg-transparent border border-white/10'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-white/50 uppercase tracking-wider font-semibold mb-2 block">Color</label>
                  <div className="flex gap-3">
                    {FOLDER_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setNewFolderColor(color)}
                        className={`w-8 h-8 rounded-full transition-all ${
                          newFolderColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#050510] scale-110' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handleCreateFolder}
                    disabled={!newFolderName.trim()}
                    className="w-full py-3 rounded-xl bg-neon-pink text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                  >
                    Create Folder
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {previewFile && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setPreviewFile(null);
              setIsEditingNote(false);
            }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="absolute top-6 right-6 flex items-center gap-3 z-[101]">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDeleteFile({ id: previewFile.id, name: previewFile.name });
                }}
                className="w-10 h-10 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-colors"
              >
                <Trash2 size={18} />
              </button>
              <button 
                onClick={() => {
                  setPreviewFile(null);
                  setIsEditingNote(false);
                  setShowVersions(false);
                }}
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <motion.div 
              layoutId={`file-${previewFile.id}`}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full max-h-[80vh] flex flex-col items-center justify-center bg-black rounded-3xl overflow-hidden glass-panel"
            >
              {previewFile.type === 'image' && previewFile.url ? (
                <img src={previewFile.url} className="w-full h-auto max-h-[80vh] object-contain" />
              ) : previewFile.type === 'pdf' && previewFile.url ? (
                <iframe src={previewFile.url} className="w-full h-[70vh] bg-white" title={previewFile.name} />
              ) : previewFile.type === 'note' ? (
                <div className="p-8 w-full">
                  {!isEditingNote ? (
                    <>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1 mr-4">
                          <h2 className="text-2xl font-display font-bold break-words">{previewFile.name}</h2>
                          {previewFile.versions && previewFile.versions.length > 0 && (
                            <div className="text-xs text-white/40 mt-1 flex items-center gap-1">
                              <History size={12} />
                              {previewFile.versions.length} earlier version{previewFile.versions.length !== 1 ? 's' : ''}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {previewFile.versions && previewFile.versions.length > 0 && (
                            <button
                              onClick={() => setShowVersions(!showVersions)}
                              className={cn(
                                "p-2 hover:bg-white/20 transition-colors rounded-xl flex items-center justify-center",
                                showVersions ? "bg-white/20 text-neon-blue" : "bg-white/10 text-white"
                              )}
                            >
                              <History size={20} />
                            </button>
                          )}
                          <button 
                            onClick={() => {
                              setEditNoteName(previewFile.name);
                              setEditNoteContent(previewFile.content || '');
                              setIsEditingNote(true);
                              setShowVersions(false);
                            }}
                            className="px-4 py-2 bg-white/10 hover:bg-white/20 transition-colors rounded-xl text-sm font-semibold shrink-0"
                          >
                            Edit Note
                          </button>
                        </div>
                      </div>
                      
                      {showVersions ? (
                        <div className="max-h-[60vh] overflow-y-auto pr-2">
                          <h3 className="text-sm font-semibold text-white/50 mb-4 uppercase tracking-wider">Version History</h3>
                          <div className="space-y-4">
                            {[...(previewFile.versions || [])].reverse().map((v) => (
                              <div key={v.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <h4 className="font-medium text-white break-words">{v.name}</h4>
                                    <p className="text-xs text-white/40">{format(v.date, 'MMM d, yyyy h:mm a')}</p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      const newVersions = [...(previewFile.versions || []), { 
                                        id: `v-${Date.now()}`,
                                        date: Date.now(),
                                        content: previewFile.content,
                                        name: previewFile.name 
                                      }];
                                      updateFile(previewFile.id, { 
                                        name: v.name || previewFile.name, 
                                        content: v.content || '',
                                        versions: newVersions,
                                        size: new Blob([v.content || '']).size
                                      });
                                      setPreviewFile({ 
                                        ...previewFile, 
                                        name: v.name || previewFile.name, 
                                        content: v.content || '',
                                        versions: newVersions,
                                        size: new Blob([v.content || '']).size
                                      });
                                      setShowVersions(false);
                                    }}
                                    className="px-3 py-1 bg-neon-blue/20 text-neon-blue hover:bg-neon-blue/30 rounded-lg text-xs font-semibold transition-colors shrink-0 outline-none"
                                  >
                                    Restore
                                  </button>
                                </div>
                                <p className="text-sm text-white/60 line-clamp-3 whitespace-pre-wrap">{v.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-lg text-white/80 leading-relaxed max-h-[60vh] overflow-y-auto whitespace-pre-wrap">
                          {previewFile.content || "Empty Note"}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <input 
                        type="text"
                        value={editNoteName}
                        onChange={(e) => setEditNoteName(e.target.value)}
                        placeholder="Note Title"
                        className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xl font-bold outline-none focus:border-neon-blue text-white transition-colors"
                      />
                      <textarea
                        value={editNoteContent}
                        onChange={(e) => setEditNoteContent(e.target.value)}
                        placeholder="Note Content..."
                        className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 min-h-[40vh] outline-none focus:border-neon-blue text-white/80 resize-none transition-colors"
                      />
                      <div className="flex gap-3 justify-end mt-2">
                        <button 
                          onClick={() => setIsEditingNote(false)}
                          className="px-5 py-2.5 bg-white/10 hover:bg-white/20 transition-colors rounded-xl text-white font-medium"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => {
                            if (editNoteName !== previewFile.name || editNoteContent !== previewFile.content) {
                              const newVersions = [...(previewFile.versions || []), { 
                                id: `v-${Date.now()}`,
                                date: Date.now(),
                                content: previewFile.content,
                                name: previewFile.name 
                              }];
                              updateFile(previewFile.id, { 
                                name: editNoteName, 
                                content: editNoteContent,
                                versions: newVersions,
                                size: new Blob([editNoteContent]).size
                              });
                              setPreviewFile({ 
                                ...previewFile, 
                                name: editNoteName, 
                                content: editNoteContent,
                                versions: newVersions,
                                size: new Blob([editNoteContent]).size
                              });
                            }
                            setIsEditingNote(false);
                          }}
                          className="px-5 py-2.5 bg-neon-blue text-black font-bold rounded-xl hover:bg-neon-blue/90 transition-colors shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-12 w-full flex flex-col items-center justify-center">
                  {previewFile.type === 'video' ? <Video size={64} className="text-neon-pink mb-4" /> 
                  : <ImageIcon size={64} className="text-neon-green mb-4" />}
                  <h2 className="text-xl font-display font-bold text-center">{previewFile.name}</h2>
                  <p className="text-white/50 mt-2 text-sm text-center">Preview not available for this file type.</p>
                </div>
              )}
              
              <div className="absolute top-0 inset-x-0 p-4 bg-gradient-to-b from-black/80 pointer-events-none to-transparent flex justify-between items-center text-white/70">
                <span className="text-sm font-medium truncate max-w-[75%] drop-shadow-md">
                  {previewFile.name}
                  {previewFile.size && <span className="ml-2 text-white/50 font-normal">({formatFileSize(previewFile.size)})</span>}
                </span>
                <span className="text-xs font-mono drop-shadow-md">{format(previewFile.date, 'MMM d, yyyy')}</span>
              </div>

              {/* Tag Editor area */}
              <div 
                className="w-full p-5 bg-black/80 border-t border-white/5 backdrop-blur-xl shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1 scrollbar-none">
                  {previewFile.tags?.map((tag) => (
                    <span 
                      key={tag} 
                      className="px-3 py-1 bg-white/10 rounded-full text-xs text-white/90 border border-white/10 flex items-center gap-1.5 group/tag whitespace-nowrap"
                    >
                      #{tag}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          const newTags = previewFile.tags?.filter(t => t !== tag);
                          updateFile(previewFile.id, { tags: newTags });
                          setPreviewFile({ ...previewFile, tags: newTags });
                        }}
                        className="opacity-50 group-hover/tag:opacity-100 hover:text-red-400 transition-opacity p-0.5"
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  {(!previewFile.tags || previewFile.tags.length === 0) && (
                    <span className="text-xs text-white/30 italic">No tags</span>
                  )}
                </div>
                
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const input = form.elements.namedItem('newTag') as HTMLInputElement;
                    const tag = input.value.trim().replace(/^#/, ''); // Allow typing '#' but filter it out
                    if (tag && !previewFile.tags?.includes(tag)) {
                      const newTags = [...(previewFile.tags || []), tag];
                      updateFile(previewFile.id, { tags: newTags });
                      setPreviewFile({ ...previewFile, tags: newTags });
                      input.value = '';
                    }
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                    <input 
                      name="newTag"
                      type="text" 
                      placeholder="Add a new tag..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 outline-none focus:border-neon-pink transition-colors text-sm text-white focus:bg-white/10"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  <button 
                    type="submit"
                    className="bg-white/10 text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-neon-pink transition-colors border border-white/10 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Add
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDeleteFolder && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setConfirmDeleteFolder(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-panel rounded-3xl p-6 border border-red-500/30 flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 mb-4">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Delete Folder?</h3>
              <p className="text-white/60 text-sm mb-6">
                Are you sure you want to delete <span className="text-white font-semibold">{confirmDeleteFolder.name}</span>? 
                All files inside it will also be deleted. This action cannot be undone.
              </p>
              
              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => setConfirmDeleteFolder(null)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    deleteFolder(confirmDeleteFolder.id);
                    if (folders.length === 1) setIsEditingFolders(false);
                    setConfirmDeleteFolder(null);
                    if (activeFolderId === confirmDeleteFolder.id) setActiveFolderId(null);
                  }}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDeleteFile && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setConfirmDeleteFile(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-panel rounded-3xl p-6 border border-red-500/30 flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 mb-4">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Delete File?</h3>
              <p className="text-white/60 text-sm mb-6">
                Are you sure you want to delete <span className="text-white font-semibold">{confirmDeleteFile.name}</span>? 
                This action cannot be undone.
              </p>
              
              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => setConfirmDeleteFile(null)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    deleteFile(confirmDeleteFile.id);
                    setConfirmDeleteFile(null);
                    setPreviewFile(null); // Close the preview if open
                  }}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmBulkDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setConfirmBulkDelete(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-panel rounded-3xl p-6 border border-red-500/30 flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 mb-4">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Delete Selected Items?</h3>
              <p className="text-white/60 text-sm mb-6">
                Are you sure you want to delete {selectedFiles.length} file(s) and {selectedFolders.length} folder(s)?
                This action cannot be undone.
              </p>
              
              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => setConfirmBulkDelete(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    selectedFiles.forEach(id => deleteFile(id));
                    selectedFolders.forEach(id => deleteFolder(id));
                    if (activeFolderId && selectedFolders.includes(activeFolderId)) {
                      setActiveFolderId(null);
                    }
                    setSelectedFiles([]);
                    setSelectedFolders([]);
                    setIsSelectMode(false);
                    setConfirmBulkDelete(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors"
                >
                  Delete All
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMoveMenu && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 sm:p-0"
            onClick={() => setShowMoveMenu(false)}
          >
            <motion.div 
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-panel rounded-t-3xl sm:rounded-3xl p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Move {selectedFiles.length} File(s)</h3>
                <button onClick={() => setShowMoveMenu(false)} className="text-white/50 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                <button
                  onClick={() => {
                    selectedFiles.forEach(id => updateFile(id, { folderId: undefined }));
                    setSelectedFiles([]);
                    setIsSelectMode(false);
                    setShowMoveMenu(false);
                  }}
                  className="w-full p-4 rounded-xl flex items-center gap-3 hover:bg-white/10 transition-colors text-left"
                >
                  <div className="text-2xl">🏠</div>
                  <div className="font-medium">Recent Files (Root)</div>
                </button>
                
                {folders.map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => {
                      selectedFiles.forEach(id => updateFile(id, { folderId: folder.id }));
                      setSelectedFiles([]);
                      setIsSelectMode(false);
                      setShowMoveMenu(false);
                    }}
                    className="w-full p-4 rounded-xl flex items-center gap-3 hover:bg-white/10 transition-colors text-left"
                    style={{ backgroundColor: `${folder.color}10` }}
                  >
                    <div className="text-2xl">{folder.emoji}</div>
                    <div className="font-medium" style={{ color: folder.color }}>{folder.name}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showShareModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 sm:p-0"
            onClick={() => { setShowShareModal(null); setShareEmail(''); }}
          >
            <motion.div 
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md glass-panel rounded-t-3xl sm:rounded-3xl p-6 border border-white/10 shadow-[0_0_50px_rgba(0,240,255,0.15)]"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3 text-neon-blue">
                  <div className="bg-neon-blue/20 p-2 rounded-xl">
                    <UserPlus size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Share Folder</h3>
                    <p className="text-white/50 text-xs">Invite others to collaborate</p>
                  </div>
                </div>
                <button onClick={() => { setShowShareModal(null); setShareEmail(''); }} className="text-white/50 hover:text-white p-2">
                  <X size={20} />
                </button>
              </div>
              
              <div className="mb-6">
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!shareEmail.trim()) return;
                    const folder = folders.find(f => f.id === showShareModal);
                    if (folder) {
                      const newSharedWith = [...(folder.sharedWith || []), shareEmail];
                      updateFolder(folder.id, { sharedWith: newSharedWith });
                      setShareEmail('');
                    }
                  }}
                  className="flex gap-2"
                >
                  <input 
                    type="email"
                    value={shareEmail}
                    onChange={(e) => setShareEmail(e.target.value)}
                    placeholder="Enter email address"
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-neon-blue transition-colors text-white"
                  />
                  <button 
                    type="submit"
                    disabled={!shareEmail.trim()}
                    className="px-6 py-3 bg-neon-blue text-black font-semibold rounded-xl hover:bg-neon-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Invite
                  </button>
                </form>
              </div>

              {folders.find(f => f.id === showShareModal)?.sharedWith && folders.find(f => f.id === showShareModal)!.sharedWith!.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-3">Shared With</h4>
                  <div className="space-y-2 max-h-[30vh] overflow-y-auto">
                    {folders.find(f => f.id === showShareModal)?.sharedWith?.map((email, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center font-bold text-xs">
                            {email.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm text-white/90 truncate max-w-[150px] sm:max-w-[180px]">{email}</span>
                        </div>
                        <button 
                          onClick={() => {
                            const folder = folders.find(f => f.id === showShareModal);
                            if (folder) {
                              const newSharedWith = folder.sharedWith?.filter(e => e !== email);
                              updateFolder(folder.id, { sharedWith: newSharedWith });
                            }
                          }}
                          className="text-white/40 hover:text-red-400 p-2 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

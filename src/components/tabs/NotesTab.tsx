import { useState, useEffect, useRef } from 'react';
import { useVaultStore } from '../../store';
import { Plus, PenTool, Check, Loader2, ChevronLeft, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import RichTextEditor from '../RichTextEditor';

const MOODS = ['😎', '🥺', '😡', '😴', '✨', '💔'];

export default function NotesTab() {
  const files = useVaultStore((state) => state.files);
  const addFile = useVaultStore((state) => state.addFile);
  const updateFile = useVaultStore((state) => state.updateFile);
  const deleteFile = useVaultStore((state) => state.deleteFile);
  
  const [isEditing, setIsEditing] = useState(false);
  const [currentNoteId, setCurrentNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [selectedMood, setSelectedMood] = useState('✨');
  
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | ''>('');
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const notes = files.filter(f => f.type === 'note').sort((a,b) => b.date - a.date);

  useEffect(() => {
    if (!isEditing) return;
    if (!noteTitle.trim() && !noteContent.trim() && !currentNoteId) return;

    setSaveStatus('saving');
    
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    saveTimeoutRef.current = setTimeout(() => {
      if (currentNoteId) {
        updateFile(currentNoteId, {
          name: noteTitle || 'Untitled Note',
          content: noteContent,
          tags: [selectedMood],
          size: new Blob([noteContent]).size
        });
        setSaveStatus('saved');
        setTimeout(() => { if (isEditing) setSaveStatus('') }, 2000);
      } else {
        const newId = addFile({
          name: noteTitle || 'Untitled Note',
          type: 'note',
          content: noteContent,
          tags: [selectedMood],
          size: new Blob([noteContent]).size
        });
        setCurrentNoteId(newId);
        setSaveStatus('saved');
        setTimeout(() => { if (isEditing) setSaveStatus('') }, 2000);
      }
    }, 1000);
    
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [noteTitle, noteContent, selectedMood, isEditing, currentNoteId, addFile, updateFile]);

  const handleOpenNote = (note: any) => {
    setCurrentNoteId(note.id);
    setNoteTitle(note.name === 'Untitled Note' ? '' : note.name);
    setNoteContent(note.content || '');
    setSelectedMood(note.tags?.[0] || '✨');
    setIsEditing(true);
    setSaveStatus('');
  };

  const handleCreateNew = () => {
    setCurrentNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setSelectedMood('✨');
    setIsEditing(true);
    setSaveStatus('');
  };

  const handleClose = () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      if (currentNoteId) {
        updateFile(currentNoteId, {
          name: noteTitle || 'Untitled Note',
          content: noteContent,
          tags: [selectedMood],
          size: new Blob([noteContent]).size
        });
      } else if (noteTitle.trim() || noteContent.trim()) {
        addFile({
          name: noteTitle || 'Untitled Note',
          type: 'note',
          content: noteContent,
          tags: [selectedMood],
          size: new Blob([noteContent]).size
        });
      }
    }
    setIsEditing(false);
    setCurrentNoteId(null);
  };

  const handleDelete = () => {
    if (currentNoteId) {
      deleteFile(currentNoteId);
    }
    setIsEditing(false);
    setCurrentNoteId(null);
  };

  if (isEditing) {
    return (
      <div className="h-full w-full flex flex-col pt-8 pb-32 px-6">
        <div className="flex justify-between items-center mb-6">
          <button onClick={handleClose} className="text-white/50 flex items-center gap-1 hover:text-white transition-colors">
            <ChevronLeft size={20} />
            Back
          </button>
          
          <div className="flex items-center gap-4">
            <AnimatePresence mode="wait">
              {saveStatus === 'saving' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1.5 text-white/40 text-sm"
                >
                  <Loader2 size={14} className="animate-spin" />
                  Saving...
                </motion.div>
              )}
              {saveStatus === 'saved' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1.5 text-neon-blue text-sm"
                >
                  <Check size={14} />
                  Saved
                </motion.div>
              )}
            </AnimatePresence>
            
            {currentNoteId && (
              <button onClick={handleDelete} className="text-red-400 hover:text-red-300 transition-colors p-2 rounded-full hover:bg-red-400/10">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>
        
        <input 
          type="text" 
          placeholder="Note Title..."
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          className="bg-transparent text-3xl font-display font-bold outline-none mb-4 placeholder:text-white/20"
        />
        
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
          {MOODS.map(mood => (
            <button
              key={mood}
              onClick={() => setSelectedMood(mood)}
              className={`min-w-[40px] h-[40px] rounded-full text-xl flex items-center justify-center transition-all ${
                selectedMood === mood ? 'bg-white/20 border border-white/40' : 'bg-transparent border border-white/10'
              }`}
            >
              {mood}
            </button>
          ))}
        </div>

        <RichTextEditor 
          content={noteContent}
          onChange={(html, text) => {
            setNoteContent(html);
            // Optionally, we could store 'text' somewhere if we want a plain text preview
          }}
          placeholder="What's the tea? ☕️..."
        />
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col pt-8 pb-32 px-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-purple to-neon-blue">
            Secret Notes
          </h1>
          <p className="text-white/40 text-sm mt-1">{notes.length} entries</p>
        </div>
        <button 
          onClick={handleCreateNew}
          className="w-12 h-12 bg-[var(--color-neon-purple)] rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(138,43,226,0.4)] active:scale-95 transition-transform"
        >
          <Plus size={24} className="text-white" />
        </button>
      </div>

      <div className="flex-1 space-y-4">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 opacity-50">
            <PenTool size={48} className="mb-4 text-white/20" />
            <p>No notes written yet.</p>
          </div>
        ) : (
          notes.map((note) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={note.id}
              onClick={() => handleOpenNote(note)}
              className="glass-panel p-5 rounded-3xl cursor-pointer hover:bg-white/5 transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-lg">{note.name}</h3>
                <span className="text-2xl">{note.tags?.[0]}</span>
              </div>
              <div 
                className="text-white/60 text-sm line-clamp-3 leading-relaxed mb-4 [&>p]:mb-1"
                dangerouslySetInnerHTML={{ __html: note.content || '' }}
              />
              <p className="text-xs text-white/30 font-mono">
                {format(note.date, 'MMM d, yyyy • h:mm a')}
              </p>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

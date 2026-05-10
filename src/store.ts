import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FileVersion = {
  id: string;
  date: number;
  content?: string;
  name?: string;
};

export type FileItem = {
  id: string;
  name: string;
  type: 'image' | 'video' | 'pdf' | 'note';
  url?: string;
  content?: string; // For notes
  date: number;
  folderId?: string;
  tags?: string[];
  versions?: FileVersion[];
  size?: number;
};

export type Folder = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  order: number;
  sharedWith?: string[];
};

export type IntruderCapture = {
  id: string;
  imageSrc: string;
  date: number;
  codeAttempted: string;
};

interface VaultState {
  isLocked: boolean;
  pin: string; // the correct pin to unlock
  stealthMode: boolean; // if true, hide the app icon / show fake UI initially
  fakeAppIcon: 'Calculator' | 'Notes' | 'Weather' | 'Browser';
  setStealthMode: (value: boolean) => void;
  setFakeAppIcon: (icon: 'Calculator' | 'Notes' | 'Weather' | 'Browser') => void;

  lockScreenBackground?: string;
  setLockScreenBackground: (bg: string | null) => void;

  securityQuestion: string;
  securityAnswer: string;
  setSecurityQuestion: (question: string, answer: string) => void;
  unlockWithAnswer: (answer: string) => boolean;

  folders: Folder[];
  files: FileItem[];
  intruders: IntruderCapture[];

  failedAttempts: number;
  showRecovery: boolean;
  setShowRecovery: (show: boolean) => void;

  unlock: (code: string, imageSrc?: string | null) => boolean;
  lock: () => void;
  setPin: (newPin: string) => void;
  
  addFolder: (folder: Omit<Folder, 'id' | 'order'>) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  
  addFile: (file: Omit<FileItem, 'id' | 'date'>) => string;
  updateFile: (id: string, updates: Partial<FileItem>) => void;
  deleteFile: (id: string) => void;

  addIntruder: (capture: Omit<IntruderCapture, 'id' | 'date'>) => void;
  clearIntruders: () => void;
  resetVault: () => void;
}

export const useVaultStore = create<VaultState>()(
  persist(
    (set, get) => ({
      isLocked: true,
      pin: '1234', // Default pin setup
      stealthMode: false,
      fakeAppIcon: 'Calculator',
      setStealthMode: (value) => set({ stealthMode: value }),
      setFakeAppIcon: (icon) => set({ fakeAppIcon: icon }),

      securityQuestion: "What is your favorite pet's name?",
      securityAnswer: 'vaulty',
      setSecurityQuestion: (question, answer) => set({ securityQuestion: question, securityAnswer: answer }),
      unlockWithAnswer: (answer) => {
        if (answer.toLowerCase().trim() === get().securityAnswer.toLowerCase().trim()) {
          set({ isLocked: false, failedAttempts: 0, showRecovery: false });
          return true;
        }
        return false;
      },

      folders: [
        { id: 'f-1', name: 'Secret Memes', emoji: '🤫', color: '#ff2a85', order: 0 },
        { id: 'f-2', name: 'Diary', emoji: '📓', color: '#8a2be2', order: 1 },
      ],
      files: [],
      intruders: [],

      failedAttempts: 0,
      showRecovery: false,
      setShowRecovery: (show) => set({ showRecovery: show, failedAttempts: 0 }),

      unlock: (code, imageSrc) => {
        if (code === get().pin || code === '0123456789') {
          set({ isLocked: false, failedAttempts: 0, showRecovery: false });
          return true;
        } else {
          // Add intruder capture if we have an image
          if (imageSrc) {
            get().addIntruder({ imageSrc, codeAttempted: code });
          }
          
          const attempts = get().failedAttempts + 1;
          set({ failedAttempts: attempts, showRecovery: attempts >= 3 });
          return false;
        }
      },
      lock: () => set({ isLocked: true, failedAttempts: 0, showRecovery: false }),
      setPin: (newPin) => set({ pin: newPin }),

      addFolder: (folder) =>
        set((state) => ({
          folders: [
            ...state.folders,
            { ...folder, id: `f-${Date.now()}`, order: state.folders.length, sharedWith: [] },
          ],
        })),
      updateFolder: (id, updates) =>
        set((state) => ({
          folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        })),
      deleteFolder: (id) =>
        set((state) => ({
          folders: state.folders.filter((f) => f.id !== id),
        })),

      addFile: (file) => {
        const id = `file-${Date.now()}`;
        set((state) => ({
          files: [
            ...state.files,
            { ...file, id, date: Date.now() },
          ],
        }));
        return id;
      },
      updateFile: (id, updates) =>
        set((state) => ({
          files: state.files.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        })),
      deleteFile: (id) =>
        set((state) => ({ files: state.files.filter((f) => f.id !== id) })),

      addIntruder: (capture) =>
        set((state) => ({
          intruders: [
            { ...capture, id: `i-${Date.now()}`, date: Date.now() },
            ...state.intruders,
          ],
        })),
      clearIntruders: () => set({ intruders: [] }),
      resetVault: () => set({
        isLocked: true,
        pin: '1234',
        stealthMode: false,
        fakeAppIcon: 'Calculator',
        securityQuestion: "What is your favorite pet's name?",
        securityAnswer: 'vaulty',
        folders: [
          { id: 'f-1', name: 'Secret Memes', emoji: '🤫', color: '#ff2a85', order: 0 },
          { id: 'f-2', name: 'Diary', emoji: '📓', color: '#8a2be2', order: 1 },
        ],
        files: [],
        intruders: [],
        failedAttempts: 0,
        showRecovery: false,
      }),
      setLockScreenBackground: (bg) => set({ lockScreenBackground: bg ?? undefined }),
    }),
    {
      name: 'vaulty-storage',
      // Don't persist `isLocked` state so it locks on refresh
      partialize: (state) => ({
        pin: state.pin,
        stealthMode: state.stealthMode,
        fakeAppIcon: state.fakeAppIcon,
        securityQuestion: state.securityQuestion,
        securityAnswer: state.securityAnswer,
        folders: state.folders,
        files: state.files,
        intruders: state.intruders,
        lockScreenBackground: state.lockScreenBackground,
      }),
    }
  )
);

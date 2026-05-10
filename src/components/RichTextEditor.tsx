import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, List, ListOrdered } from 'lucide-react';
import { useEffect } from 'react';

interface RichTextEditorProps {
  content: string;
  onChange: (html: string, text: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ content, onChange, placeholder }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: placeholder || 'Start typing...',
        emptyEditorClass: 'is-editor-empty',
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML(), editor.getText());
    },
  });

  // Sync content if it changes externally
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      // Small optimization: avoid updating if the text is largely the same, but it's okay for simpler cases
      // Just check if it's completely reset or loaded newly
      if (!editor.isFocused) {
        editor.commands.setContent(content, false);
      }
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-transparent rounded-xl border border-white/10 overflow-hidden">
      <div className="flex gap-2 p-2 border-b border-white/10 bg-white/5 overflow-x-auto scrollbar-none">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-lg transition-colors ${editor.isActive('bold') ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/10'}`}
          title="Bold"
        >
          <Bold size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-lg transition-colors ${editor.isActive('italic') ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/10'}`}
          title="Italic"
        >
          <Italic size={18} />
        </button>
        <div className="w-px h-6 bg-white/10 mx-1 my-auto" />
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded-lg transition-colors ${editor.isActive('bulletList') ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/10'}`}
          title="Bullet List"
        >
          <List size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded-lg transition-colors ${editor.isActive('orderedList') ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/10'}`}
          title="Numbered List"
        >
          <ListOrdered size={18} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto cursor-text text-white/80 p-4">
        <style>{`
          .ProseMirror {
            outline: none;
            min-height: 100%;
          }
          .ProseMirror p.is-editor-empty:first-child::before {
            color: rgba(255, 255, 255, 0.2);
            content: attr(data-placeholder);
            float: left;
            height: 0;
            pointer-events: none;
          }
          .ProseMirror p {
            margin-bottom: 0.5rem;
            line-height: 1.6;
          }
          .ProseMirror ul {
            list-style-type: disc;
            padding-left: 1.5rem;
            margin-bottom: 0.5rem;
          }
          .ProseMirror ol {
            list-style-type: decimal;
            padding-left: 1.5rem;
            margin-bottom: 0.5rem;
          }
          .ProseMirror strong {
            font-weight: 700;
            color: white;
          }
          .ProseMirror em {
            font-style: italic;
          }
        `}</style>
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}

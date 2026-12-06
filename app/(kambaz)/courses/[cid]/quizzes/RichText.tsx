"use client";

import { useEffect } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { FaBold, FaItalic, FaListOl, FaListUl, FaStrikethrough, FaUnderline } from "react-icons/fa";

const tools: {
  label: string;
  icon: typeof FaBold;
  run: (editor: Editor) => void;
  active: (editor: Editor) => boolean;
}[] = [
  { label: "Bold", icon: FaBold, run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive("bold") },
  { label: "Italic", icon: FaItalic, run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive("italic") },
  { label: "Underline", icon: FaUnderline, run: (e) => e.chain().focus().toggleUnderline().run(), active: (e) => e.isActive("underline") },
  { label: "Strikethrough", icon: FaStrikethrough, run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive("strike") },
  { label: "Bulleted list", icon: FaListUl, run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive("bulletList") },
  { label: "Numbered list", icon: FaListOl, run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive("orderedList") },
];

// WYSIWYG editor for quiz descriptions and question text; the value is HTML.
export function RichTextEditor({
  id,
  value,
  onChange,
  ariaLabel,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
  ariaLabel: string;
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id,
        "aria-label": ariaLabel,
        role: "textbox",
        "aria-multiline": "true",
        class: "wd-rich-text min-h-[120px] px-3 py-2 text-sm focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  // Keep the editor in step when the value is replaced from outside (e.g. loaded from the server).
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (value !== current) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  return (
    <div className="rounded border border-neutral-300 bg-white focus-within:border-blue-500">
      <div className="flex flex-wrap gap-1 border-b border-neutral-200 bg-neutral-50 p-1">
        {tools.map(({ label, icon: Icon, run, active }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            disabled={!editor}
            onClick={() => editor && run(editor)}
            className={`rounded p-1.5 text-sm hover:bg-neutral-200 ${
              editor && active(editor) ? "bg-neutral-300" : ""
            }`}
          >
            <Icon />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

// Read-only rendering of editor HTML. Going through the editor schema drops
// anything the editor cannot produce (scripts, event handlers), so it is safe to show.
export function RichTextView({ html, className = "" }: { html: string; className?: string }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: html,
    editable: false,
    immediatelyRender: false,
    editorProps: { attributes: { class: `wd-rich-text text-sm ${className}` } },
  });
  useEffect(() => {
    if (editor && html !== editor.getHTML()) editor.commands.setContent(html || "", { emitUpdate: false });
  }, [editor, html]);
  if (!html) return null;
  return <EditorContent editor={editor} />;
}

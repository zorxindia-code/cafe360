"use client";
import { useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { safeHref, type RichNode } from "@/lib/journal/content";
import MediaPicker from "./MediaPicker";

/**
 * The article body. The editor offers only what lib/journal/content accepts (H2–H4, paragraphs,
 * bold, italic, underline, links, lists, quotes, divider, images with alt text and caption); the
 * server checks the same rules again on every save.
 */
export default function RichEditor({ value, onChange }: { value: RichNode; onChange: (doc: RichNode) => void }) {
  const [picker, setPicker] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false, codeBlock: false, strike: false,
        link: { openOnClick: false, autolink: true, protocols: ["mailto", "tel"], HTMLAttributes: { rel: "noopener noreferrer", target: null }, isAllowedUri: (url) => !!safeHref(url) },
      }),
      Image.configure({ inline: false, allowBase64: false }),
    ],
    content: value,
    onUpdate: ({ editor: e }) => onChange(e.getJSON() as RichNode),
    editorProps: { attributes: { class: "sd-rte-content jr-body", "aria-label": "Article body", role: "textbox", "aria-multiline": "true" } },
  });

  if (!editor) return <div className="sd-rte" aria-busy="true">Loading editor…</div>;
  return (
    <div className="sd-rte">
      <Toolbar editor={editor} onImage={() => setPicker(true)} />
      <ImageBar editor={editor} />
      <EditorContent editor={editor} />
      <MediaPicker
        open={picker} onClose={() => setPicker(false)} title="Insert an image"
        onPick={(m) => {
          const alt = window.prompt("Describe the image (alt text): what should someone who cannot see it know?", "") ?? "";
          editor.chain().focus().setImage({ src: m.src, alt: alt.trim() }).run();
        }}
      />
    </div>
  );
}

function Btn({ on, label, title, run, dis }: { on?: boolean; label: string; title: string; run: () => void; dis?: boolean }) {
  return <button type="button" className={`sd-tool${on ? " on" : ""}`} aria-pressed={on} title={title} aria-label={title} disabled={dis} onMouseDown={(e) => e.preventDefault()} onClick={run}>{label}</button>;
}

function Toolbar({ editor, onImage }: { editor: Editor; onImage: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), link: e.isActive("link"),
      bullet: e.isActive("bulletList"), ordered: e.isActive("orderedList"), quote: e.isActive("blockquote"),
      level: ([2, 3, 4] as const).find((l) => e.isActive("heading", { level: l })) ?? 0,
      canUndo: e.can().undo(), canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  function link() {
    const prev = (editor.getAttributes("link").href as string | undefined) ?? "";
    const input = window.prompt("Link: https://…, a page of this site such as /menu or /visit-us, mailto: or tel:. Leave empty to remove the link.", prev);
    if (input === null) return;
    if (!input.trim()) return void c().extendMarkRange("link").unsetLink().run();
    const href = safeHref(input.trim());
    if (!href) return void window.alert("That link is not allowed. Use https://…, /path, mailto: or tel:.");
    c().extendMarkRange("link").setLink({ href }).run();
  }
  return (
    <div className="sd-toolbar" role="toolbar" aria-label="Formatting">
      <Btn label="↶" title="Undo" run={() => c().undo().run()} dis={!s?.canUndo} />
      <Btn label="↷" title="Redo" run={() => c().redo().run()} dis={!s?.canRedo} />
      <select aria-label="Text style" value={s?.level ?? 0} onChange={(e) => { const l = Number(e.target.value); if (l) c().setHeading({ level: l as 2 | 3 | 4 }).run(); else c().setParagraph().run(); }}>
        <option value={0}>Paragraph</option><option value={2}>Heading 2</option><option value={3}>Heading 3</option><option value={4}>Heading 4</option>
      </select>
      <Btn on={s?.bold} label="B" title="Bold" run={() => c().toggleBold().run()} />
      <Btn on={s?.italic} label="I" title="Italic" run={() => c().toggleItalic().run()} />
      <Btn on={s?.underline} label="U" title="Underline" run={() => c().toggleUnderline().run()} />
      <Btn on={s?.link} label="Link" title="Link" run={link} />
      <Btn on={s?.bullet} label="• List" title="Bulleted list" run={() => c().toggleBulletList().run()} />
      <Btn on={s?.ordered} label="1. List" title="Numbered list" run={() => c().toggleOrderedList().run()} />
      <Btn on={s?.quote} label="Quote" title="Quote" run={() => c().toggleBlockquote().run()} />
      <Btn label="Divider" title="Divider" run={() => c().setHorizontalRule().run()} />
      <Btn label="Image" title="Insert image" run={onImage} />
    </div>
  );
}

function ImageBar({ editor }: { editor: Editor }) {
  const img = useEditorState({ editor, selector: ({ editor: e }) => (e.isActive("image") ? (e.getAttributes("image") as { alt?: string; title?: string }) : null) });
  if (!img) return null;
  return (
    <div className="sd-imagebar">
      <label className="sd-field"><span>Alt text</span><input value={img.alt ?? ""} maxLength={250} aria-invalid={!img.alt || undefined} onChange={(e) => editor.chain().updateAttributes("image", { alt: e.target.value }).run()} /></label>
      <label className="sd-field"><span>Caption</span><input value={img.title ?? ""} maxLength={300} onChange={(e) => editor.chain().updateAttributes("image", { title: e.target.value || null }).run()} /></label>
    </div>
  );
}

"use client"

import Image from "@tiptap/extension-image"
import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote } from "lucide-react"
import { useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { shrinkImage } from "@/lib/image"

// ponytail: value is read once on mount; remount (key) the editor to load different content.
export function RichEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const file = useRef<HTMLInputElement>(null)
  const editor = useEditor({
    // StarterKit v3 already bundles Link; configure it instead of registering twice.
    extensions: [StarterKit.configure({ link: { openOnClick: false } }), Image.configure({ allowBase64: true })],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "min-h-48 rounded-lg border bg-background p-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:text-primary [&_a]:underline [&_img]:my-2 [&_img]:max-w-full [&_img]:rounded-lg [&_p]:my-2",
      },
    },
  })
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: !!e?.isActive("heading", { level: 2 }),
      h3: !!e?.isActive("heading", { level: 3 }),
      bold: !!e?.isActive("bold"),
      italic: !!e?.isActive("italic"),
      ul: !!e?.isActive("bulletList"),
      ol: !!e?.isActive("orderedList"),
      quote: !!e?.isActive("blockquote"),
      link: !!e?.isActive("link"),
    }),
  })
  if (!editor) return null

  const link = () => {
    const prev = editor.getAttributes("link").href as string | undefined
    const url = window.prompt("Link URL (leave empty to remove)", prev ?? "https://")
    if (url === null) return
    if (!url.trim()) editor.chain().focus().extendMarkRange("link").unsetLink().run()
    else {
      let href = url.trim()
      if (!/^[a-z][a-z0-9+.-]*:/i.test(href)) href = `https://${href}`
      if (!/^(https?:|mailto:|tel:)/i.test(href)) return void toast.error("Links must start with http, https, mailto or tel.")
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run()
    }
  }
  const image = async (f?: File) => {
    if (!f) return
    try {
      editor.chain().focus().setImage({ src: await shrinkImage(f) }).run()
    } catch {
      toast.error("That file could not be read as an image.")
    }
  }
  const tools = [
    { label: "Heading 2", icon: Heading2, on: active?.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Heading 3", icon: Heading3, on: active?.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Bold", icon: Bold, on: active?.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: "Italic", icon: Italic, on: active?.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: "Bullet list", icon: List, on: active?.ul, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", icon: ListOrdered, on: active?.ol, run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Quote", icon: Quote, on: active?.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: "Link", icon: Link2, on: active?.link, run: link },
  ]
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-1" role="toolbar" aria-label="Formatting">
        {tools.map(({ label, icon: Icon, on, run }) => (
          <Button key={label} type="button" size="icon-sm" variant={on ? "default" : "outline"} aria-label={label} aria-pressed={!!on} onClick={run}><Icon /></Button>
        ))}
        <Button type="button" size="icon-sm" variant="outline" aria-label="Image" onClick={() => file.current?.click()}><ImagePlus /></Button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { image(e.target.files?.[0]); e.target.value = "" }} />
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}

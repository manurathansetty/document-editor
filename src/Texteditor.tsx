import { useEffect, useState } from "react"
import ToggleButton from "./ToggleButton"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Bold, Italic, Heading1, Heading2 } from "lucide-react"
import Placeholder from "@tiptap/extension-placeholder"
import { Callout } from "./extensions/Callout"
import { toast } from "react-toastify"
import { useDispatch } from 'react-redux'
import type { AppDispatch } from './store'
import { saveDocumentThunk } from './features/documents/documentsThunks'

interface TexteditorProps {
    addNewDocumentBox: (name: string) => void
    displayContent: string
    currentTitle: string
    panelItems?: Array<{ id: any; title: string }>
    updatePanelItems?: (items: any) => void
}

export default function Texteditor({ addNewDocumentBox, displayContent, currentTitle, panelItems = [], updatePanelItems = () => {} }: TexteditorProps) {
    const dispatch = useDispatch<AppDispatch>()
    const [isDark] = useState(
        document.documentElement.classList.contains("dark")
    )
    const [activeHeading, setActiveHeading] = useState<number | null>(null)
    const [isBoldActive, setIsBoldActive] = useState(false)
    const [isItalicActive, setIsItalicActive] = useState(false)
    const [documentName, setDocumentName] = useState(currentTitle || "")
    const [showPopup, setShowPopup] = useState(false)
    const [showAIPrompt, setShowAIPrompt] = useState(false)
    // const [prompt, setPrompt] = useState("")

    // Setup editor
    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: "Start typing...",
            }),
            Callout,
        ],
        content: displayContent || "",
        autofocus: true,
    })

    // Update editor content whenever selected document changes
    useEffect(() => {
        if (!editor) return
        editor.commands.setContent(displayContent || "")
        setDocumentName(currentTitle || "")
    }, [displayContent, currentTitle, editor])

    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (showPopup) setShowPopup(false)
                if (showAIPrompt) setShowAIPrompt(false)
            }
        }

        window.addEventListener("keydown", handleEsc)
        return () => window.removeEventListener("keydown", handleEsc)
    }, [showPopup, showAIPrompt])

    // Dynamic toolbar updates
    useEffect(() => {
        if (!editor) return

        const updateToolbar = () => {
            setIsBoldActive(editor.isActive("bold"))
            setIsItalicActive(editor.isActive("italic"))

            if (editor.isActive("heading", { level: 1 })) setActiveHeading(1)
            else if (editor.isActive("heading", { level: 2 })) setActiveHeading(2)
            else setActiveHeading(null)
        }

        editor.on("selectionUpdate", updateToolbar)
        editor.on("transaction", updateToolbar)

        return () => {
            editor.off("selectionUpdate", updateToolbar)
            editor.off("transaction", updateToolbar)
        }
    }, [editor])

    if (!editor) return null

    const toggleHeading = (level: 1 | 2) => {
        editor.chain().focus().toggleHeading({ level }).run()
        setActiveHeading(activeHeading === level ? null : level)
    }

    const toggleBold = () => {
        editor.chain().focus().toggleBold().run()
        setIsBoldActive(!isBoldActive)
    }

    const toggleItalic = () => {
        editor.chain().focus().toggleItalic().run()
        setIsItalicActive(!isItalicActive)
    }

    const onSave = () => {
        const username = sessionStorage.getItem("name")
        if (!username) {
            toast.error("Please sign in to save your document")
            return
        }

        if (!documentName) {
            toast.info("Please enter a document name")
            setShowPopup(true)
            return
        }

        setShowPopup(false)
        handleSubmit()
    }

    const handleSubmit = () => {
        const username = sessionStorage.getItem("name")
        if (!username) return

        const html = editor.getHTML()
        dispatch(saveDocumentThunk({ document: html, username, documentName }))
            .unwrap()
            .then((res) => {
                if (res?.success) {
                    const isUpdate = res.message === "Document updated"
                    toast.success(isUpdate ? "Document updated" : "Document saved successfully")

                    const savedTitle = res.document?.title || documentName

                    if (!isUpdate && savedTitle) {
                        const idx = [...panelItems].reverse().findIndex((d) => d.title === 'Untitled')
                        if (idx !== -1) {
                            const actualIndex = panelItems.length - 1 - idx
                            const renamed = panelItems.map((d, i) => i === actualIndex ? { ...d, title: savedTitle, id: html } : d)
                            updatePanelItems(renamed)
                        } else {
                            addNewDocumentBox(savedTitle)
                        }
                    }

                    if (isUpdate && savedTitle) {
                        const updated = panelItems.map((d) => d.title === savedTitle ? { ...d, id: html } : d)
                        updatePanelItems(updated)
                    }

                    setDocumentName(savedTitle)
                    setShowPopup(false)
                } else {
                    toast.info(res?.message || "Failed to save document")
                }
            })
    }

    const handleNewDocument = () => {
        if (!editor) return

        editor.commands.clearContent()
        setDocumentName("")
        setActiveHeading(null)
        setIsBoldActive(false)
        setIsItalicActive(false)

        addNewDocumentBox("Untitled")
    }

    // const handleAIAssistant = () => {
    //     setShowAIPrompt(true)

    // }

    return (
        <div className="w-full h-full p-4">
            {/* Header */}
            <div className="flex items-center justify-center mb-6">
                <h1 className="relative left-1/2 transform -translate-x-1/2 text-3xl font-extrabold text-black dark:text-gray-300">
                    My Document Editor
                </h1>
                <div className="ml-auto flex flex-row gap-2 text-2xl">
                    <ToggleButton />
                    {isDark ? "🌙" : "☀️"}
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-2 mb-4 border rounded-lg p-2 bg-gray-100 dark:bg-gray-800">
                <div className="flex flex-row gap-2">
                    <button
                        onClick={toggleBold}
                        className={`p-2 rounded-lg transition ${isBoldActive
                            ? "bg-purple-600 text-white"
                            : "hover:bg-purple-200 dark:hover:bg-purple-700"
                            }`}
                    >
                        <Bold size={18} />
                    </button>

                    <button
                        onClick={toggleItalic}
                        className={`p-2 rounded-lg transition ${isItalicActive
                            ? "bg-purple-600 text-white"
                            : "hover:bg-purple-200 dark:hover:bg-purple-700"
                            }`}
                    >
                        <Italic size={18} />
                    </button>

                    <button
                        onClick={() => toggleHeading(1)}
                        className={`p-2 rounded-lg transition ${activeHeading === 1
                            ? "bg-purple-600 text-white"
                            : "hover:bg-purple-200 dark:hover:bg-purple-700"
                            }`}
                    >
                        <Heading1 size={18} />
                    </button>

                    <button
                        onClick={() => toggleHeading(2)}
                        className={`p-2 rounded-lg transition ${activeHeading === 2
                            ? "bg-purple-600 text-white"
                            : "hover:bg-purple-200 dark:hover:bg-purple-700"
                            }`}
                    >
                        <Heading2 size={18} />
                    </button>
                </div>

                <div className="flex flex-row gap-3">
                    <button
                        className="px-2 py-1 text-xs sm:px-4 sm:py-2 sm:text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        onClick={onSave}
                    >
                        Save Document
                    </button>

                    <button
                        className="px-2 py-1 text-xs sm:px-4 sm:py-2 sm:text-sm bg-gray-300 text-black rounded-lg hover:bg-gray-400 transition dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                        onClick={handleNewDocument}
                    >
                        New Document
                    </button>


                    {/* <button
                        className="px-4 py-2 bg-green-400 text-white rounded-lg hover:bg-green-700 transition"
                        onClick={handleAIAssistant}
                    >
                        AI Assistant
                    </button> */}
                </div>
            </div>

            <div className="flex flex-row gap-2 mb-4">
                <button
                    onClick={() => editor
                        .chain()
                        .focus()
                        .insertContent({
                            type: "callout",
                            attrs: { type: "info" },
                            content: [{ type: "paragraph" }],
                        })
                        .run()}
                    className="px-2 py-1 text-xs rounded bg-blue-500 text-white hover:bg-blue-600"
                >
                    ℹ️ Info Callout
                </button>

                <button
                    onClick={() => editor
                        .chain()
                        .focus()
                        .insertContent({
                            type: "callout",
                            attrs: { type: "warning" },
                            content: [{ type: "paragraph" }],
                        })
                        .run()}
                    className="px-2 py-1 text-xs rounded bg-orange-500 text-black hover:bg-orange-600"
                >
                    ⚠️ Warning Callout
                </button>
            </div>

            {/* Editor */}
            <EditorContent
                editor={editor}
                className="editor border rounded-md bg-white dark:bg-black text-black dark:text-white min-h-[70vh] p-3 font-mono text-base leading-6"
            />

            {/* Action Buttons moved into toolbar above */}

            {/* Document Name Popup */}
            {showPopup && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 dark:bg-black/50">
                    <div className="popup-base align-middle flex flex-col items-center">
                        <h2 className="text-lg font-bold mb-4 text-center text-black dark:text-white">
                            Enter Document Name
                        </h2>
                        <input
                            type="text"
                            placeholder="Document Name"
                            className="input mb-4 w-full"
                            value={documentName}
                            onChange={(e) => setDocumentName(e.target.value)}
                        />
                        <button
                            className="px-3 py-1 bg-purple-600 text-white rounded"
                            onClick={handleSubmit}
                        >
                            Submit
                        </button>
                    </div>
                </div>
            )}

            {/* {showAIPrompt && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 dark:bg-black/50">
                    <div className="popup-base align-middle flex flex-col items-center">
                        <h2 className="text-lg font-bold mb-4 text-center text-black dark:text-white">
                            Give me a Prompt !
                        </h2>
                        <input
                            type="text"
                            placeholder="Prompt"
                            className="input mb-4 w-full"
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                        <button
                            className="px-3 py-1 bg-purple-600 text-white rounded"
                            onClick={handleAIAssistant}
                        >
                            Submit
                        </button>
                    </div>
                </div>
            )} */}
        </div>
    )
}


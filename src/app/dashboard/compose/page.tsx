'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSendEmail, useSaveEmail, useTemplates, useContacts } from '@/hooks/useEmailManagement'
import { isValidEmail } from '@/lib/email-utils'
import { Send, Save, X } from 'lucide-react'

type ToastType = 'success' | 'error'
interface Toast {
  id: number
  message: string
  type: ToastType
}

export default function ComposePage() {
  const [recipient, setRecipient] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [templateId, setTemplateId] = useState('')
  const [mode, setMode] = useState<'send' | 'draft'>('send')
  const [toasts, setToasts] = useState<Toast[]>([])

  const sendEmail = useSendEmail()
  const saveEmail = useSaveEmail()
  const { data: templates } = useTemplates()
  const { data: contacts } = useContacts()

  const addToast = useCallback((message: string, type: ToastType) => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  const handleSend = async () => {
    if (!isValidEmail(recipient)) {
      addToast('Please enter a valid email address', 'error')
      return
    }
    if (!subject || !body) {
      addToast('Please fill in subject and body', 'error')
      return
    }

    try {
      if (mode === 'send') {
        await sendEmail.mutateAsync({
          recipient_email: recipient,
          recipient_name: recipientName || undefined,
          subject,
          body,
          template_id: templateId || undefined,
        })
        addToast('Email sent successfully!', 'success')
      } else {
        await saveEmail.mutateAsync({
          recipient_email: recipient,
          recipient_name: recipientName || undefined,
          subject,
          body,
          status: 'draft',
          template_id: templateId || undefined,
        })
        addToast('Email saved as draft!', 'success')
      }
      setRecipient('')
      setRecipientName('')
      setSubject('')
      setBody('')
      setTemplateId('')
    } catch (error: any) {
      addToast(`Error: ${error.message}`, 'error')
    }
  }

  return (
    <div className="p-4 md:p-8 bg-zinc-950 min-h-screen">
      {/* Toast container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start justify-between gap-3 px-4 py-3 rounded-lg shadow-lg text-sm text-white transition-all ${
              toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 mt-0.5 opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="mb-8 max-w-4xl">
        <h1 className="text-white font-semibold text-xl">Compose Email</h1>
        <p className="text-zinc-500 text-sm mt-1">Create and send professional emails</p>
      </div>

      <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6 space-y-4 max-w-4xl">
        {/* Recipient */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
              Recipient Email*
            </label>
            <input
              type="email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="recipient@example.com"
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
              Recipient Name
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="John Doe"
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Template */}
        {templates && templates.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
              Use Template
            </label>
            <select
              value={templateId}
              onChange={(e) => {
                setTemplateId(e.target.value)
                const template = templates.find((t: any) => t.id === e.target.value)
                if (template) {
                  setSubject(template.subject)
                  setBody(template.body)
                }
              }}
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" className="bg-zinc-800 text-white">Select a template...</option>
              {templates.map((template: any) => (
                <option key={template.id} value={template.id} className="bg-zinc-800 text-white">
                  {template.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Subject */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
            Subject*
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Email subject"
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Body */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
            Message*
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your email here..."
            rows={10}
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
          />
        </div>

        {/* Mode Selection */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">
            Action
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setMode('send')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                mode === 'send'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              Send Now
            </button>
            <button
              onClick={() => setMode('draft')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                mode === 'draft'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              Save as Draft
            </button>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2 flex-col md:flex-row">
          <button
            onClick={handleSend}
            disabled={sendEmail.isPending || saveEmail.isPending}
            className={`flex items-center justify-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors w-full md:w-auto ${
              mode === 'send'
                ? 'bg-blue-600 text-white hover:bg-blue-500'
                : 'bg-zinc-800 text-white hover:bg-zinc-700'
            } disabled:opacity-50`}
          >
            {mode === 'send' ? (
              <>
                <Send className="w-4 h-4" />
                {sendEmail.isPending ? 'Sending...' : 'Send Email'}
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {saveEmail.isPending ? 'Saving...' : 'Save Draft'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Banner } from '@/components/ui/Feedback'

/** Password sementara hanya ditampilkan sekali (BR-03). */
export function TempPasswordModal({ open, onClose, nama, password }: { open: boolean; onClose: () => void; nama: string; password: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      /* clipboard diblokir: pengguna bisa menyalin manual */
    }
  }
  return (
    <Modal open={open} onClose={onClose} title="Password sementara" footer={<Button onClick={onClose}>Sudah saya catat</Button>} dismissible={false}>
      <div className="space-y-4">
        <p className="text-[15px]">Berikan password ini ke <strong>{nama}</strong>. Yang bersangkutan wajib menggantinya saat masuk pertama kali.</p>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-primary-soft p-4">
          <code className="select-all break-all font-mono text-2xl font-extrabold tracking-wider" data-autofocus tabIndex={0}>{password}</code>
          <Button variant="secondary" onClick={copy} icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />} aria-live="polite">{copied ? 'Tersalin' : 'Salin'}</Button>
        </div>
        <Banner tone="warning" title="Hanya tampil sekali">Setelah jendela ini ditutup, password tidak bisa dilihat lagi. Kalau hilang, buat ulang lewat Reset password.</Banner>
      </div>
    </Modal>
  )
}

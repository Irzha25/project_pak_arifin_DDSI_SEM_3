import { useEffect, useState } from 'react'
import type { Role } from '@/data/types'
import { adminService } from '@/services/adminService'
import { CHANGE_EVENT } from '@/services/api'
import { petugasService } from '@/services/petugasService'

/** Angka kecil di menu: jumlah yang perlu ditindaklanjuti. */
export function useBadgeCounts(role: Role, userId: string): Record<string, number> {
  const [counts, setCounts] = useState<Record<string, number>>({})
  useEffect(() => {
    const calc = async () => {
      try {
        if (role === 'admin') {
          const c = await adminService.counts()
          setCounts({ 'admin-warga': c.wargaMenunggu, 'admin-pengajuan': c.perluTindakan, 'admin-verifikasi': c.setoranMenunggu, 'admin-penarikan': c.penarikanDiajukan })
        } else if (role === 'petugas') {
          const n = (await petugasService.tugasSaya()).filter((s) => ['ditugaskan', 'dalam_penjemputan', 'perlu_perbaikan'].includes(s.status)).length
          setCounts({ 'petugas-tugas': n })
        } else {
          setCounts({})
        }
      } catch {
        setCounts({})
      }
    }
    calc()
    window.addEventListener(CHANGE_EVENT, calc)
    return () => window.removeEventListener(CHANGE_EVENT, calc)
  }, [role, userId])
  return counts
}

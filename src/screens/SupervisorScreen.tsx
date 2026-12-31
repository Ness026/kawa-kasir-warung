import { useState } from 'react';
import { Check, Clock, ScrollText, ShieldCheck, X } from 'lucide-react';
import { formatRp } from '../data/mockData';
import type {
  ApprovalRequest,
  AuditLogEntry,
  StaffSession,
  TransactionRecord,
} from '../types';

interface SupervisorScreenProps {
  session: StaffSession;
  transactions: TransactionRecord[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLogEntry[];
  onDecideApproval: (
    approvalId: string,
    decision: 'DISETUJUI' | 'DITOLAK',
    reason: string
  ) => void;
}

export function SupervisorScreen({
  session,
  transactions,
  approvals,
  auditLogs,
  onDecideApproval,
}: SupervisorScreenProps) {
  const [tab, setTab] = useState<'approval' | 'shift' | 'audit'>('approval');
  const [decisionReasons, setDecisionReasons] = useState<Record<string, string>>({});

  const pendingCount = approvals.filter((a) => a.status === 'MENUNGGU').length;
  const paidTx = transactions.filter((t) => t.status === 'LUNAS');
  const runningSales = paidTx.reduce((s, t) => s + t.total, 0);

  return (
    <div className="flex-1 min-h-screen bg-[#eeeeee] p-4 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] sm:text-[30px] font-bold text-[#0f172a]">
            Panel Supervisor &amp; Audit
          </h1>
          <p className="text-[13px] sm:text-[15px] text-[#64748b] mt-1">
            Pantau shift aktif, setujui permintaan Void/Refund/PO, dan tinjau audit log sistem.
          </p>
        </div>
        <span className="px-4 py-2 rounded-xl bg-[#fff7ed] border border-[#fed7aa] text-[#c2410c] font-bold text-[13px]">
          Menunggu Persetujuan: {pendingCount}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'approval' as const, label: `Antrean Persetujuan (${pendingCount})`, icon: ShieldCheck },
          { id: 'shift' as const, label: 'Monitoring Shift & Performa', icon: Clock },
          { id: 'audit' as const, label: 'Audit Log Aktivitas', icon: ScrollText },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] px-4 rounded-xl font-bold text-[13px] border inline-flex items-center gap-2 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#279141] border-[#279141] text-white'
                  : 'bg-white border-[#cbd5e1] text-[#334155]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Approval Queue */}
      {tab === 'approval' && (
        <div className="space-y-4">
          {approvals.map((apr) => (
            <div
              key={apr.id}
              className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-2xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f1f5f9] text-[#334155] font-bold text-[11px]">
                      {apr.type.replace('_', ' ')}
                    </span>
                    <span className="text-[12px] text-[#64748b] font-mono-num">
                      {apr.createdAt}
                    </span>
                  </div>
                  <h3 className="font-bold text-[16px] text-[#0f172a] break-words">
                    {apr.title}
                  </h3>
                  <p className="text-[13px] text-[#475569] mt-1 break-words">{apr.description}</p>
                  <div className="text-[12px] text-[#64748b] mt-1.5">
                    Diajukan oleh: <strong>{apr.requestedBy}</strong> • Nilai:{' '}
                    <strong className="font-mono-num text-[#0f172a]">{apr.amountOrQty}</strong>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-[12px] font-bold shrink-0 ${
                    apr.status === 'MENUNGGU'
                      ? 'bg-[#fef3c7] text-[#b45309]'
                      : apr.status === 'DISETUJUI'
                      ? 'bg-[#dcfce7] text-[#166534]'
                      : 'bg-[#fee2e2] text-[#b91c1c]'
                  }`}
                >
                  {apr.status}
                </span>
              </div>

              {apr.status === 'MENUNGGU' ? (
                <div className="pt-3 border-t border-[#e2e8f0] flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={decisionReasons[apr.id] || ''}
                    onChange={(e) =>
                      setDecisionReasons({ ...decisionReasons, [apr.id]: e.target.value })
                    }
                    placeholder="Catatan / alasan keputusan (wajib jika menolak)..."
                    className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#cbd5e1] text-sm outline-none focus:border-[#166534]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onDecideApproval(
                        apr.id,
                        'DISETUJUI',
                        decisionReasons[apr.id] || 'Disetujui Supervisor'
                      )
                    }
                    className="min-h-[44px] px-5 rounded-xl bg-[#279141] hover:bg-[#166534] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Setujui</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onDecideApproval(
                        apr.id,
                        'DITOLAK',
                        decisionReasons[apr.id] || 'Ditolak oleh Supervisor'
                      )
                    }
                    className="min-h-[44px] px-5 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fecaca] text-[#b91c1c] font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Tolak</span>
                  </button>
                </div>
              ) : (
                <div className="text-[12px] text-[#475569] bg-[#f8fafc] rounded-xl px-3.5 py-2">
                  Diputuskan oleh <strong>{apr.decidedBy || session.staffName}</strong>:{' '}
                  {apr.decisionReason}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Monitoring Shift */}
      {tab === 'shift' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#0f172a]">Shift Kasir Aktif</h2>
              <span className="px-3 py-1 rounded-full bg-[#dcfce7] text-[#166534] text-[12px] font-bold">
                ONLINE
              </span>
            </div>
            <div className="space-y-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#64748b]">Kasir Bertugas</span>
                <span className="font-bold text-[#0f172a]">{session.staffName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Shift &amp; Jam Buka</span>
                <span className="font-bold text-[#0f172a]">
                  {session.shift} ({session.openedAt})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Modal Awal Laci</span>
                <span className="font-mono-num font-bold text-[#0f172a]">
                  {formatRp(session.initialCash)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Penjualan Berjalan</span>
                <span className="font-mono-num font-bold text-[#166534]">
                  {formatRp(runningSales)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-3 shadow-2xs">
            <h2 className="text-[18px] font-bold text-[#0f172a]">
              Rekap Performa Kasir &amp; Status Kas
            </h2>
            <div className="rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] p-4 text-[13px] text-[#166534] font-semibold">
              ✓ Tidak ada selisih kas mencurigakan pada shift berjalan. Total transaksi lunas:{' '}
              <span className="font-mono-num font-bold">{paidTx.length}</span> nota.
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Audit Log */}
      {tab === 'audit' && (
        <div className="bg-white rounded-2xl border border-[#e2e8f0] divide-y divide-[#e2e8f0] overflow-hidden">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-4 flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#f0fdf4] text-[#166534] font-mono-num font-bold text-[11px]">
                    {log.action}
                  </span>
                  <span className="font-bold text-[14px] text-[#0f172a]">{log.actor}</span>
                  <span className="text-[12px] text-[#64748b]">({log.role})</span>
                </div>
                <p className="text-[13px] text-[#334155] mt-1 break-words">{log.detail}</p>
              </div>
              <span className="font-mono-num text-[12px] text-[#64748b] shrink-0">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

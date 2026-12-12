import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  History,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { mockAgreementService } from '../../services/mockServices';
import { formatDate, formatDateTime } from '../../utils/format';

export const AgreementsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agreements, acceptances, currentUser, acceptAgreement } = useApp();

  const [tab, setTab] = useState<'all' | 'pending' | 'accepted' | 'history'>('all');
  const userId = currentUser?.id || 'cust-1';

  // Acceptance workflow state (NEVER preselected!)
  const [consentChecked, setConsentChecked] = useState(false);
  const [typedName, setTypedName] = useState('');
  const [reviewStep, setReviewStep] = useState(false);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const selectedAgreement = id ? agreements.find((a) => a.id === id) : null;

  const filteredAgreements = agreements.filter((a) => {
    const accepted = mockAgreementService.isAccepted(acceptances, a, userId);
    if (tab === 'pending') return a.status === 'Active' && !accepted;
    if (tab === 'accepted') return accepted;
    if (tab === 'history') return a.status !== 'Active';
    return true;
  });

  if (selectedAgreement) {
    const existingAcceptance = acceptances.find(
      (acc) =>
        acc.agreementId === selectedAgreement.id &&
        acc.version === selectedAgreement.version &&
        acc.userId === userId
    );

    const handleFinalAccept = () => {
      if (!consentChecked || !typedName.trim()) return;
      const rec = acceptAgreement(selectedAgreement.id, typedName);
      if (rec) {
        setReceiptId(rec.id);
        setReviewStep(false);
      }
    };

    const receiptRecord = receiptId
      ? acceptances.find((a) => a.id === receiptId)
      : existingAcceptance;

    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          onClick={() => {
            setConsentChecked(false);
            setTypedName('');
            setReviewStep(false);
            setReceiptId(null);
            navigate('/agreements');
          }}
          className="text-xs font-semibold text-[#168A55] hover:underline cursor-pointer"
        >
          ← Back to Agreement Centre
        </button>

        {/* Sample Legal Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <ShieldAlert className="w-5 h-5 text-[#FF9F1C] shrink-0 mt-0.5" />
          <div>
            <strong>Frontend Demo Only (Sample Agreement Content):</strong> This agreement viewer demonstrates the consent workflow for future backend integration. Frontend-only records are <strong>not</strong> legally binding electronic signatures and are not lawyer-approved legal advice.
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E4EBE6] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-display font-bold text-[#172B4D]">
                  {selectedAgreement.type}
                </h1>
                <StatusBadge status={selectedAgreement.status} />
              </div>
              <div className="text-xs text-slate-500 mt-1 space-x-3">
                <span>
                  Version: <strong>{selectedAgreement.version}</strong>
                </span>
                <span>•</span>
                <span>Effective Date: {formatDate(selectedAgreement.effectiveDate)}</span>
                <span>•</span>
                <span>Last Updated: {formatDate(selectedAgreement.lastUpdated)}</span>
              </div>
            </div>
          </div>

          {/* Full Agreement Document */}
          <div className="space-y-4">
            <p className="text-sm text-slate-600">{selectedAgreement.summary}</p>
            {selectedAgreement.sections.map((sec) => (
              <div
                key={sec.heading}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
              >
                <h3 className="font-bold text-sm text-[#172B4D]">{sec.heading}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>

          {/* Receipt or Acceptance Workflow */}
          {receiptRecord ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Demo Acceptance Receipt Recorded
              </div>
              <div className="grid sm:grid-cols-2 gap-2 text-xs text-emerald-900 pt-1">
                <div>
                  <strong>Agreement:</strong> {receiptRecord.agreementTitle}
                </div>
                <div>
                  <strong>Version:</strong> {receiptRecord.version}
                </div>
                <div>
                  <strong>Accepted By:</strong> {receiptRecord.typedConfirmationName} ({receiptRecord.userRole})
                </div>
                <div>
                  <strong>Timestamp:</strong> {formatDateTime(receiptRecord.acceptedAt)}
                </div>
                <div className="sm:col-span-2">
                  <strong>Status:</strong> {receiptRecord.consentMethod}
                </div>
              </div>
            </div>
          ) : selectedAgreement.status === 'Active' ? (
            <div className="border-t border-slate-100 pt-5 space-y-4">
              <h3 className="font-display font-bold text-base text-[#172B4D]">
                Digital Consent & Acceptance (Demo)
              </h3>

              {/* Step 4 & 5: Unchecked Consent Checkbox + Full Consent Statement */}
              <label className="flex items-start gap-3 p-4 rounded-2xl border border-[#E4EBE6] bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#168A55]"
                />
                <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {selectedAgreement.consentStatement}
                </span>
              </label>

              {/* Step 6: Typed Name Confirmation */}
              <div className="max-w-md">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Confirm by typing your full name (Demo only) *
                </label>
                <input
                  type="text"
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  placeholder={currentUser?.name || 'Enter your full name'}
                  className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
                />
              </div>

              {!reviewStep ? (
                <button
                  type="button"
                  disabled={!consentChecked || !typedName.trim()}
                  onClick={() => setReviewStep(true)}
                  className="px-6 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold cursor-pointer"
                >
                  Review & Confirm Consent
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <div className="text-xs font-bold text-[#172B4D]">
                    Final Review Before Recording Demo Consent
                  </div>
                  <p className="text-xs text-slate-600">
                    You are recording demo acceptance for <strong>{selectedAgreement.type}</strong> ({selectedAgreement.version}) as <strong>{typedName}</strong>.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setReviewStep(false)}
                      className="px-4 py-2 rounded-xl border border-[#E4EBE6] bg-white text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleFinalAccept}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Record Demo Acceptance
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-100 text-xs text-slate-600">
              This agreement version is {selectedAgreement.status} and archived for reference.
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            Agreement & Digital Consent Centre
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Review sample platform agreements, track versions, and record demo consent (prepared for future backend audit & e-signature integration).
          </p>
        </div>

        <div className="flex flex-wrap bg-white border border-[#E4EBE6] rounded-xl p-1 gap-1">
          {(
            [
              { key: 'all', label: 'All Agreements' },
              { key: 'pending', label: 'Pending' },
              { key: 'accepted', label: 'Accepted' },
              { key: 'history', label: 'History / Superseded' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === t.key ? 'bg-[#168A55] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAgreements.map((agr) => {
          const accepted = mockAgreementService.isAccepted(acceptances, agr, userId);
          return (
            <div
              key={agr.id}
              className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#168A55] flex items-center justify-center shrink-0">
                    {agr.status === 'Superseded' ? (
                      <History className="w-4 h-4 text-slate-500" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {accepted && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Accepted (Demo)
                      </span>
                    )}
                    <StatusBadge status={agr.status} />
                  </div>
                </div>
                <h2 className="font-display font-bold text-base text-[#172B4D]">{agr.type}</h2>
                <p className="text-xs text-slate-500 line-clamp-2">{agr.summary}</p>
                <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-1">
                  <Clock className="w-3 h-3" />
                  <span>
                    {agr.version} • Effective {formatDate(agr.effectiveDate)}
                  </span>
                </div>
              </div>

              <Link
                to={`/agreements/${agr.id}`}
                className="block w-full text-center py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#168A55] text-white text-xs font-semibold transition-colors"
              >
                {accepted ? 'View Accepted Agreement' : 'Open & Review Agreement'}
              </Link>
            </div>
          );
        })}
      </div>

      {/* Acceptance Audit History */}
      {acceptances.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#168A55]" /> Demo Acceptance Log
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Agreement</th>
                  <th className="px-4 py-2.5">Version</th>
                  <th className="px-4 py-2.5">Confirmed Name</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5">Timestamp (Demo)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {acceptances.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2.5 font-semibold text-[#172B4D]">{a.agreementTitle}</td>
                    <td className="px-4 py-2.5">{a.version}</td>
                    <td className="px-4 py-2.5">{a.typedConfirmationName}</td>
                    <td className="px-4 py-2.5 capitalize">{a.userRole}</td>
                    <td className="px-4 py-2.5 text-slate-500">{formatDateTime(a.acceptedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

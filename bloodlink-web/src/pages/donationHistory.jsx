import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { 
    Search, X, QrCode, ArrowRight, Printer, User, Activity, MapPin, 
    ClipboardList, Download, Camera, RefreshCcw, Droplet, Calendar,
    CheckCircle2, Clock, AlertCircle, ChevronRight, Filter, Phone, Mail, Award
} from 'lucide-react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import { donationService } from '../api/donationService';

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

/** ── UI COMPONENTS : TOAST & MODAL ───────────────────── **/
const Toast = ({ message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);
    const styles = { success: "bg-green-600", error: "bg-red-600", info: "bg-gray-900" };
    return (
        <div className={`fixed bottom-8 right-8 z-[6000] flex items-center gap-3 px-6 py-4 rounded-2xl text-white font-black text-xs shadow-2xl animate-in slide-in-from-right duration-300 ${styles[type] || styles.info}`}>
            {type === 'success' ? <CheckCircle2 size={18} /> : type === 'error' ? <AlertCircle size={18} /> : <Activity size={18} />}
            {message}
        </div>
    );
};

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmLabel = "Confirmer", variant = "danger" }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[5500] flex items-center justify-center p-6 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200 no-print">
            <div className="bg-white dark:bg-slate-900 rounded-[32px] w-full max-sm:max-w-[90%] max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${variant === 'danger' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {variant === 'danger' ? <AlertCircle size={24} /> : <CheckCircle2 size={24} />}
                </div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-xs font-bold text-gray-400 leading-relaxed mb-8">{message}</p>
                <div className="flex gap-3">
                    <button onClick={onCancel} className="flex-1 py-3.5 rounded-xl text-[10px] font-black text-gray-400 bg-gray-50 hover:bg-gray-100 transition-all uppercase tracking-widest">Annuler</button>
                    <button onClick={onConfirm} className={`flex-1 py-3.5 rounded-xl text-[10px] font-black text-white transition-all shadow-lg uppercase tracking-widest ${variant === 'danger' ? 'bg-red-600 hover:bg-red-700 shadow-red-100' : 'bg-green-600 hover:bg-green-700 shadow-green-100'}`}>
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ScannerModal = ({ isOpen, onClose, elementId, onFileScan, title = "Scan du QR Code" }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[6000] flex items-center justify-center p-4 sm:p-6 bg-gray-900/95 backdrop-blur-xl animate-in fade-in duration-300 no-print">
            <div className="bg-white dark:bg-slate-900 rounded-[40px] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col relative border border-gray-100/10">
                <button onClick={onClose} className="absolute top-6 right-6 z-50 w-12 h-12 flex items-center justify-center bg-black/50 hover:bg-red-600 text-white rounded-full backdrop-blur-md transition-all shadow-lg"><X size={24}/></button>
                <div className="p-8 pb-6 border-b border-gray-100 dark:border-slate-800 text-center relative z-10 bg-white dark:bg-slate-900">
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{title}</h3>
                    <p className="text-xs font-bold text-gray-400 mt-2">Placez le QR Code dans le cadre ci-dessous</p>
                </div>
                <div className="relative bg-black w-full flex-1 min-h-[400px]">
                    <div id={elementId} className="w-full h-full object-cover"></div>
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className="w-64 h-64 border-2 border-red-500/50 rounded-3xl relative">
                            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-red-500 rounded-tl-3xl"></div>
                            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-red-500 rounded-tr-3xl"></div>
                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-red-500 rounded-bl-3xl"></div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-red-500 rounded-br-3xl"></div>
                            <div className="absolute inset-0 bg-red-500/10 animate-pulse rounded-3xl"></div>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-gray-50 dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex justify-center">
                    <label className="w-full max-w-sm py-4 bg-gray-900 hover:bg-black transition-all text-white rounded-2xl font-black text-[11px] text-center cursor-pointer flex items-center justify-center gap-3 shadow-xl uppercase tracking-widest">
                        <Camera size={18} /> Importer une photo
                        <input type="file" accept="image/*" className="hidden" onChange={onFileScan} />
                    </label>
                </div>
            </div>
        </div>
    );
};

/** ── UTILITAIRES ─────────────────────────────────────── **/
const normalizeStatus = (raw) => {
    if (!raw) return "En attente";
    const clean = String(raw).trim().toUpperCase();
    const map = {
        "PENDING": "En attente", "COMPLETED": "Validé", "CANCELLED": "Rejeté",
        "REJECTED": "Rejeté", "VALIDATED": "Validé", "ACCEPTED": "Validé",
        "EN ATTENTE": "En attente", "VALIDÉ": "Validé", "VALIDE": "Validé",
        "REJETÉ": "Rejeté", "REJETE": "Rejeté",
    };
    return map[clean] || raw;
};

const removeAccents = (str) =>
    (str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const toISODate = (val) => {
    if (!val) return "";
    if (typeof val === 'object' && val.seconds) return new Date(val.seconds * 1000).toISOString().split('T')[0];
    if (val instanceof Date) return val.toISOString().split('T')[0];
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    const parts = str.split(/[/-]/);
    if (parts.length === 3) {
        if (parts[0].length === 4) return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
        const [d, m, y] = parts;
        return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return str;
};

/** ── COMPOSANTS ──────────────────────────────────────── **/
const StatusBadge = ({ status }) => {
    const s = normalizeStatus(status);
    const styles = {
        "Validé": "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-100 dark:border-green-800/50",
        "En attente": "bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 border-yellow-100 dark:border-yellow-800/50",
        "Rejeté": "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800/50"
    };
    const icons = {
        "Validé": <CheckCircle2 size={10} />,
        "En attente": <Clock size={10} />,
        "Rejeté": <AlertCircle size={10} />
    };
    return (
        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border flex items-center gap-1.5 ${styles[s] || "bg-gray-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"}`}>
            {icons[s]} {s}
        </span>
    );
};

const InfoRow = ({ label, value, color = "", mono = false, bold = false }) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-slate-800/50 last:border-0">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{label}</span>
        <span className={`text-xs ${bold ? 'font-black' : 'font-semibold'} ${mono ? 'font-mono text-[10px]' : ''} ${color || 'text-gray-600 dark:text-gray-400'}`}>
            {value || "—"}
        </span>
    </div>
);

// Composant Pass Imprimable (Version Portrait)
const BloodPass = ({ donation }) => {
    if (!donation) return null;
    return (
        <div id="official-blood-pass" className="official-print-section hidden bg-white p-16 text-black font-serif" style={{ width: '210mm', height: '297mm' }}>
            <div className="border border-gray-300 p-12 h-full flex flex-col justify-between">
                <div className="flex justify-between items-start border-b-2 border-black pb-8">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold uppercase tracking-tight">BloodLink Network</h1>
                        <p className="text-xs uppercase font-semibold text-gray-600">Système de Gestion des Dons de Sang</p>
                        <p className="text-[10px] text-gray-500">Document Officiel de Certification</p>
                    </div>
                    <div className="text-right space-y-1">
                        <p className="text-xs font-bold">Réf : {donation.id?.toUpperCase()}</p>
                        <p className="text-[10px] text-gray-500">Émis le : {new Date().toLocaleDateString('fr-FR')}</p>
                    </div>
                </div>
                <div className="text-center my-10"><h2 className="text-3xl font-bold underline uppercase decoration-1 underline-offset-8">Attestation de Don de Sang</h2></div>
                <div className="flex-1 space-y-8 text-justify text-sm leading-relaxed">
                    <p>Nous soussignés, <strong>{donation.hospital}</strong>, certifions par la présente que le donneur désigné ci-dessous a effectué un don de sang volontaire et bénévole au sein de notre établissement.</p>
                    <div className="bg-gray-50 p-6 border border-gray-200 space-y-3">
                        <h3 className="text-[10px] font-bold uppercase border-b border-gray-300 pb-1 mb-2">Informations du Donneur</h3>
                        <div className="grid grid-cols-2 gap-y-2"><p><strong>Nom :</strong> {donation.donor}</p><p><strong>Groupe :</strong> <span className="text-lg font-black text-red-700">{donation.bloodType}</span></p><p><strong>Tel :</strong> {donation.phone || "N/A"}</p><p><strong>Ville :</strong> {donation.city}</p></div>
                    </div>
                    <div className="space-y-3">
                        <h3 className="text-[10px] font-bold uppercase border-b border-gray-300 pb-1 mb-2">Détails de la Procédure</h3>
                        <div className="grid grid-cols-2 gap-y-2"><p><strong>Date :</strong> {donation.date}</p><p><strong>Heure :</strong> {donation.time || "--:--"}</p><p><strong>Patient :</strong> {donation.patientName || "Général"}</p><p><strong>Hôpital :</strong> {donation.hospital}</p></div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-10 border-t border-gray-300 pt-8">
                    <div className="flex flex-col items-center justify-center space-y-2"><QrCode size={70} className="text-gray-300" /><p className="text-[8px] uppercase font-bold text-gray-400">Vérification Numérique</p></div>
                    <div className="text-center space-y-4">
                        <p className="text-[10px] font-bold uppercase">Cachet et Signature</p>
                        <div className="h-20 w-full border border-gray-100 bg-gray-50/50"></div>
                        <p className="text-[9px] font-bold">Fait à {donation.city}, le {donation.date}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DonationDetails = ({ donation, onBack, notify }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const scannerRef = useRef(null);

    const handlePrint = () => { window.print(); };
    const handleDownloadPDF = () => {
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.text("BloodLink Network", 20, 30);
        doc.setFontSize(10); doc.text("Attestation Officielle de Don de Sang", 20, 37);
        doc.line(20, 42, 190, 42);
        doc.setFontSize(20); doc.text("ATTESTATION", 105, 70, { align: "center" });
        doc.setFontSize(11); doc.text(`L'établissement ${donation.hospital} certifie que le donneur ${donation.donor} a effectué un don (${donation.bloodType}) le ${donation.date}.`, 20, 90);
        doc.save(`Attestation_${donation.donor}.pdf`);
        notify("Attestation générée avec succès", "success");
    };

    const handleValidationSuccess = useCallback(async (data) => {
        try {
            if (data.donorId === donation.donorId && data.requestId === donation.requestId) {
                await donationService.validateWithQR(donation.docPath, donation.donorId);
                notify("Don validé avec succès !", "success"); 
                onBack();
            } else { notify("QR Code incorrect ou ne correspond pas au donneur.", "error"); }
        } catch (e) { notify("Erreur lors de la validation.", "error"); }
    }, [donation, onBack, notify]);

    const handleFileScan = async (e) => {
        const file = e.target.files[0]; if (!file) return;
        const html5QrCode = new Html5Qrcode("reader-hidden-detail");
        try { const result = await html5QrCode.scanFile(file, true); handleValidationSuccess(JSON.parse(result)); } catch (err) { notify("Aucun QR Code détecté sur l'image.", "error"); }
    };

    const confirmReject = async () => {
        try {
            await donationService.rejectDonation(donation.docPath);
            notify("Le don a été rejeté de manière permanente.", "error");
            onBack();
        } catch (e) { notify("Erreur lors du rejet du don.", "error"); }
    };

    useEffect(() => {
        if (isScanning) {
            const html5QrCode = new Html5Qrcode("reader-detail");
            scannerRef.current = html5QrCode;
            html5QrCode.start(
                { facingMode: "environment" },
                { fps: 10, qrbox: 250 },
                (txt) => { html5QrCode.stop().then(() => { setIsScanning(false); handleValidationSuccess(JSON.parse(txt)); }); },
                () => {}
            ).catch(err => console.error("Camera error", err));
        }
        return () => { if (scannerRef.current && scannerRef.current.isScanning) { scannerRef.current.stop(); } };
    }, [isScanning, handleValidationSuccess]);

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-xl overflow-hidden print-area-content">
            <ScannerModal isOpen={isScanning} onClose={() => setIsScanning(false)} elementId="reader-detail" onFileScan={handleFileScan} title="Valider le Donneur" />
            <ConfirmModal isOpen={showRejectModal} title="Rejeter ce don ?" message="Cette action est irréversible et invalidera la procédure pour ce donneur." onConfirm={confirmReject} onCancel={() => setShowRejectModal(false)} confirmLabel="Rejeter" variant="danger" />
            <div id="reader-hidden-detail" style={{ display: 'none' }}></div>
            <div className="p-5 border-b dark:border-slate-800 flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/20 no-print">
                <button onClick={onBack} className="text-[11px] font-black text-gray-400 hover:text-red-600 flex items-center gap-2 transition-all"><ChevronRight size={16} className="rotate-180" /> RETOUR</button>
                <div className="flex items-center gap-2">
                    <StatusBadge status={donation.status} />
                </div>
            </div>
            <div className="p-8 no-print flex flex-col gap-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-red-600"><User size={14} /><h4 className="text-[10px] font-black uppercase tracking-widest">Le Donneur</h4></div>
                        <div className="bg-gray-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-gray-100 dark:border-slate-800/50">
                            <div className="text-lg font-black dark:text-white mb-4">{donation.donor}</div>
                            <InfoRow label="Groupe" value={donation.bloodType} color="text-red-600 font-black" />
                            <InfoRow label="Ville" value={donation.city} /><InfoRow label="Téléphone" value={donation.phone} />
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-gray-400"><ClipboardList size={14} /><h4 className="text-[10px] font-black uppercase tracking-widest">La Demande</h4></div>
                        <div className="bg-gray-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-gray-100 dark:border-slate-800/50"><InfoRow label="Patient" value={donation.patientName} bold /><InfoRow label="Urgence" value={donation.urgency} /><InfoRow label="Hôpital" value={donation.hospital} /></div>
                    </div>
                </div>

                {/* Boutons d'action en bas */}
                <div className="pt-6 border-t border-gray-100 dark:border-slate-800 flex justify-end w-full">
                    {normalizeStatus(donation.status) === "En attente" ? (
                        <div className="flex flex-wrap items-center justify-end gap-3 w-full sm:w-auto">
                            <button onClick={() => setIsScanning(true)} className="px-6 py-2.5 bg-gray-900 hover:bg-black transition-all text-white rounded-xl text-[11px] font-black shadow-md flex items-center gap-2">
                                <QrCode size={16} /> SCANNER QR
                            </button>
                            <label className="px-6 py-2.5 bg-white hover:bg-gray-50 dark:bg-slate-800 dark:hover:bg-slate-700 transition-all border border-gray-100 dark:border-slate-700 text-gray-900 dark:text-white rounded-xl text-[11px] font-black flex items-center gap-2 cursor-pointer shadow-sm">
                                <Camera size={16}/> IMPORTER PHOTO
                                <input type="file" accept="image/*" className="hidden" onChange={handleFileScan} />
                            </label>
                            <button onClick={() => setShowRejectModal(true)} className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white transition-all rounded-xl text-[11px] font-black uppercase shadow-md flex items-center gap-2">
                                <X size={16} /> REJETER
                            </button>
                        </div>
                    ) : normalizeStatus(donation.status) === "Validé" ? (
                        <div className="flex flex-wrap items-center justify-end gap-3 w-full sm:w-auto">
                            <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 px-6 py-2.5 rounded-xl text-[11px] font-black hover:bg-gray-50 dark:hover:bg-slate-700 transition-all shadow-sm"><Download size={14}/> PDF</button>
                            <button onClick={handlePrint} className="flex items-center gap-2 bg-gray-900 dark:bg-slate-700 text-white px-6 py-2.5 rounded-xl text-[11px] font-black hover:bg-black dark:hover:bg-slate-600 transition-all shadow-md dark:shadow-none"><Printer size={14}/> IMPRIMER</button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-end w-full sm:w-auto">
                            <span className="text-[11px] font-black text-red-600 uppercase flex items-center gap-2 px-6 py-2.5 bg-red-50 rounded-xl border border-red-100">
                                <X size={14} className="text-red-500" /> Ce don a été rejeté
                            </span>
                        </div>
                    )}
                </div>
            </div>
            <BloodPass donation={donation} />
        </div>
    );
};

const DonationHistory = () => {
    const [rawDonations, setRawDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [bloodFilter, setBloodFilter] = useState([]);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [activeDonation, setActiveDonation] = useState(null);
    const [globalScanner, setGlobalScanner] = useState(false);
    const [notification, setNotification] = useState(null);
    const globalScannerRef = useRef(null);

    const notify = useCallback((message, type = "success") => setNotification({ message, type }), []);

    const refreshData = useCallback(() => {
        setLoading(true);
        const unsubscribe = donationService.subscribeToDonations(data => { setRawDonations([...data]); setLoading(false); });
        return unsubscribe;
    }, []);

    useEffect(() => { const unsubscribe = refreshData(); return () => unsubscribe(); }, [refreshData]);

    const processedDonations = useMemo(() => {
        return rawDonations.filter(d => {
            if (statusFilter && normalizeStatus(d.status) !== statusFilter) return false;
            if (bloodFilter.length > 0 && !bloodFilter.includes(d.bloodType)) return false;
            const dateISO = toISODate(d.rawDate || d.date);
            if (startDate && dateISO < startDate) return false; if (endDate && dateISO > endDate) return false;
            if (searchTerm) { const s = `${d.donor} ${d.hospital} ${d.patientName}`.toLowerCase(); if (!s.includes(searchTerm.toLowerCase())) return false; }
            return true;
        }).sort((a, b) => (b.rawDate?.seconds || 0) - (a.rawDate?.seconds || 0));
    }, [rawDonations, searchTerm, statusFilter, bloodFilter, startDate, endDate]);

    const handleGlobalScan = useCallback(async (txt) => {
        try {
            const data = JSON.parse(txt); const target = rawDonations.find(d => d.donorId === data.donorId && d.requestId === data.requestId);
            if (target) { await donationService.validateWithQR(target.docPath, target.donorId); notify(`Don validé avec succès !`, "success"); setGlobalScanner(false); } else notify("QR Code inconnu ou invalide.", "error");
        } catch (e) { notify("Format de QR Code invalide.", "error"); }
    }, [rawDonations, notify]);

    const handleGlobalFileScan = async (e) => {
        const file = e.target.files[0]; if (!file) return;
        const html5QrCode = new Html5Qrcode("global-reader-hidden");
        try { const result = await html5QrCode.scanFile(file, true); handleGlobalScan(result); } catch (err) { notify("Aucun QR Code détecté sur l'image.", "error"); }
    };

    const handleExportExcel = () => {
        const dataToExport = processedDonations.map(don => ({ "Donneur": don.donor, "Groupe": don.bloodType, "Hôpital": don.hospital, "Date": don.date, "Statut": normalizeStatus(don.status), "Patient": don.patientName }));
        const ws = XLSX.utils.json_to_sheet(dataToExport); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Dons"); XLSX.writeFile(wb, "Export_Dons.xlsx");
        notify("Fichier Excel généré avec succès.", "success");
    };

    useEffect(() => {
        if (globalScanner) {
            const html5QrCode = new Html5Qrcode("global-reader");
            globalScannerRef.current = html5QrCode;
            html5QrCode.start(
                { facingMode: "environment" },
                { fps: 15, qrbox: 250 },
                (txt) => { html5QrCode.stop().then(() => { setGlobalScanner(false); handleGlobalScan(txt); }); },
                () => {}
            ).catch(err => console.error("Camera error", err));
        }
        return () => { if (globalScannerRef.current && globalScannerRef.current.isScanning) { globalScannerRef.current.stop(); } };
    }, [globalScanner, handleGlobalScan]);

    if (loading) return <div className="flex items-center justify-center min-h-screen font-black text-red-600">CHARGEMENT...</div>;

    return (
        <div className="p-4 md:p-6 bg-gray-50 dark:bg-slate-950 min-h-screen font-sans transition-all duration-300 print:bg-white print:p-0">
            {notification && <Toast {...notification} onClose={() => setNotification(null)} />}
            <div id="global-reader-hidden" style={{ display: 'none' }}></div>
            <div className="max-w-6xl mx-auto print:max-w-full">
                {!activeDonation ? (
                    <div className="no-print">
                        <div className="mb-8 flex justify-between items-center">
                            <div><h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3"><Activity size={20} className="text-red-600" /> Historique des Dons</h1></div>
                            <div className="flex gap-2">
                                <button onClick={handleExportExcel} className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black shadow-lg flex items-center gap-2 hover:bg-black transition-all"><Download size={16}/> EXPORTER</button>
                                <button onClick={() => setGlobalScanner(true)} className="bg-red-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black shadow-lg flex items-center gap-2 hover:bg-red-700 transition-all"><QrCode size={16}/> SCANNER</button>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800/50 mb-6 shadow-sm space-y-6">
                            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Chercher un donneur..." className="w-full px-6 py-3 rounded-2xl bg-gray-50 dark:bg-slate-950 border-none outline-none dark:text-white font-bold text-sm shadow-inner transition-all focus:ring-2 focus:ring-red-100" />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="flex flex-wrap gap-1.5">{["", "En attente", "Validé", "Rejeté"].map(s => (<button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-xl text-[9px] font-black transition-all ${statusFilter === s ? 'bg-red-600 text-white shadow-md' : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700'}`}>{s || "TOUS"}</button>))}</div>
                                <div className="flex flex-wrap gap-1">{BLOOD_TYPES.map(type => (<button key={type} onClick={() => setBloodFilter(p => p.includes(type) ? p.filter(t => t !== type) : [...p, type])} className={`w-8 h-8 rounded-lg text-[9px] font-black border transition-all ${bloodFilter.includes(type) ? 'bg-gray-900 dark:bg-red-600 text-white shadow-md dark:border-red-600' : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 text-gray-400 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>{type}</button>))}</div>
                                <div className="flex gap-2"><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-900 text-[10px] font-bold dark:text-white border-none outline-none focus:ring-2 focus:ring-red-100 transition-all" /><input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-900 text-[10px] font-bold dark:text-white border-none outline-none focus:ring-2 focus:ring-red-100 transition-all" /></div>
                            </div>
                        </div>

                        <div className="flex justify-end mb-4 px-2">
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm">
                                <Search size={16} className="text-red-600 dark:text-red-400" strokeWidth={2.5} />
                                <span className="text-xs md:text-sm font-black text-red-600 dark:text-red-400 tracking-wide">
                                    {processedDonations.length} {processedDonations.length > 1 ? 'RÉSULTATS TROUVÉS' : 'RÉSULTAT TROUVÉ'}
                                </span>
                            </div>
                        </div>

                        <div key={`${searchTerm}-${statusFilter}-${bloodFilter.join('')}-${startDate}-${endDate}`} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm">
                            <table className="w-full text-left text-[11px]">
                                <thead className="bg-gray-50/50 dark:bg-slate-800/50 font-black text-gray-400 dark:text-slate-500 uppercase border-b dark:border-slate-800"><tr className="border-b dark:border-slate-800"><th className="px-6 py-4">Donneur</th><th className="px-4 py-4">Hôpital</th><th className="px-4 py-4">Date</th><th className="px-4 py-4">Statut</th><th className="px-6 py-4 text-right"></th></tr></thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">{processedDonations.map((don) => (
                                    <tr key={don.id} className="hover:bg-red-50/10 dark:hover:bg-slate-800/50 transition-all cursor-pointer" onClick={() => setActiveDonation(don)}><td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white font-black">{don.bloodType}</div><div className="font-bold dark:text-white">{don.donor}</div></div></td><td className="px-4 py-4 font-bold dark:text-white">{don.hospital}</td><td className="px-4 py-4 font-bold text-gray-400 dark:text-slate-400">{don.date}</td><td className="px-4 py-4"><StatusBadge status={don.status} /></td><td className="px-6 py-4 text-right text-gray-300 dark:text-slate-600"><ChevronRight size={16}/></td></tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </div>
                ) : <DonationDetails donation={activeDonation} onBack={() => setActiveDonation(null)} notify={notify} />}
            </div>
            <ScannerModal isOpen={globalScanner} onClose={() => setGlobalScanner(false)} elementId="global-reader" onFileScan={handleGlobalFileScan} title="Scan Global" />
            <style jsx global>{`
                @media print {
                    @page { size: A4 portrait; margin: 0; }
                    body { background: white !important; }
                    .no-print { display: none !important; }
                    .official-print-section { display: block !important; visibility: visible !important; position: fixed !important; left: 0 !important; top: 0 !important; width: 210mm !important; height: 297mm !important; margin: 0 !important; padding: 0 !important; z-index: 9999999 !important; background: white !important; }
                }
                .official-print-section { display: none; }
            `}</style>
        </div>
    );
};

export default DonationHistory;
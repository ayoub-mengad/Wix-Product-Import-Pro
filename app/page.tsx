"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CsvUploader } from "@/components/CsvUploader";
import { CsvPreview } from "@/components/CsvPreview";
import { ColumnMapper } from "@/components/ColumnMapper";
import { ImportProgress } from "@/components/ImportProgress";
import { ImportLog } from "@/components/ImportLog";
import { ImportSummary } from "@/components/ImportSummary";
import { useImport } from "@/hooks/useImport";
import { groupCsvRows } from "@/lib/csv-grouper";
import type { CsvRow, FieldMapping, ProductGroup, WixConfig } from "@/lib/types";

const DEFAULT_CONFIG: WixConfig = {
  apiKey: "",
  accountId: "",
  siteId: "",
  requestDelay: 300,
};

const loadConfig = (): WixConfig => {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const stored = localStorage.getItem("wix-config");
    return stored ? { ...DEFAULT_CONFIG, ...JSON.parse(stored) } : DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
};

const isConfigComplete = (config: WixConfig) =>
  Boolean(config.apiKey && config.accountId && config.siteId);

export default function HomePage() {
  const [csvRows, setCsvRows] = useState<CsvRow[]>([]);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [productGroups, setProductGroups] = useState<ProductGroup[]>([]);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [config, setConfig] = useState<WixConfig>(DEFAULT_CONFIG);

  const { importState, progress, logs, summary, startImport, cancelImport, resetImport } =
    useImport();

  useEffect(() => {
    setConfig(loadConfig());
  }, []);

  const handleParsed = useCallback(
    (rows: CsvRow[], headers: string[]) => {
      setCsvRows(rows);
      setCsvHeaders(headers);

      const hasFieldType = headers.some(
        (h) => h.toLowerCase() === "fieldtype"
      );
      if (hasFieldType) {
        setProductGroups(groupCsvRows(rows));
      } else {
        const groups: ProductGroup[] = rows.map((row, i) => ({
          handle: String(i),
          productRow: row,
          variantRows: [],
          mediaRows: [],
        }));
        setProductGroups(groups);
      }

      resetImport();
    },
    [resetImport]
  );

  const handleStartImport = useCallback(() => {
    if (!productGroups.length || importState === "running") return;
    startImport(productGroups, mapping, config);
  }, [productGroups, mapping, config, importState, startImport]);

  const handleReset = useCallback(() => {
    setCsvRows([]);
    setCsvHeaders([]);
    setProductGroups([]);
    setMapping({});
    resetImport();
  }, [resetImport]);

  const canStart =
    productGroups.length > 0 &&
    mapping.name &&
    mapping.price &&
    isConfigComplete(config) &&
    importState !== "running";

  const isRunning = importState === "running";
  const isDone = importState === "done" || importState === "cancelled";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Import de produits CSV</h1>
        <p className="text-slate-500 mt-1">
          Importez vos produits depuis un fichier CSV vers votre boutique Wix Stores.
        </p>
      </div>

      {!isConfigComplete(config) && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3"
        >
          <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-800">Configuration Wix incomplète</p>
            <p className="text-sm text-amber-700 mt-0.5">
              Configurez votre API Key, Account ID et Site ID dans les{" "}
              <Link href="/settings" className="underline font-medium hover:text-amber-900">
                Paramètres
              </Link>{" "}
              avant de lancer l&apos;import.
            </p>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
          <h2 className="text-lg font-semibold text-slate-800">Importer un fichier CSV</h2>
        </div>
        <CsvUploader onParsed={handleParsed} />
      </section>

      {csvHeaders.length > 0 && (
        <>
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
              <h2 className="text-lg font-semibold text-slate-800">Aperçu des données</h2>
            </div>
            <CsvPreview groups={productGroups} headers={csvHeaders} rawRows={csvRows} />
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
              <h2 className="text-lg font-semibold text-slate-800">Correspondance des colonnes</h2>
            </div>
            <ColumnMapper
              csvHeaders={csvHeaders}
              mapping={mapping}
              onMappingChange={setMapping}
            />
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">4</span>
              <h2 className="text-lg font-semibold text-slate-800">Lancer l&apos;import</h2>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {!isRunning && !isDone && (
                <button
                  type="button"
                  onClick={handleStartImport}
                  disabled={!canStart}
                  aria-label="Lancer l'import des produits"
                  className={[
                    "inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200",
                    canStart
                      ? "bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-sm"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed",
                  ].join(" ")}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Lancer l&apos;import ({productGroups.length} produit{productGroups.length > 1 ? "s" : ""})
                </button>
              )}

              {isRunning && (
                <button
                  type="button"
                  onClick={cancelImport}
                  aria-label="Annuler l'import en cours"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Annuler l&apos;import
                </button>
              )}

              {isDone && (
                <>
                  <button
                    type="button"
                    onClick={handleStartImport}
                    disabled={!canStart}
                    aria-label="Relancer l'import"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Relancer
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Recommencer avec un nouveau fichier"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Nouveau fichier
                  </button>
                </>
              )}

              {!canStart && !isRunning && !isDone && productGroups.length > 0 && (
                <p className="text-sm text-slate-500">
                  {!mapping.name || !mapping.price
                    ? "Mappez les champs requis (Nom, Prix) pour continuer."
                    : "Configurez vos identifiants Wix dans les Paramètres."}
                </p>
              )}
            </div>

            {(isRunning || isDone) && (
              <div className="space-y-6">
                <ImportProgress
                  current={progress}
                  total={productGroups.length}
                  state={importState}
                />
                <ImportLog entries={logs} />
                {isDone && <ImportSummary summary={summary} />}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

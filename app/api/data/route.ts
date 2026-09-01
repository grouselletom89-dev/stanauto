import { NextResponse } from "next/server";
import snapshot from "@/lib/snapshot.json";
import { parseWorkbook, type WorkbookMatrices } from "@/lib/sheet-parser";
import type { SiteData } from "@/lib/types";

export const dynamic = "force-dynamic";

const CORE_RANGES: Array<[string, string]> = [
  ["Comptabilité", "A1:K200"],
  ["Magasin", "A1:O500"],
  ["Fiche des Achats", "A1:I500"],
  ["Stock", "A1:N300"],
  ["Fiche des Ventes", "A1:M500"],
  ["Fiche tombola", "A1:M300"],
  ["Dépot vente", "A1:L300"],
  ["Blacklist", "A1:H300"],
];

function quotedRange(sheet: string, range: string) {
  return `'${sheet.replace(/'/g, "''")}'!${range}`;
}

async function googleData(sheetId: string, apiKey: string): Promise<SiteData> {
  const metadataUrl = new URL(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}`);
  metadataUrl.searchParams.set("key", apiKey);
  metadataUrl.searchParams.set("fields", "sheets.properties.title");

  const metadataResponse = await fetch(metadataUrl, { next: { revalidate: 30 } });
  if (!metadataResponse.ok) throw new Error(`Métadonnées Google Sheets: ${metadataResponse.status}`);
  const metadata = await metadataResponse.json() as { sheets?: Array<{ properties?: { title?: string } }> };

  const coreNames = new Set(CORE_RANGES.map(([name]) => name));
  const employeeSheets = (metadata.sheets ?? [])
    .map((item) => item.properties?.title ?? "")
    .filter((title) => title && title.includes("|") && !coreNames.has(title));

  const requested = [
    ...CORE_RANGES,
    ...employeeSheets.map((name) => [name, "A1:M300"] as [string, string]),
  ];

  const valuesUrl = new URL(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values:batchGet`);
  valuesUrl.searchParams.set("key", apiKey);
  valuesUrl.searchParams.set("valueRenderOption", "UNFORMATTED_VALUE");
  valuesUrl.searchParams.set("dateTimeRenderOption", "SERIAL_NUMBER");
  requested.forEach(([name, range]) => valuesUrl.searchParams.append("ranges", quotedRange(name, range)));

  const valuesResponse = await fetch(valuesUrl, { next: { revalidate: 30 } });
  if (!valuesResponse.ok) throw new Error(`Lecture Google Sheets: ${valuesResponse.status}`);
  const payload = await valuesResponse.json() as { valueRanges?: Array<{ values?: Array<Array<string | number | boolean>> }> };

  const matrices: WorkbookMatrices = {};
  requested.forEach(([name], index) => {
    matrices[name] = payload.valueRanges?.[index]?.values ?? [];
  });

  return parseWorkbook(matrices);
}

export async function GET() {
  const sheetId = process.env.GOOGLE_SHEETS_ID?.trim();
  const apiKey = process.env.GOOGLE_SHEETS_API_KEY?.trim();
  const fallback = snapshot as SiteData;

  if (!sheetId || !apiKey) {
    return NextResponse.json({
      ...fallback,
      meta: {
        ...fallback.meta,
        source: "snapshot",
        sourceLabel: "Instantané Excel — Google Sheets à configurer",
        sheetConfigured: false,
      },
    });
  }

  try {
    return NextResponse.json(await googleData(sheetId, apiKey));
  } catch (error) {
    return NextResponse.json({
      ...fallback,
      meta: {
        ...fallback.meta,
        source: "fallback",
        sourceLabel: "Instantané Excel — Google Sheets indisponible",
        sheetConfigured: true,
        warning: error instanceof Error ? error.message : "Erreur Google Sheets inconnue",
      },
    });
  }
}

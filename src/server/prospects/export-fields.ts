import { formatCell, type BaseColumn } from "@/lib/prospect-columns";

/**
 * How a column goes out in exports (CSV and the tools a table is exported
 * to). Most columns go out as they are shown; a few are reshaped to fit the
 * fields of the ERP the exports are imported into (Odoo): the stock as a
 * range, and the dealer type split into the kind of professional and the
 * kind of vehicles it sells. The labels must match the Odoo selection
 * options exactly.
 */
export type ExportField = { name: string; value: (raw: unknown) => string };

/** Stock ranges, as Odoo's selection names them; `max` is inclusive. */
export const STOCK_RANGES: { max: number; label: string }[] = [
  { max: 20, label: "Menos de 20" },
  { max: 50, label: "De 21 a 50" },
  { max: 100, label: "De 51 a 100" },
  { max: 200, label: "De 101 a 200" },
  { max: 500, label: "De 201 a 500" },
  { max: 1000, label: "De 501 a 1.000" },
  { max: Number.POSITIVE_INFINITY, label: "Más de 1.000" },
];

export const PROFESSIONAL_TYPES = {
  official: "Concesionario oficial",
  usedDealer: "Compraventa",
} as const;

/** Vehicle kinds in Odoo, in order of preference when a dealer sells several. */
export const VEHICLE_TYPES = [
  { label: "Coches", match: /^coche/i },
  { label: "Motos", match: /^moto/i },
  { label: "Caravanas", match: /^caravana/i },
  { label: "Camiones", match: /^cami[oó]n/i },
] as const;

export function stockRange(raw: unknown): string {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (raw === null || raw === undefined || raw === "" || !Number.isFinite(n)) return "";
  return STOCK_RANGES.find((r) => n <= r.max)?.label ?? "";
}

function choices(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string" && raw.trim()) return raw.split(",").map((s) => s.trim());
  return [];
}

/** «Coches Nuevos», «Motos Ocasión»… → official dealer if it sells anything new, else a used-car dealer. */
export function professionalType(raw: unknown): string {
  const picked = choices(raw);
  if (!picked.length) return "";
  return picked.some((o) => /nuev/i.test(o)) ? PROFESSIONAL_TYPES.official : PROFESSIONAL_TYPES.usedDealer;
}

/** The main kind of vehicle it sells (Odoo takes one). */
export function vehicleType(raw: unknown): string {
  const picked = choices(raw);
  return VEHICLE_TYPES.find((v) => picked.some((o) => v.match.test(o)))?.label ?? "";
}

/** The fields a column becomes in an export. */
export function exportFields(column: BaseColumn): ExportField[] {
  if (column.id === "stock" && column.type === "number") {
    return [{ name: column.name, value: stockRange }];
  }
  if (column.id === "tipo_de_concesionario" && (column.type === "multi" || column.type === "select")) {
    return [
      { name: "Tipo de profesional", value: professionalType },
      { name: "Tipo de vehículo", value: vehicleType },
    ];
  }
  return [{ name: column.name, value: (raw) => formatCell(column, raw) }];
}

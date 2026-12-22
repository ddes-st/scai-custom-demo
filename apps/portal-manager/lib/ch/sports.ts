/** The industry model the deployment was given (PORTAL_MODEL); [] when there is none. */
export interface ModelField { name: string; edge: string; type: string; label: string; multilanguage?: boolean }
export interface ModelRelation { name: string; edge: string; target: string; role: string; cardinality: string; label: string }
export interface ModelDefinition { definition: string; type: string; label: string; taxonomy: boolean; count: number; fields: ModelField[]; relations: ModelRelation[] }

export function portalModel(): ModelDefinition[] {
  try {
    const raw = JSON.parse(process.env.PORTAL_MODEL || "[]");
    return (Array.isArray(raw) ? raw : []).filter((d: any) => d && typeof d.type === "string" && /^\w+$/.test(d.type) && Array.isArray(d.fields)).map((d: any) => ({
      definition: String(d.definition ?? d.type), type: String(d.type), label: String(d.label ?? ""), taxonomy: !!d.taxonomy, count: Number(d.count) || 0,
      fields: (d.fields as any[]).filter((f) => f && /^\w+$/.test(String(f.edge ?? ""))).map((f) => ({ name: String(f.name ?? f.edge), edge: String(f.edge), type: String(f.type ?? ""), label: String(f.label ?? ""), multilanguage: !!f.multilanguage })),
      relations: (Array.isArray(d.relations) ? d.relations : []).filter((r: any) => r && /^\w+$/.test(String(r.edge ?? ""))).map((r: any) => ({ name: String(r.name ?? r.edge), edge: String(r.edge), target: String(r.target ?? ""), role: String(r.role ?? ""), cardinality: String(r.cardinality ?? ""), label: String(r.label ?? "") })),
    }));
  } catch {
    return [];
  }
}

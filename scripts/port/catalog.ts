/**
 * Catalog of Claude skills and agents per plugin, used to rewrite qualified
 * references (`fuse-<plugin>:<name>`) the way the Codex port writes them.
 */

export interface PluginCatalogEntry {
	dir: string;
	skills: Set<string>;
	agents: Set<string>;
}

/** Keyed by the Claude manifest name (`fuse-ai-pilot`). */
export type Catalog = Map<string, PluginCatalogEntry>;

/**
 * Build the catalog from repo-relative paths (`plugins/<dir>/...`).
 * @param paths - every file path of the Claude tree
 * @param manifestNames - plugin folder -> manifest `name`
 */
export function buildCatalog(paths: string[], manifestNames: Record<string, string>): Catalog {
	const catalog: Catalog = new Map();
	const byDir = new Map<string, PluginCatalogEntry>();
	for (const [dir, name] of Object.entries(manifestNames)) {
		const entry: PluginCatalogEntry = { dir, skills: new Set(), agents: new Set() };
		catalog.set(name, entry);
		byDir.set(dir, entry);
	}
	for (const path of paths) {
		const m = path.match(/^plugins\/([^/]+)\/(skills|agents)\/([^/]+?)(?:\/SKILL\.md|\.md)$/);
		const entry = m ? byDir.get(m[1] ?? "") : undefined;
		if (!m || !entry) continue;
		(m[2] === "skills" ? entry.skills : entry.agents).add(m[3] ?? "");
	}
	return catalog;
}

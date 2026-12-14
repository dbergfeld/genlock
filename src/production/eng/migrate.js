// Engineering layer migration. Additive and idempotent: adds file.engineering when it is
// missing and reports what the show already contains. It never creates, renames or
// renumbers devices, ports, cables, racks or looms; ports for devices that have none are
// only created when someone asks (rack wiring: "Create ports from definition").
import { ENG_SCHEMA, emptyEngineering, vals, now, cableKind } from './model.js';
import { countDevicesWithoutPorts } from './ports.js';

export const needsEngMigration = (file) => !file?.engineering || (file.engineering.schemaVersion ?? 0) < ENG_SCHEMA;

export function report(file) {
  const cables = vals(file.cables);
  return {
    devices: vals(file.devices).length,
    ports: vals(file.ports).length,
    devicesWithoutPorts: countDevicesWithoutPorts(file).length,
    cables: cables.length,
    internal: cables.filter((c) => cableKind(file, c).kind === 'internal').length,
    external: cables.filter((c) => cableKind(file, c).kind === 'external').length,
    racks: vals(file.racks).length,
    patchPanels: vals(file.patchPanels).length,
    looms: vals(file.looms).length,
    cases: (file.truck?.cases ?? []).length,
  };
}

/** Returns a new file object (shallow) with the engineering block; input is not mutated. */
export function migrateEng(file) {
  if (!needsEngMigration(file)) return file;
  const e = { ...emptyEngineering(), ...(file.engineering ?? {}), schemaVersion: ENG_SCHEMA };
  e.migration = { at: now(), from: file.engineering?.schemaVersion ?? 0, report: report(file) };
  return { ...file, engineering: e };
}

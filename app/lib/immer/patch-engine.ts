import { applyPatches, enablePatches, produceWithPatches, type Draft } from "immer";

import baselineDataRaw from "./test-data.json";
import type { JsonObject, PatchRecord } from "./types";

enablePatches();

const BASELINE_DATA = baselineDataRaw as unknown as JsonObject;

let sequence = 0;

function nextSequence(): number {
  sequence += 1;
  return sequence;
}

function deepClone<T>(value: T): T {
  return structuredClone(value);
}

export function getBaselineData(): JsonObject {
  return deepClone(BASELINE_DATA);
}

export function createPatchRecord(
  currentState: JsonObject,
  userId: string,
  label: string,
  recipe: (draft: Draft<JsonObject>) => void,
): { nextState: JsonObject; record: PatchRecord } {
  const [nextState, patches, inversePatches] = produceWithPatches(currentState, recipe);
  const seq = nextSequence();

  const record: PatchRecord = {
    id: `${userId}-${seq}`,
    userId,
    baseVersion: 1,
    sequence: seq,
    label,
    createdAtIso: new Date().toISOString(),
    patches,
    inversePatches,
  };

  return {
    nextState: deepClone(nextState),
    record,
  };
}

export function applyRecordList(baseState: JsonObject, records: PatchRecord[]): JsonObject {
  const ordered = [...records].sort((a, b) => a.sequence - b.sequence);
  return ordered.reduce<JsonObject>((state, item) => {
    return applyPatches(state, item.patches) as JsonObject;
  }, deepClone(baseState));
}

export function rollbackLast(baseState: JsonObject, records: PatchRecord[]): JsonObject {
  if (records.length === 0) {
    return deepClone(baseState);
  }

  const ordered = [...records].sort((a, b) => a.sequence - b.sequence);
  const withoutLast = ordered.slice(0, -1);
  return applyRecordList(baseState, withoutLast);
}

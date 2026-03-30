import type { Patch } from "immer";

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonArray | undefined;
export interface JsonObject {
  [key: string]: JsonValue;
}
export type JsonArray = JsonValue[];

export interface PatchRecord {
  id: string;
  userId: string;
  baseVersion: number;
  sequence: number;
  label: string;
  createdAtIso: string;
  patches: Patch[];
  inversePatches: Patch[];
}

export interface StoreResult {
  records: PatchRecord[];
  rebuiltState: JsonObject;
}

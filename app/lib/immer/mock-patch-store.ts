import { applyRecordList, getBaselineData } from "./patch-engine";
import type { JsonObject, PatchRecord, StoreResult } from "./types";

class MockPatchStore {
  private byUser = new Map<string, PatchRecord[]>();

  save(record: PatchRecord): void {
    const existing = this.byUser.get(record.userId) ?? [];
    this.byUser.set(record.userId, [...existing, record]);
  }

  list(userId: string): PatchRecord[] {
    const records = this.byUser.get(userId) ?? [];
    return [...records].sort((a, b) => a.sequence - b.sequence);
  }

  clearUser(userId: string): void {
    this.byUser.delete(userId);
  }

  clearAll(): void {
    this.byUser.clear();
  }

  rebuild(userId: string): StoreResult {
    const base = getBaselineData();
    const records = this.list(userId);
    const rebuiltState = applyRecordList(base, records);

    return { records, rebuiltState };
  }

  allUserIds(): string[] {
    return [...this.byUser.keys()].sort();
  }

  snapshot(): Record<string, PatchRecord[]> {
    const out: Record<string, PatchRecord[]> = {};

    for (const [userId, records] of this.byUser.entries()) {
      out[userId] = [...records].sort((a, b) => a.sequence - b.sequence);
    }

    return out;
  }
}

export const mockPatchStore = new MockPatchStore();

export function getUserState(userId: string): JsonObject {
  return mockPatchStore.rebuild(userId).rebuiltState;
}

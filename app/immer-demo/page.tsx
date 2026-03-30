"use client";

import { useMemo, useState } from "react";

import { createPatchRecord, getBaselineData } from "@/app/lib/immer/patch-engine";
import { mockPatchStore } from "@/app/lib/immer/mock-patch-store";
import type { JsonObject, JsonValue, PatchRecord } from "@/app/lib/immer/types";

type Scenario = {
  key: string;
  label: string;
  run: (state: JsonObject, userId: string) => { nextState: JsonObject; record: PatchRecord };
};

const DEFAULT_USERS = ["user-a", "user-b", "user-c"];

function asObject(value: JsonValue): JsonObject {
  if (value === null || Array.isArray(value) || typeof value !== "object") {
    throw new Error("Expected object in fixture path.");
  }

  return value as JsonObject;
}

function asArray(value: JsonValue): JsonValue[] {
  if (!Array.isArray(value)) {
    throw new Error("Expected array in fixture path.");
  }

  return value;
}

const scenarios: Scenario[] = [
  {
    key: "leaf-update",
    label: "Leaf update (user profile + meta)",
    run: (state, userId) =>
      createPatchRecord(state, userId, "leaf-update", (draft) => {
        const root = asObject(draft as JsonValue);
        const users = asArray(root.users);
        const firstUser = asObject(users[0]);
        const profile = asObject(firstUser.profile);
        const preferences = asObject(profile.preferences);
        const meta = asObject(root.meta);

        profile.firstName = `${profile.firstName}-patched`;
        preferences.language = "en-GB";
        meta.name = `Immer Validation Fixture (${userId})`;
      }),
  },
  {
    key: "deep-object",
    label: "Deep object update (notifications + flags)",
    run: (state, userId) =>
      createPatchRecord(state, userId, "deep-object", (draft) => {
        const root = asObject(draft as JsonValue);
        const settings = asObject(root.settings);
        const notifications = asObject(settings.notifications);
        const email = asObject(notifications.email);
        const emailChannels = asArray(email.channels);
        const featureFlags = asObject(settings.featureFlags);
        const beta = asObject(featureFlags.beta);

        if (!emailChannels.includes("digest-weekly")) {
          emailChannels.push("digest-weekly");
        }

        beta.autoTagging = true;
        beta.smartRouting = true;
      }),
  },
  {
    key: "array-structure",
    label: "Array structure edits (insert/remove/reorder)",
    run: (state, userId) =>
      createPatchRecord(state, userId, "array-structure", (draft) => {
        const root = asObject(draft as JsonValue);
        const content = asObject(root.content);
        const pages = asArray(content.pages);
        const homePage = asObject(pages[0]);
        const blocks = asArray(homePage.blocks);
        const matrix = asArray(root.matrix);

        blocks.unshift({
          kind: "notice",
          text: `Personalized notice for ${userId}`,
          style: { align: "left" },
        });

        if (blocks.length > 3) {
          blocks.pop();
        }

        matrix.reverse();
      }),
  },
  {
    key: "key-add-remove",
    label: "Object key add/remove",
    run: (state, userId) =>
      createPatchRecord(state, userId, "key-add-remove", (draft) => {
        const root = asObject(draft as JsonValue);
        const settings = asObject(root.settings);
        const featureFlags = asObject(settings.featureFlags);
        const beta = asObject(featureFlags.beta);
        const dynamicKey = `userFlag_${userId}`;

        beta[dynamicKey] = true;
        delete beta.smartRouting;
      }),
  },
  {
    key: "mixed-nesting",
    label: "Mixed nesting update (arrays + deep objects)",
    run: (state, userId) =>
      createPatchRecord(state, userId, "mixed-nesting", (draft) => {
        const root = asObject(draft as JsonValue);
        const mixed = asArray(root.mixedArray);
        const nestedObject = asObject(mixed[4]);
        const nestedArray = asArray(nestedObject.nested);
        const firstNested = asObject(nestedArray[0]);
        const children = asArray(firstNested.children);
        const firstChild = asObject(children[0]);

        firstChild.updatedFor = userId;
        mixed[1] = `answer-${userId}`;
      }),
  },
];

function pretty(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export default function ImmerDemoPage() {
  const baseline = useMemo(() => getBaselineData(), []);
  const [activeUser, setActiveUser] = useState(DEFAULT_USERS[0]);
  const [workingState, setWorkingState] = useState<JsonObject>(() => {
    return mockPatchStore.rebuild(DEFAULT_USERS[0]).rebuiltState;
  });
  const [rebuiltState, setRebuiltState] = useState<JsonObject>(() => {
    return mockPatchStore.rebuild(DEFAULT_USERS[0]).rebuiltState;
  });
  const [records, setRecords] = useState<PatchRecord[]>(() => {
    return mockPatchStore.list(DEFAULT_USERS[0]);
  });

  const isSynced = pretty(workingState) === pretty(rebuiltState);

  const refreshUser = (userId: string): void => {
    const result = mockPatchStore.rebuild(userId);
    setRecords(result.records);
    setRebuiltState(result.rebuiltState);
    setWorkingState(result.rebuiltState);
  };

  const handleUserChange = (userId: string): void => {
    setActiveUser(userId);
    refreshUser(userId);
  };

  const runScenario = (scenario: Scenario): void => {
    const { nextState, record } = scenario.run(workingState, activeUser);
    mockPatchStore.save(record);
    const rebuilt = mockPatchStore.rebuild(activeUser);

    setWorkingState(nextState);
    setRecords(rebuilt.records);
    setRebuiltState(rebuilt.rebuiltState);
  };

  const clearActiveUser = (): void => {
    mockPatchStore.clearUser(activeUser);
    refreshUser(activeUser);
  };

  const clearAllUsers = (): void => {
    mockPatchStore.clearAll();
    refreshUser(activeUser);
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-10 text-zinc-900">
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Immer Patch Validation</h1>
          <p className="max-w-4xl text-sm text-zinc-600">
            Baseline JSON lives in the repository. Each action below stores only generated Immer patches for the selected user, then rebuilds that user-specific state by replaying patches on top of baseline.
          </p>
        </header>

        <section className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="user-select" className="text-sm font-medium">
              Active user
            </label>
            <select
              id="user-select"
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
              value={activeUser}
              onChange={(event) => handleUserChange(event.target.value)}
            >
              {DEFAULT_USERS.map((userId) => (
                <option key={userId} value={userId}>
                  {userId}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100"
              onClick={clearActiveUser}
            >
              Clear Active User Patches
            </button>
            <button
              type="button"
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100"
              onClick={clearAllUsers}
            >
              Clear All Users
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {scenarios.map((scenario) => (
              <button
                key={scenario.key}
                type="button"
                className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-700"
                onClick={() => runScenario(scenario)}
              >
                {scenario.label}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm text-zinc-700">
            Rebuild status: {isSynced ? "working state matches replayed state" : "mismatch detected"}
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <article className="rounded-xl border border-zinc-200 bg-white p-4">
            <h2 className="mb-2 text-lg font-semibold">Baseline JSON (repository source)</h2>
            <pre className="max-h-105 overflow-auto rounded-md bg-zinc-950 p-3 text-xs text-zinc-100">
              {pretty(baseline)}
            </pre>
          </article>

          <article className="rounded-xl border border-zinc-200 bg-white p-4">
            <h2 className="mb-2 text-lg font-semibold">Current user working state</h2>
            <pre className="max-h-105 overflow-auto rounded-md bg-zinc-950 p-3 text-xs text-zinc-100">
              {pretty(workingState)}
            </pre>
          </article>

          <article className="rounded-xl border border-zinc-200 bg-white p-4">
            <h2 className="mb-2 text-lg font-semibold">Stored patch records for {activeUser}</h2>
            <pre className="max-h-105 overflow-auto rounded-md bg-zinc-950 p-3 text-xs text-zinc-100">
              {pretty(records)}
            </pre>
          </article>

          <article className="rounded-xl border border-zinc-200 bg-white p-4">
            <h2 className="mb-2 text-lg font-semibold">Rebuilt state from baseline + patches</h2>
            <pre className="max-h-105 overflow-auto rounded-md bg-zinc-950 p-3 text-xs text-zinc-100">
              {pretty(rebuiltState)}
            </pre>
          </article>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-4">
          <h2 className="mb-2 text-lg font-semibold">Mock DB snapshot (all users)</h2>
          <pre className="max-h-105 overflow-auto rounded-md bg-zinc-950 p-3 text-xs text-zinc-100">
            {pretty(mockPatchStore.snapshot())}
          </pre>
        </section>
      </main>
    </div>
  );
}

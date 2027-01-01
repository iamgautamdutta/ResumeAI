import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import {
  addGuestAnalysis,
  addGuestMessage,
  clearGuestMessages,
  deleteGuestAnalysis,
  emptyGuestWorkspace,
  readGuestWorkspace,
  removeGuestWorkspace,
  writeGuestWorkspace,
} from "./guest-store";
import type { GuestAnalysisRecord, GuestChatMessage, GuestResumeRecord, GuestWorkspace } from "./guest-types";

interface GuestWorkspaceState {
  workspace: GuestWorkspace;
  ready: boolean;
  saveAnalysis: (resume: GuestResumeRecord, analysis: GuestAnalysisRecord) => boolean;
  deleteAnalysis: (id: string) => boolean;
  addMessage: (message: GuestChatMessage) => boolean;
  clearMessages: () => boolean;
  replaceWorkspace: (next: GuestWorkspace) => boolean;
  clearWorkspace: () => boolean;
}

const GuestWorkspaceContext = createContext<GuestWorkspaceState | null>(null);

export function GuestWorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<GuestWorkspace>(emptyGuestWorkspace);
  const [ready, setReady] = useState(false);
  const workspaceRef = useRef(workspace);
  workspaceRef.current = workspace;

  useEffect(() => {
    const stored = readGuestWorkspace();
    workspaceRef.current = stored;
    setWorkspace(stored);
    setReady(true);

    function syncFromOtherTab(event: StorageEvent) {
      if (event.key !== "resumeai.guest-workspace.v1") return;
      const next = readGuestWorkspace();
      workspaceRef.current = next;
      setWorkspace(next);
    }

    window.addEventListener("storage", syncFromOtherTab);
    return () => window.removeEventListener("storage", syncFromOtherTab);
  }, []);

  const commit = useCallback((next: GuestWorkspace) => {
    workspaceRef.current = next;
    setWorkspace(next);
    try {
      writeGuestWorkspace(next);
      return true;
    } catch {
      return false;
    }
  }, []);

  const saveAnalysis = useCallback(
    (resume: GuestResumeRecord, analysis: GuestAnalysisRecord) =>
      commit(addGuestAnalysis(workspaceRef.current, resume, analysis)),
    [commit],
  );

  const deleteAnalysis = useCallback(
    (id: string) => commit(deleteGuestAnalysis(workspaceRef.current, id)),
    [commit],
  );

  const addMessage = useCallback(
    (message: GuestChatMessage) => commit(addGuestMessage(workspaceRef.current, message)),
    [commit],
  );

  const clearMessages = useCallback(
    () => commit(clearGuestMessages(workspaceRef.current)),
    [commit],
  );

  const replaceWorkspace = useCallback(
    (next: GuestWorkspace) => commit(next),
    [commit],
  );

  const clearWorkspace = useCallback(() => {
    try {
      removeGuestWorkspace();
      const empty = emptyGuestWorkspace();
      workspaceRef.current = empty;
      setWorkspace(empty);
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <GuestWorkspaceContext.Provider
      value={{
        workspace,
        ready,
        saveAnalysis,
        deleteAnalysis,
        addMessage,
        clearMessages,
        replaceWorkspace,
        clearWorkspace,
      }}
    >
      {children}
    </GuestWorkspaceContext.Provider>
  );
}

export function useGuestWorkspace() {
  const state = useContext(GuestWorkspaceContext);
  if (!state) throw new Error("GuestWorkspaceProvider is missing.");
  return state;
}
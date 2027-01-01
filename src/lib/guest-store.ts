import type {
  GuestAnalysisRecord,
  GuestChatMessage,
  GuestResumeRecord,
  GuestWorkspace,
} from "./guest-types";

const STORAGE_KEY = "resumeai.guest-workspace.v1";

export function emptyGuestWorkspace(): GuestWorkspace {
  return { version: 1, resumes: [], analyses: [], messages: [] };
}

export function readGuestWorkspace(): GuestWorkspace {
  if (typeof window === "undefined") return emptyGuestWorkspace();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyGuestWorkspace();
    return parseGuestWorkspaceJson(raw) ?? emptyGuestWorkspace();
  } catch {
    return emptyGuestWorkspace();
  }
}

export function parseGuestWorkspaceJson(raw: string): GuestWorkspace | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || value["version"] !== 1) return null;
    if (
      !Array.isArray(value["resumes"]) ||
      !Array.isArray(value["analyses"]) ||
      !Array.isArray(value["messages"])
    ) {
      return null;
    }
    return {
      version: 1,
      resumes: value["resumes"].filter(isGuestResume),
      analyses: value["analyses"].filter(isGuestAnalysis),
      messages: value["messages"].filter(isGuestMessage),
    };
  } catch {
    return null;
  }
}

export function writeGuestWorkspace(workspace: GuestWorkspace): void {
  if (typeof window === "undefined") {
    throw new Error("Guest history can only be saved in this browser.");
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}

export function removeGuestWorkspace(): void {
  if (typeof window === "undefined") {
    throw new Error("Guest history can only be cleared in this browser.");
  }
  window.localStorage.removeItem(STORAGE_KEY);
}

export function addGuestAnalysis(
  workspace: GuestWorkspace,
  resume: GuestResumeRecord,
  analysis: GuestAnalysisRecord,
): GuestWorkspace {
  const resumes = [resume, ...workspace.resumes.filter((item) => item.id !== resume.id)];
  const analyses = [analysis, ...workspace.analyses.filter((item) => item.id !== analysis.id)].sort(
    (left, right) => right.createdAt.localeCompare(left.createdAt),
  );
  return { ...workspace, resumes, analyses };
}

export function addGuestMessage(
  workspace: GuestWorkspace,
  message: GuestChatMessage,
): GuestWorkspace {
  return { ...workspace, messages: [...workspace.messages, message] };
}

export function clearGuestMessages(workspace: GuestWorkspace): GuestWorkspace {
  return { ...workspace, messages: [] };
}

export function deleteGuestAnalysis(workspace: GuestWorkspace, id: string): GuestWorkspace {
  const analyses = workspace.analyses.filter((item) => item.id !== id);
  const referencedResumeIds = new Set(analyses.map((item) => item.resumeId));
  const resumes = workspace.resumes.filter((item) => referencedResumeIds.has(item.id));
  return { ...workspace, analyses, resumes };
}

export function findGuestAnalysis(
  workspace: GuestWorkspace,
  id: string,
): GuestAnalysisRecord | null {
  return workspace.analyses.find((analysis) => analysis.id === id) ?? null;
}

export function findGuestResume(
  workspace: GuestWorkspace,
  id: string,
): GuestResumeRecord | null {
  return workspace.resumes.find((resume) => resume.id === id) ?? null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGuestResume(value: unknown): value is GuestResumeRecord {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["filename"] === "string" &&
    typeof value["createdAt"] === "string" &&
    typeof value["text"] === "string" &&
    isRecord(value["parsed"])
  );
}

function isGuestAnalysis(value: unknown): value is GuestAnalysisRecord {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["resumeId"] === "string" &&
    typeof value["filename"] === "string" &&
    typeof value["createdAt"] === "string" &&
    isRecord(value["scores"]) &&
    isRecord(value["result"])
  );
}

function isGuestMessage(value: unknown): value is GuestChatMessage {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    (value["role"] === "user" || value["role"] === "assistant") &&
    typeof value["content"] === "string" &&
    typeof value["createdAt"] === "string" &&
    typeof value["aiAvailable"] === "boolean"
  );
}

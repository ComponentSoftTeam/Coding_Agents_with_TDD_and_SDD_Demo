import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";

import type {
  ExcalidrawElement,
  NonDeletedExcalidrawElement,
} from "@excalidraw/element/types";

import { convertToExcalidrawElements } from "../../index";

import { applyComposeStyles } from "./applyComposeStyles";
import { normalizeComposeDocument } from "./composeDocument";
import { composeToMermaid } from "./composeToMermaid";

import type { BinaryFiles } from "../../types";

export type ComposeImportResult = {
  mermaid: string;
  elements: readonly ExcalidrawElement[];
  files: BinaryFiles;
};

export const composeTextToDiagram = async (
  composeText: string,
): Promise<ComposeImportResult> => {
  const document = normalizeComposeDocument(composeText);
  const plan = composeToMermaid(document);

  const parsed = await parseMermaidToExcalidraw(plan.mermaid);

  const converted = convertToExcalidrawElements(parsed.elements, {
    regenerateIds: true,
  }) as readonly NonDeletedExcalidrawElement[];

  const styled = applyComposeStyles(converted, plan.nodeCategories);

  return {
    mermaid: plan.mermaid,
    elements: styled,
    files: parsed.files ?? {},
  };
};

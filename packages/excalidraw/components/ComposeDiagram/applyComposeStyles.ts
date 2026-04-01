import { newElementWith } from "@excalidraw/element";

import type { ExcalidrawElement } from "@excalidraw/element/types";

import type { ServiceCategory } from "./serviceMetadata";

const CATEGORY_COLORS: Record<ServiceCategory, string> = {
  frontend: "#dbeafe",
  backend: "#dcfce7",
  database: "#fee2e2",
  cache: "#ede9fe",
  queue: "#fef3c7",
  worker: "#e0f2fe",
  infrastructure: "#f1f5f9",
  generic: "#f8fafc",
};

const isStylableShape = (type: ExcalidrawElement["type"]) => {
  return type === "rectangle" || type === "diamond" || type === "ellipse";
};

export const applyComposeStyles = (
  elements: readonly ExcalidrawElement[],
  nodeCategories: Record<string, ServiceCategory>,
): readonly ExcalidrawElement[] => {
  return elements.map((element) => {
    if (
      element.type === "text" &&
      typeof element.text === "string" &&
      element.text.includes("<br")
    ) {
      const normalizedText = element.text.replace(/<br\s*\/?>/gi, "\n");
      return newElementWith(element, {
        text: normalizedText,
        originalText:
          typeof element.originalText === "string"
            ? element.originalText.replace(/<br\s*\/?>/gi, "\n")
            : normalizedText,
      });
    }

    if (!isStylableShape(element.type)) {
      return element;
    }

    const category = nodeCategories[element.id];
    if (!category) {
      return element;
    }

    return newElementWith(element, {
      backgroundColor: CATEGORY_COLORS[category],
      strokeColor: "#1f2937",
      fillStyle: "solid",
    });
  });
};

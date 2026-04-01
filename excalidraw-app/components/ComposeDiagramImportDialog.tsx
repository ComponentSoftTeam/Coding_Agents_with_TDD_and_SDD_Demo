import { useState } from "react";

import { FilledButton } from "@excalidraw/excalidraw/components/FilledButton";
import { Dialog } from "@excalidraw/excalidraw/components/Dialog";

export const ComposeDiagramImportDialog = ({
  isOpen,
  onClose,
  onImport,
}: {
  isOpen: boolean;
  onClose: () => void;
  onImport: (composeText: string) => Promise<void>;
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  if (!isOpen) {
    return null;
  }

  return (
    <Dialog size="small" onCloseRequest={onClose} title="Import Docker Compose">
      <div className="ShareDialog">
        <p>
          Upload a docker-compose.yml file to generate a Mermaid-backed diagram.
        </p>
        <input
          aria-label="Docker compose file"
          type="file"
          accept=".yml,.yaml,.json"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) {
              return;
            }

            setIsImporting(true);
            setError(null);

            try {
              const composeText = await file.text();
              await onImport(composeText);
              onClose();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Import failed.");
            } finally {
              setIsImporting(false);
              event.currentTarget.value = "";
            }
          }}
        />
        {error && <div className="alert alert--danger">{error}</div>}
        <div style={{ marginTop: 16 }}>
          <FilledButton
            size="large"
            label={isImporting ? "Importing..." : "Close"}
            onClick={onClose}
          />
        </div>
      </div>
    </Dialog>
  );
};

import { fireEvent, screen } from "@testing-library/react";

import { render, toggleMenu } from "@excalidraw/excalidraw/tests/test-utils";

import ExcalidrawApp from "../../../excalidraw-app/App";

describe("Compose diagram import menu flow", () => {
  it("opens the compose import dialog from the main menu", async () => {
    const { container } = await render(<ExcalidrawApp />);

    toggleMenu(container);
    fireEvent.click(screen.getByText("Import Docker Compose"));

    expect(screen.getByText("Import Docker Compose")).toBeInTheDocument();
    expect(screen.getByLabelText("Docker compose file")).toBeInTheDocument();
  });
});

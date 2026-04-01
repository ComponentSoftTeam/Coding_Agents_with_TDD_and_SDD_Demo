import { applyComposeStyles } from "./applyComposeStyles";
import { buildServiceLabel } from "./serviceMetadata";

describe("compose styles", () => {
  it("applies category color styles", () => {
    const elements = [
      {
        id: "svc_db",
        type: "rectangle",
        backgroundColor: "transparent",
      },
      {
        id: "text_1",
        type: "text",
        backgroundColor: "transparent",
      },
    ] as any;

    const styled = applyComposeStyles(elements, { svc_db: "database" });

    expect(styled[0].backgroundColor).toBe("#fee2e2");
    expect(styled[1].backgroundColor).toBe("transparent");
  });

  it("truncates long metadata in service labels", () => {
    const { label, badges } = buildServiceLabel("api", {
      image:
        "very-long-image-name-that-should-be-truncated-because-it-is-too-long:latest",
      build: "/a/very/long/path/that/should/be/truncated/in/the/label",
      containerName: "api_container",
      ports: ["8080:80"],
    });

    expect(label).toContain("…");
    expect(badges.length).toBeGreaterThan(0);
  });

  it("converts <br> tags to line breaks in text elements", () => {
    const elements = [
      {
        id: "text_service",
        type: "text",
        text: "web<br/>image:nginx<br>ports:8080:80",
        originalText: "web<br/>image:nginx<br>ports:8080:80",
      },
    ] as any;

    const styled = applyComposeStyles(elements, {});

    expect(styled[0].type).toBe("text");
    if (styled[0].type !== "text") {
      throw new Error("Expected first element to be text");
    }

    expect(styled[0].text).toBe("web\nimage:nginx\nports:8080:80");
    expect(styled[0].originalText).toBe("web\nimage:nginx\nports:8080:80");
  });
});

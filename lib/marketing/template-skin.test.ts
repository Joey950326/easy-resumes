import { describe, expect, it } from "vitest";

import {
  DEFAULT_TEMPLATE_SKIN,
  editorHrefForSkin,
  parseTemplateSkin,
  templateSkinNameKey,
} from "./template-skin";

describe("parseTemplateSkin", () => {
  it("returns valid skins unchanged", () => {
    expect(parseTemplateSkin("classic")).toBe("classic");
    expect(parseTemplateSkin("two")).toBe("two");
    expect(parseTemplateSkin("creative")).toBe("creative");
  });

  it("defaults invalid or missing to two", () => {
    expect(parseTemplateSkin(null)).toBe(DEFAULT_TEMPLATE_SKIN);
    expect(parseTemplateSkin(undefined)).toBe(DEFAULT_TEMPLATE_SKIN);
    expect(parseTemplateSkin("")).toBe(DEFAULT_TEMPLATE_SKIN);
    expect(parseTemplateSkin("luxury")).toBe(DEFAULT_TEMPLATE_SKIN);
  });
});

describe("templateSkinNameKey", () => {
  it("maps skin to i18n key", () => {
    expect(templateSkinNameKey("two")).toBe("home.templates.two.name");
  });
});

describe("editorHrefForSkin", () => {
  it("builds editor URL with query", () => {
    expect(editorHrefForSkin("creative")).toBe("/editor?skin=creative");
  });
});
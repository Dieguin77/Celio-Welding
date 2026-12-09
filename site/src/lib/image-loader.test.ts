import { describe, expect, it } from "vitest";
import imageLoader from "./image-loader";
import { PHOTO_WIDTHS, photoIds, photoMax } from "./photos";
import manifest from "./photos.json";

describe("loader de imagens", () => {
  it("escolhe o menor degrau que cobre a largura pedida", () => {
    expect(imageLoader({ src: "/obras/11.webp", width: 320 })).toBe("/obras/11-640.webp");
    expect(imageLoader({ src: "/obras/11.webp", width: 640 })).toBe("/obras/11-640.webp");
    expect(imageLoader({ src: "/obras/11.webp", width: 700 })).toBe("/obras/11-828.webp");
    expect(imageLoader({ src: "/obras/11.webp", width: 1440 })).toBe("/obras/11-1600.webp");
    expect(imageLoader({ src: "/obras/11.webp", width: 2400 })).toBe("/obras/11-2400.webp");
  });
  it("nunca pede uma largura maior que a gerada para a foto", () => {
    expect(photoMax("08")).toBe(1600);
    expect(imageLoader({ src: "/obras/08.webp", width: 2400 })).toBe("/obras/08-1600.webp");
    expect(imageLoader({ src: "/obras/12.webp", width: 2400 })).toBe("/obras/12-1600.webp");
  });
  it("não mexe em outros caminhos", () => {
    expect(imageLoader({ src: "/logo.png", width: 640 })).toBe("/logo.png");
  });
  it("o manifesto só tem larguras que existem na lista de degraus", () => {
    for (const id of photoIds) expect(PHOTO_WIDTHS).toContain(manifest[id].max);
  });
  it("a foto 07 (cópia byte a byte da 06) não está no manifesto", () => {
    expect(photoIds).not.toContain("07");
  });
});

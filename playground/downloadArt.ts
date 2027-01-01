async function renderPng(svg: Blob): Promise<Blob> {
  const source = URL.createObjectURL(svg);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not load the SVG artwork."));
      image.src = source;
    });

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 2048;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas rendering is unavailable.");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((png) => {
        if (png) resolve(png);
        else reject(new Error("Could not encode the PNG artwork."));
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(source);
  }
}

export async function downloadArt(
  svg: string,
  name: string,
  format: "svg" | "png",
): Promise<void> {
  const source = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const file = format === "png" ? await renderPng(source) : source;
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.${format}`;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Give the browser time to start reading the file after the click.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

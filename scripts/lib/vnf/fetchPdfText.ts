import { PDFParse } from "pdf-parse";

export async function fetchPdfText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Parbatte/0.1 (river navigation app; contact: dev@parbatte.local)",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to download ${url} (${response.status}).`);
  }

  const parser = new PDFParse({ data: Buffer.from(await response.arrayBuffer()) });

  try {
    return (await parser.getText()).text;
  } finally {
    await parser.destroy();
  }
}

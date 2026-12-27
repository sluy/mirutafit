import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getCurrentUser } from "@/lib/auth";
import {
  getBookChapters,
  getLatestApprovedOrderForUser,
  getSiteConfig,
} from "@/lib/store";

function sanitizeWinAnsi(text: string): string {
  // Mantiene caracteres latinos estándar compatibles con WinAnsi en pdf-lib
  return text
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "");
}

function wrapText(
  text: string,
  maxWidth: number,
  font: { widthOfTextAtSize: (t: string, s: number) => number },
  fontSize: number
): string[] {
  const words = sanitizeWinAnsi(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user || (!user.hasBookAccess && user.role !== "ADMIN")) {
    return NextResponse.json(
      { error: "Necesitas desbloquear el libro para descargar el PDF." },
      { status: 403 }
    );
  }

  const [config, chapters, order] = await Promise.all([
    getSiteConfig(),
    getBookChapters(),
    getLatestApprovedOrderForUser(user.email),
  ]);

  if (!config.allowPdfDownload && user.role !== "ADMIN") {
    return NextResponse.json(
      {
        error:
          "La lectura de este ejemplar está habilitada exclusivamente dentro del lector digital de mirutafit.com.",
      },
      { status: 403 }
    );
  }

  const pdfDoc = await PDFDocument.create();
  const serifRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const sansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Formato 6x9 pulgadas (432 x 648 pt) ideal para lectura cómoda en teléfonos
  const PAGE_W = 432;
  const PAGE_H = 648;
  const MARGIN_X = 44;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;

  const buyerLabel = sanitizeWinAnsi(user.name || user.email);
  const orderLabel = sanitizeWinAnsi(order?.orderCode || "ACCESO-DIRECTO");
  const watermarkText = sanitizeWinAnsi(
    `Copia personal de ${buyerLabel} (${user.email}) - ${orderLabel} - mirutafit.com`
  );

  let pageCount = 0;
  function addBookPage(darkCover = false) {
    pageCount += 1;
    const page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: PAGE_W,
      height: PAGE_H,
      color: darkCover ? rgb(0.12, 0.11, 0.1) : rgb(0.98, 0.965, 0.94),
    });

    // Sello personal / Marca de agua en el pie de cada página
    page.drawText(watermarkText, {
      x: MARGIN_X,
      y: 22,
      size: 7.5,
      font: sansRegular,
      color: darkCover ? rgb(0.65, 0.6, 0.55) : rgb(0.52, 0.47, 0.42),
    });

    if (!darkCover) {
      const numStr = String(pageCount);
      const nw = sansRegular.widthOfTextAtSize(numStr, 8.5);
      page.drawText(numStr, {
        x: PAGE_W - MARGIN_X - nw,
        y: 22,
        size: 8.5,
        font: sansRegular,
        color: rgb(0.45, 0.4, 0.36),
      });
    }
    return page;
  }

  // PORTADA
  const cover = addBookPage(true);
  cover.drawText("MIRUTAFIT - EDICION DIGITAL PERSONAL", {
    x: MARGIN_X,
    y: PAGE_H - 72,
    size: 8.5,
    font: sansRegular,
    color: rgb(0.88, 0.48, 0.35),
  });

  const titleLines = wrapText(config.bookTitle, CONTENT_W, serifBold, 28);
  let cy = PAGE_H - 135;
  for (const line of titleLines) {
    cover.drawText(line, {
      x: MARGIN_X,
      y: cy,
      size: 28,
      font: serifBold,
      color: rgb(0.98, 0.96, 0.93),
    });
    cy -= 34;
  }

  cy -= 12;
  const subLines = wrapText(config.bookSubtitle, CONTENT_W, serifItalic, 12.5);
  for (const line of subLines) {
    cover.drawText(line, {
      x: MARGIN_X,
      y: cy,
      size: 12.5,
      font: serifItalic,
      color: rgb(0.84, 0.79, 0.73),
    });
    cy -= 18;
  }

  // Ex-Libris personalizado en portada
  cover.drawRectangle({
    x: MARGIN_X,
    y: 74,
    width: CONTENT_W,
    height: 64,
    borderColor: rgb(0.35, 0.31, 0.27),
    borderWidth: 1,
    color: rgb(0.16, 0.14, 0.13),
  });
  cover.drawText("EJEMPLAR EMITIDO PERSONALMENTE PARA:", {
    x: MARGIN_X + 14,
    y: 118,
    size: 7.5,
    font: sansRegular,
    color: rgb(0.88, 0.48, 0.35),
  });
  cover.drawText(sanitizeWinAnsi(`${buyerLabel} <${user.email}>`), {
    x: MARGIN_X + 14,
    y: 101,
    size: 10,
    font: serifBold,
    color: rgb(0.98, 0.96, 0.93),
  });
  cover.drawText(`Registro: ${orderLabel} | Uso personal e intransferible`, {
    x: MARGIN_X + 14,
    y: 86,
    size: 8,
    font: sansRegular,
    color: rgb(0.75, 0.7, 0.64),
  });

  // CAPÍTULOS
  for (const ch of chapters) {
    let page = addBookPage(false);
    let y = PAGE_H - 64;

    page.drawText(
      sanitizeWinAnsi(ch.partTitle.toUpperCase()),
      {
        x: MARGIN_X,
        y,
        size: 8.5,
        font: sansRegular,
        color: rgb(0.72, 0.31, 0.18),
      }
    );
    y -= 26;

    const chTitleLines = wrapText(ch.title, CONTENT_W, serifBold, 20);
    for (const tl of chTitleLines) {
      page.drawText(tl, {
        x: MARGIN_X,
        y,
        size: 20,
        font: serifBold,
        color: rgb(0.12, 0.11, 0.1),
      });
      y -= 24;
    }

    if (ch.subtitle) {
      y -= 4;
      const chSubLines = wrapText(ch.subtitle, CONTENT_W, serifItalic, 11.5);
      for (const sl of chSubLines) {
        page.drawText(sl, {
          x: MARGIN_X,
          y,
          size: 11.5,
          font: serifItalic,
          color: rgb(0.38, 0.34, 0.3),
        });
        y -= 16;
      }
    }

    y -= 14;

    const paragraphs = ch.content
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\r\n/g, "\n")
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    for (const rawBlock of paragraphs) {
      if (/^!\[[^\]]*\]\([^)]+\)$/.test(rawBlock)) {
        continue;
      }

      const isHeading = rawBlock.startsWith("## ") || rawBlock.startsWith("### ");
      const isQuote = rawBlock.startsWith("> ");
      const cleaned = rawBlock
        .replace(/^#{2,3}\s+/, "")
        .replace(/^>\s?/gm, "")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1");

      const fontToUse = isHeading
        ? serifBold
        : isQuote
        ? serifItalic
        : serifRegular;
      const sizeToUse = isHeading ? 13.5 : 11.5;
      const lineGap = isHeading ? 18 : 16.5;

      if (isHeading) y -= 6;

      const lines = wrapText(
        cleaned,
        isQuote ? CONTENT_W - 18 : CONTENT_W,
        fontToUse,
        sizeToUse
      );

      for (const line of lines) {
        if (y < 58) {
          page = addBookPage(false);
          y = PAGE_H - 56;
        }
        page.drawText(line, {
          x: isQuote ? MARGIN_X + 14 : MARGIN_X,
          y,
          size: sizeToUse,
          font: fontToUse,
          color: isQuote ? rgb(0.32, 0.28, 0.24) : rgb(0.14, 0.12, 0.11),
        });
        y -= lineGap;
      }
      y -= 8;
    }
  }

  const pdfBytes = await pdfDoc.save();

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="Dejar-De-Esperar-MiRutaFit.pdf"',
      "Cache-Control": "no-store",
    },
  });
}

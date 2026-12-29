import { NextResponse } from "next/server";
import { requireAdmin } from "../login/route";
import { updateSiteConfig } from "@/lib/store";
import { SiteConfigData } from "@/lib/default-data";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<SiteConfigData>;
    const updated = await updateSiteConfig({
      maintenanceMode:
        typeof body.maintenanceMode === "boolean"
          ? body.maintenanceMode
          : undefined,
      brandTagline: body.brandTagline?.trim(),
      allowPdfDownload:
        typeof body.allowPdfDownload === "boolean"
          ? body.allowPdfDownload
          : undefined,
      enablePagoMovil:
        typeof body.enablePagoMovil === "boolean"
          ? body.enablePagoMovil
          : undefined,
      enableTransferencia:
        typeof body.enableTransferencia === "boolean"
          ? body.enableTransferencia
          : undefined,
      enableBinance:
        typeof body.enableBinance === "boolean"
          ? body.enableBinance
          : undefined,
      enablePaypal:
        typeof body.enablePaypal === "boolean" ? body.enablePaypal : undefined,
      bookTitle: body.bookTitle?.trim(),
      bookSubtitle: body.bookSubtitle?.trim(),
      bookPriceUsd:
        typeof body.bookPriceUsd === "number" ? body.bookPriceUsd : undefined,
      bookRegularPriceUsd:
        typeof body.bookRegularPriceUsd === "number"
          ? body.bookRegularPriceUsd
          : undefined,
      bookPagesCount:
        typeof body.bookPagesCount === "number"
          ? body.bookPagesCount
          : undefined,
      bcvRateVes:
        typeof body.bcvRateVes === "number" ? body.bcvRateVes : undefined,
      autoFetchBcv:
        typeof body.autoFetchBcv === "boolean" ? body.autoFetchBcv : undefined,
      pagoMovilBank: body.pagoMovilBank?.trim(),
      pagoMovilPhone: body.pagoMovilPhone?.trim(),
      pagoMovilCedula: body.pagoMovilCedula?.trim(),
      transferBank: body.transferBank?.trim(),
      transferAccountNumber: body.transferAccountNumber?.trim(),
      transferHolder: body.transferHolder?.trim(),
      transferCedula: body.transferCedula?.trim(),
      bankTransferDetails: body.bankTransferDetails?.trim(),
      binancePayId: body.binancePayId?.trim(),
      binanceUsdtAddress: body.binanceUsdtAddress?.trim(),
      youtubeUrl: body.youtubeUrl?.trim(),
      tiktokUrl: body.tiktokUrl?.trim(),
      instagramUrl: body.instagramUrl?.trim(),
      subscribersLabel: body.subscribersLabel?.trim(),
      sponsorsEmail: body.sponsorsEmail?.trim(),
    });

    return NextResponse.json({ ok: true, config: updated });
  } catch {
    return NextResponse.json(
      { error: "No se pudo actualizar la configuración." },
      { status: 500 }
    );
  }
}

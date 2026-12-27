import { Resend } from "resend";

function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

export function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY?.trim() || "";
  if (!key || key.includes("tu_nueva_api_key") || key.includes("tu_clave")) {
    return false;
  }
  return key.startsWith("re_");
}

function getResendClient(): Resend | null {
  if (!isResendConfigured()) return null;
  return new Resend(process.env.RESEND_API_KEY!.trim());
}

function getFromAddress(): string {
  return process.env.EMAIL_FROM || "MiRutaFit <hola@mirutafit.com>";
}

export async function sendAccessCodeEmail(params: {
  to: string;
  code: string;
  magicToken: string;
}): Promise<{ delivered: boolean; devPreviewCode?: string }> {
  const magicUrl = `${getAppUrl()}/api/auth/magic?token=${encodeURIComponent(
    params.magicToken
  )}`;
  const resend = getResendClient();

  if (!resend) {
    console.log(
      `[MiRutaFit Email Dev] Código de acceso para ${params.to}: ${params.code} | Link: ${magicUrl}`
    );
    return { delivered: false, devPreviewCode: params.code };
  }

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: `${params.code} es tu llave de acceso a MiRutaFit`,
    html: `
      <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 520px; margin: 0 auto; background: #FAF6F0; padding: 36px 28px; border-radius: 16px; color: #1F1D1A; border: 1px solid #E6DDD0;">
        <p style="font-family: sans-serif; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #B85233; margin: 0 0 12px; font-weight: 700;">MiRutaFit · Acceso sin contraseñas</p>
        <h1 style="font-size: 24px; margin: 0 0 14px; line-height: 1.25;">Tu llave para entrar al libro</h1>
        <p style="font-family: sans-serif; font-size: 15px; line-height: 1.6; color: #4A453E; margin: 0 0 24px;">
          Toca el botón de abajo desde tu teléfono o computadora para entrar directo, o escribe este código de 6 dígitos en la página:
        </p>
        <div style="background: #FFFFFF; border: 1px solid #DED4C5; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 24px;">
          <span style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 0.25em; color: #1F1D1A;">${params.code}</span>
        </div>
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${magicUrl}" style="display: inline-block; background: #B85233; color: #FFFFFF; font-family: sans-serif; font-weight: 600; font-size: 15px; text-decoration: none; padding: 14px 28px; border-radius: 999px;">
            Abrir mi libro ahora →
          </a>
        </div>
        <p style="font-family: sans-serif; font-size: 12px; color: #7C7469; margin: 0; line-height: 1.5;">
          Una vez adentro, tu sesión quedará guardada en tu dispositivo para que sigas leyendo cuando quieras.
        </p>
      </div>
    `,
  });

  return { delivered: true };
}

export async function sendBookApprovedEmail(params: {
  to: string;
  buyerName: string;
  orderCode: string;
  magicToken: string;
}): Promise<void> {
  const magicUrl = `${getAppUrl()}/api/auth/magic?token=${encodeURIComponent(
    params.magicToken
  )}&next=/leer`;
  const resend = getResendClient();

  if (!resend) {
    console.log(
      `[MiRutaFit Email Dev] Acceso al libro aprobado para ${params.to} (${params.orderCode}): ${magicUrl}`
    );
    return;
  }

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: `¡Ya tienes acceso a DEJAR DE ESPERAR! (${params.orderCode})`,
    html: `
      <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 540px; margin: 0 auto; background: #FAF6F0; padding: 36px 28px; border-radius: 16px; color: #1F1D1A; border: 1px solid #E6DDD0;">
        <p style="font-family: sans-serif; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #4A6347; margin: 0 0 12px; font-weight: 700;">Orden confirmada · ${params.orderCode}</p>
        <h1 style="font-size: 26px; margin: 0 0 14px; line-height: 1.25;">Gracias de corazón, ${params.buyerName}.</h1>
        <p style="font-family: sans-serif; font-size: 15px; line-height: 1.65; color: #4A453E; margin: 0 0 22px;">
          Tu ejemplar digital de <strong>DEJAR DE ESPERAR</strong> ya está desbloqueado y asociado a tu correo <strong>${params.to}</strong>. Puedes leerlo capítulo por capítulo en nuestro lector interactivo o descargar tu copia personal en PDF desde adentro.
        </p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${magicUrl}" style="display: inline-block; background: #1F1D1A; color: #FAF6F0; font-family: sans-serif; font-weight: 600; font-size: 16px; text-decoration: none; padding: 15px 30px; border-radius: 999px;">
            Empezar a leer ahora 📖
          </a>
        </div>
        <p style="font-family: sans-serif; font-size: 13px; color: #7C7469; margin: 0; line-height: 1.55;">
          Para entrar en el futuro desde otro aparato, solo entra a mirutafit.com y pulsa "Entrar con Google" o ingresa este mismo correo.
        </p>
      </div>
    `,
  });
}

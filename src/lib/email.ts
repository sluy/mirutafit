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
          Tu ejemplar digital de <strong>DEJAR DE ESPERAR</strong> ya está desbloqueado y asociado a tu correo <strong>${params.to}</strong>. Puedes leerlo capítulo por capítulo cuando quieras en nuestro lector interactivo desde tu teléfono o computadora.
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

export async function sendBroadcastEmails(params: {
  recipients: string[];
  subject: string;
  html: string;
}): Promise<{ sentCount: number }> {
  const unique = Array.from(
    new Set(params.recipients.map((e) => e.trim().toLowerCase()).filter(Boolean))
  );
  if (unique.length === 0) return { sentCount: 0 };

  const resend = getResendClient();
  if (!resend) {
    console.log(
      `[MiRutaFit Broadcast Dev] Asunto: "${params.subject}" -> ${unique.length} destinatarios:`,
      unique
    );
    return { sentCount: unique.length };
  }

  const from = getFromAddress();
  let sentCount = 0;

  // Resend batch API acepta hasta 100 correos individuales por llamada (sin exponer correos en CC)
  for (let i = 0; i < unique.length; i += 100) {
    const chunk = unique.slice(i, i + 100);
    await resend.batch.send(
      chunk.map((to) => ({
        from,
        to,
        subject: params.subject,
        html: params.html,
      }))
    );
    sentCount += chunk.length;
  }

  return { sentCount };
}

export async function sendNewsletterWelcomeEmail(params: {
  to: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) {
    console.log(
      `[MiRutaFit Email Dev] Correo de bienvenida al boletín para: ${params.to}`
    );
    return;
  }

  const tiktok = params.tiktokUrl || "https://www.tiktok.com/@mirutafit";
  const youtube = params.youtubeUrl || "https://www.youtube.com/@MiRutaFit";
  const appUrl = getAppUrl();

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: "¡Gracias por sumarte al boletín de MiRutaFit! 🙌",
    html: `
      <div style="background-color: #F2EBE0; padding: 32px 16px;">
        <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 540px; margin: 0 auto; background: #FAF6F0; padding: 36px 28px; border-radius: 20px; color: #1E1B18; border: 1px solid #E4DACB;">
          <p style="font-family: sans-serif; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #B84F2E; margin: 0 0 12px; font-weight: 700;">
            MiRutaFit · Boletín Oficial
          </p>
          <h1 style="font-size: 25px; margin: 0 0 16px; line-height: 1.25;">
            ¡Qué alegría tenerte por aquí!
          </h1>
          <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 15px; line-height: 1.65; color: #4A433B; margin: 0 0 16px;">
            Gracias de corazón por suscribirte a las novedades de <strong>MiRutaFit</strong>.
          </p>
          <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 15px; line-height: 1.65; color: #4A433B; margin: 0 0 22px;">
            Te prometo cero spam y cero correos de relleno: solo te escribiré por aquí cuando tenga algo que de verdad sume a tu camino — herramientas gratuitas nuevas, reflexiones importantes y el aviso en primera fila apenas abramos la sorpresa en la que llevo meses trabajando.
          </p>
          <div style="text-align: center; margin: 26px 0;">
            <a href="${tiktok}" style="display: inline-block; background: #1E1B18; color: #FAF6F0; font-family: sans-serif; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 22px; border-radius: 999px; margin: 4px;">
              TikTok Oficial →
            </a>
            <a href="${youtube}" style="display: inline-block; background: #B84F2E; color: #FFFFFF; font-family: sans-serif; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 22px; border-radius: 999px; margin: 4px;">
              Canal de YouTube →
            </a>
          </div>
          <hr style="border: 0; border-top: 1px solid #E4DACB; margin: 24px 0 14px;" />
          <p style="font-family: sans-serif; font-size: 12px; color: #786E63; margin: 0; line-height: 1.5;">
            Enviado con cariño desde <a href="${appUrl}" style="color: #B84F2E; text-decoration: none; font-weight: 600;">mirutafit.com</a> · Volver a vivir, a tu ritmo.
          </p>
        </div>
      </div>
    `,
  });
}

import { PrismaClient } from "@prisma/client";
import { DEFAULT_CHAPTERS, DEFAULT_SITE_CONFIG } from "../src/lib/default-data";

const prisma = new PrismaClient();

async function main() {
  await prisma.siteConfig.upsert({
    where: { id: "main" },
    update: {
      bookTitle: DEFAULT_SITE_CONFIG.bookTitle,
      bookSubtitle: DEFAULT_SITE_CONFIG.bookSubtitle,
    },
    create: DEFAULT_SITE_CONFIG,
  });

  // Limpia capítulos de muestra anteriores y sincroniza las 38 secciones reales del libro
  await prisma.bookChapter.deleteMany({});

  for (const ch of DEFAULT_CHAPTERS) {
    await prisma.bookChapter.create({
      data: {
        number: ch.number,
        slug: ch.slug,
        partTitle: ch.partTitle,
        title: ch.title,
        subtitle: ch.subtitle,
        content: ch.content,
        readingMinutes: ch.readingMinutes,
        isFreePreview: ch.isFreePreview,
        isPublished: ch.isPublished,
      },
    });
  }

  console.log(
    `Base de datos MiRutaFit actualizada con ${DEFAULT_CHAPTERS.length} secciones reales del libro.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

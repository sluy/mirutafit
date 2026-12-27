#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ]; then
  echo "Sincronizando esquema Prisma con PostgreSQL..."
  prisma db push --skip-generate || echo "Aviso: No se pudo ejecutar prisma db push al iniciar."
fi

echo "Iniciando servidor MiRutaFit en puerto ${PORT:-3000}..."
exec node server.js

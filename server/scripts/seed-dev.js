// Datos de prueba para desarrollo local. NO correr contra producción.
//   cd server && node scripts/seed-dev.js
// Usuario de prueba: dev@sansah.local / sansah-dev-2026 (o DEV_ADMIN_PASSWORD)
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const DEV_EMAIL = 'dev@sansah.local';
const DEV_PASSWORD = process.env.DEV_ADMIN_PASSWORD || 'sansah-dev-2026';

async function main() {
  const url = process.env.DATABASE_URL || '';
  if (!/localhost|127\.0\.0\.1/.test(url)) {
    throw new Error('seed-dev solo corre contra una base de datos local');
  }

  await prisma.user.upsert({
    where: { correo: DEV_EMAIL },
    update: {},
    create: { id: 9001, nombre: 'Dev', correo: DEV_EMAIL, password: await bcrypt.hash(DEV_PASSWORD, 10), rol: 'Administrador' },
  });

  const productos = [
    {
      slug: 'dev-bici-mtb-29', nombre: 'Bicicleta MTB Rodada 29', tienda: 'Bicicletas', marca: 'Sansah',
      precio: 8500, stock: 3, sku: 'BIC-MTB-29', codigo_barras: '7500000000011',
      series: ['SN-MTB-0001', 'SN-MTB-0002', 'SN-MTB-0003'],
    },
    {
      slug: 'dev-camara-29', nombre: 'Cámara Rodada 29', tienda: 'Refacciones', marca: 'Kenda',
      precio: 120, stock: 20, sku: 'REF-CAM-29', codigo_barras: '7500000000028',
    },
    {
      slug: 'dev-servicio-afinacion', nombre: 'Afinación general', tienda: 'Servicios', precio: 450, es_servicio: true,
    },
  ];

  for (const { series = [], ...p } of productos) {
    const prod = await prisma.product.upsert({ where: { slug: p.slug }, update: p, create: p });
    for (const serie of series) {
      await prisma.numeroSerie.upsert({
        where: { product_id_serie: { product_id: prod.id, serie } },
        update: {},
        create: { product_id: prod.id, serie },
      });
    }
  }
  console.log(`Listo. Usuario de prueba: ${DEV_EMAIL}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

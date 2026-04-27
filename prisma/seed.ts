import { PrismaClient } from '../src/generated/prisma/client.js'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
})
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Seeding database...')

  // ── Clear ─────────────────────────────────────────────────────────────────
  await prisma.user.deleteMany()
  await prisma.product.deleteMany()
  await prisma.inboundDoc.deleteMany()
  await prisma.outboundDoc.deleteMany()
  await prisma.alert.deleteMany()

  // ── Users ─────────────────────────────────────────────────────────────────
  // Plain-text passwords for development — swap for bcrypt in production
  await prisma.user.createMany({
    data: [
      { nama: 'Admin', inisial: 'AD', email: 'admin@gudang.id', password: 'admin123', role: 'Super Admin', lokasi: 'HQ', status: 'aktif', lastLogin: 'Baru saja' },
      { nama: 'Rangga Adiputra', inisial: 'RA', email: 'rangga.a@gudang.id', password: 'gudang123', role: 'Admin Gudang', lokasi: 'WH-JKT-01', status: 'aktif', lastLogin: 'Hari ini, 08:14' },
      { nama: 'Dewi Wulandari', inisial: 'DW', email: 'dewi.w@gudang.id', password: 'gudang123', role: 'Manajer', lokasi: 'WH-JKT-01', status: 'aktif', lastLogin: 'Hari ini, 07:52' },
      { nama: 'Budi Santoso', inisial: 'BS', email: 'budi.s@gudang.id', password: 'gudang123', role: 'Staff Outbound', lokasi: 'WH-JKT-01', status: 'aktif', lastLogin: 'Hari ini, 09:01' },
      { nama: 'Siti Fatimah', inisial: 'SF', email: 'siti.f@gudang.id', password: 'gudang123', role: 'Staff Inbound', lokasi: 'WH-JKT-01', status: 'aktif', lastLogin: 'Hari ini, 08:30' },
      { nama: 'Ahmad Ridwan', inisial: 'AR', email: 'ahmad.r@gudang.id', password: 'gudang123', role: 'Staff Gudang', lokasi: 'WH-BDG-02', status: 'aktif', lastLogin: 'Kemarin, 17:44' },
      { nama: 'Linda Kusuma', inisial: 'LK', email: 'linda.k@gudang.id', password: 'gudang123', role: 'Auditor', lokasi: 'HQ', status: 'aktif', lastLogin: '2 hari lalu' },
      { nama: 'Hendra Wijaya', inisial: 'HW', email: 'hendra.w@gudang.id', password: 'gudang123', role: 'Staff Outbound', lokasi: 'WH-SBY-03', status: 'non-aktif', lastLogin: '30 hari lalu' },
      { nama: 'Putri Maharani', inisial: 'PM', email: 'putri.m@gudang.id', password: 'gudang123', role: 'Manajer', lokasi: 'WH-SBY-03', status: 'aktif', lastLogin: 'Hari ini, 08:45' },
    ],
  })
  console.log('✅ Users seeded')

  console.log('🎉 Done!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

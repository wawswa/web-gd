import { createServerFn } from '@tanstack/react-start'
import { prisma } from '../db'

export const getProducts = createServerFn({ method: 'GET' }).handler(async () => {
  return prisma.product.findMany({ orderBy: { nama: 'asc' } })
})

export const getProductBySku = createServerFn({ method: "GET" })
  .inputValidator((sku: string) => sku)
  .handler(async ({ data: sku }) => {
    return prisma.product.findUnique({ where: { sku } });
  });

export const createProduct = createServerFn({ method: "POST" })
  .inputValidator((data: any) => data)
  .handler(async ({ data }) => {
    return prisma.product.create({ data });
  });

export const updateProduct = createServerFn({ method: "POST" })
  .inputValidator((data: { sku: string; payload: any }) => data)
  .handler(async ({ data }) => {
    return prisma.product.update({
      where: { sku: data.sku },
      data: data.payload,
    });
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .inputValidator((sku: string) => sku)
  .handler(async ({ data: sku }) => {
    return prisma.product.delete({ where: { sku } });
  });

export const createInboundDoc = createServerFn({ method: "POST" })
  .inputValidator((data: any) => data)
  .handler(async ({ data }) => {
    try {
      return await prisma.$transaction(async (tx) => {
        const product = await tx.product.findUnique({ where: { sku: data.productSku } });
        const doc = await tx.inboundDoc.create({
          data: {
            ref: data.ref,
            productSku: data.productSku,
            productName: product?.nama || 'Unknown',
            po: data.po,
            supplier: data.supplier,
            items: 1,
            qty: data.qty,
            tanggal: data.tanggal || new Date().toLocaleDateString('id-ID'),
            penerima: data.penerima,
            status: 'diterima',
          },
        });
        await tx.product.update({
          where: { sku: data.productSku },
          data: { stok: { increment: data.qty } },
        });
        return doc;
      });
    } catch (error: any) {
      console.error('Inbound failure:', error);
      throw new Error(`Gagal Inbound: ${error.message}`);
    }
  });

export const createOutboundDoc = createServerFn({ method: "POST" })
  .inputValidator((data: any) => data)
  .handler(async ({ data }) => {
    try {
      return await prisma.$transaction(async (tx) => {
        const product = await tx.product.findUnique({ where: { sku: data.productSku } });

        if (!product) throw new Error('Produk tidak ditemukan');
        if (product.stok < data.qty) {
          throw new Error(`Stok tidak mencukupi. Tersedia: ${product.stok}, Diminta: ${data.qty}`);
        }

        const doc = await tx.outboundDoc.create({
          data: {
            ref: data.ref,
            productSku: data.productSku,
            productName: product.nama,
            tujuan: data.tujuan,
            items: 1,
            qty: data.qty,
            tanggal: data.tanggal || new Date().toLocaleDateString('id-ID'),
            picker: data.picker,
            status: 'dikirim',
          },
        });
        await tx.product.update({
          where: { sku: data.productSku },
          data: { stok: { decrement: data.qty } },
        });
        return doc;
      });
    } catch (error: any) {
      console.error('Outbound failure:', error);
      throw new Error(error.message || 'Gagal Outbound');
    }
  });

export const getInbound = createServerFn({ method: 'GET' }).handler(async () => {
  return prisma.inboundDoc.findMany({ orderBy: { tanggal: 'desc' } })
})

export const getOutbound = createServerFn({ method: 'GET' }).handler(async () => {
  return prisma.outboundDoc.findMany({ orderBy: { tanggal: 'desc' } })
})

export const getTransactionsBySku = createServerFn({ method: "GET" })
  .inputValidator((sku: string) => sku)
  .handler(async ({ data: sku }) => {
    const [inbound, outbound] = await Promise.all([
      prisma.inboundDoc.findMany({ where: { productSku: sku }, orderBy: { tanggal: 'desc' } }),
      prisma.outboundDoc.findMany({ where: { productSku: sku }, orderBy: { tanggal: 'desc' } }),
    ])
    return { inbound, outbound }
  });

export const getAlerts = createServerFn({ method: 'GET' }).handler(async () => {
  const products = await prisma.product.findMany({
    where: { stok: { lte: prisma.product.fields.min } },
    orderBy: { stok: 'asc' }
  })
  return products.map(p => ({
    ...p,
    status: p.stok <= 0 ? 'habis' : p.stok < (p.min / 2) ? 'kritis' : 'rendah',
    lastOrder: 'Perlu restocking'
  }))
})

export const getDashboardStats = createServerFn({ method: 'GET' }).handler(async () => {
  const [totalProducts, productsUnderMin, latestInbound, latestOutbound] = await Promise.all([
    prisma.product.count(),
    prisma.product.findMany({
      where: { stok: { lte: prisma.product.fields.min } },
      orderBy: { stok: 'asc' },
      take: 5
    }),
    prisma.inboundDoc.findMany({ orderBy: { id: 'desc' }, take: 10 }),
    prisma.outboundDoc.findMany({ orderBy: { id: 'desc' }, take: 10 }),
  ])

  const recentAlerts = productsUnderMin.map(p => ({
    ...p,
    status: p.stok <= 0 ? 'habis' : p.stok < (p.min / 2) ? 'kritis' : 'rendah'
  }))

  const transactionLog = [
    ...latestInbound.map(i => ({ ...i, logType: 'IN' as const, actor: i.penerima || 'Sistem', summary: `Menerima ${i.qty} unit ${i.productName || ''}` })),
    ...latestOutbound.map(o => ({ ...o, logType: 'OUT' as const, actor: o.picker || 'Sistem', summary: `Mengirim ${o.qty} unit ${o.productName || ''}` }))
  ].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 10)

  const barData = [
    { label: "Sen", in: 120, out: 80 },
    { label: "Sel", in: 240, out: 150 },
    { label: "Rab", in: latestInbound.length * 20, out: latestOutbound.length * 15 },
    { label: "Kam", in: 110, out: 120 },
    { label: "Jum", in: 180, out: 200 },
    { label: "Sab", in: 50, out: 30 },
    { label: "Min", in: 20, out: 10 },
  ]

  return { totalProducts, alertCount: recentAlerts.length, recentAlerts, transactionLog, barData }
})

export const getUsers = createServerFn({ method: 'GET' }).handler(async () => {
  return prisma.user.findMany({ orderBy: { nama: 'asc' } })
})

export const loginUser = createServerFn({ method: 'POST' })
  .inputValidator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const user = await prisma.user.findUnique({ where: { email: data.email } })
    if (!user || user.password !== data.password) {
      throw new Error('Email atau password salah')
    }
    const { password: _pw, ...safeUser } = user
    return safeUser
  })

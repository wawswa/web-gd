export interface Product {
  sku: string;
  nama: string;
  kategori: string;
  variant: string;
  stok: number;
  min: number;
  lokasi: string;
  harga: number;
  supplier: string;
  updated: string;
}

export interface InboundDoc {
  ref: string;
  po: string;
  supplier: string;
  items: number;
  qty: number;
  tanggal: string;
  status: string;
  penerima: string;
}

export interface OutboundDoc {
  ref: string;
  tujuan: string;
  items: number;
  qty: number;
  tanggal: string;
  status: string;
  picker: string;
}

export interface AlertItem {
  sku: string;
  nama: string;
  stok: number;
  min: number;
  status: string;
  lastOrder: string;
  kategori: string;
}

export interface User {
  nama: string;
  email: string;
  role: string;
  lokasi: string;
  status: string;
  lastLogin: string;
  inisial: string;
}

export interface Role {
  nama: string;
  user: number;
  scope: string;
  izin: number;
}

export const ROLES: Role[] = [
  { nama: 'Super Admin', user: 1, scope: 'Semua gudang', izin: 24 },
  { nama: 'Admin Gudang', user: 3, scope: 'Per gudang', izin: 18 },
  { nama: 'Manajer', user: 3, scope: 'Per gudang', izin: 14 },
  { nama: 'Staff Inbound', user: 4, scope: 'Per gudang', izin: 7 },
  { nama: 'Staff Outbound', user: 6, scope: 'Per gudang', izin: 7 },
  { nama: 'Auditor', user: 2, scope: 'Read-only', izin: 5 },
  { nama: 'Supplier', user: 14, scope: 'Portal supplier', izin: 4 },
];

export const fmtIDR = (n: number) => 'Rp ' + n.toLocaleString('id-ID');
export const fmtNum = (n: number) => n.toLocaleString('id-ID');

export function statusForStock(stok: number, min: number): { kind: string; label: string } {
  if (stok === 0) return { kind: 'danger', label: 'HABIS' };
  if (stok < min) return { kind: 'warn', label: 'RENDAH' };
  if (stok < min * 1.2) return { kind: 'warn', label: 'HAMPIR MIN' };
  return { kind: 'ok', label: 'NORMAL' };
}

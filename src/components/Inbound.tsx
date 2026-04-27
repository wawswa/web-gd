import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { Icon } from '../components/Icon';
import { PageHeader, StatusBadge } from '../components/ui';
import { fmtNum } from '../lib/data';
import { Route as InboundRoute } from '../routes/inbound/index';
import { Route as OutboundRoute } from '../routes/outbound/index';
import { createInboundDoc, createOutboundDoc } from '../lib/queries';

function TransactionModal({
  isOpen,
  onClose,
  type,
  products,
}: {
  isOpen: boolean;
  onClose: () => void;
  type: 'inbound' | 'outbound';
  products: any[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    ref: `${type === 'inbound' ? 'IN' : 'OUT'}-${Date.now().toString().slice(-6)}`,
    productSku: products[0]?.sku || '',
    qty: 1,
    po: '',
    supplier: '',
    tujuan: '',
    penerima: '',
    picker: '',
  });

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (type === 'inbound') {
        await createInboundDoc({ data: formData });
      } else {
        await createOutboundDoc({ data: formData });
      }
      router.invalidate();
      onClose();
    } catch (err) {
      alert('Gagal membuat transaksi');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h3>{type === 'inbound' ? 'Penerimaan Baru' : 'Pengiriman Baru'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Referensi</label>
            <input className="input mono" value={formData.ref} onChange={e => setFormData({ ...formData, ref: e.target.value })} required />
          </div>
          <div className="field">
            <label>Produk</label>
            <select
              className="select"
              value={formData.productSku}
              onChange={e => setFormData({ ...formData, productSku: e.target.value })}
              required
            >
              {products.map(p => (
                <option key={p.sku} value={p.sku}>{p.nama} ({p.sku})</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Quantity</label>
            <input
              className="input"
              type="number"
              min="1"
              value={formData.qty}
              onChange={e => setFormData({ ...formData, qty: parseInt(e.target.value) })}
              required
            />
          </div>

          {type === 'inbound' ? (
            <>
              <div className="field">
                <label>Nomor PO</label>
                <input className="input" value={formData.po} onChange={e => setFormData({ ...formData, po: e.target.value })} />
              </div>
              <div className="field">
                <label>Supplier</label>
                <input className="input" value={formData.supplier} onChange={e => setFormData({ ...formData, supplier: e.target.value })} />
              </div>
              <div className="field">
                <label>Penerima</label>
                <input className="input" value={formData.penerima} onChange={e => setFormData({ ...formData, penerima: e.target.value })} />
              </div>
            </>
          ) : (
            <>
              <div className="field">
                <label>Tujuan</label>
                <input className="input" value={formData.tujuan} onChange={e => setFormData({ ...formData, tujuan: e.target.value })} />
              </div>
              <div className="field">
                <label>Picker</label>
                <input className="input" value={formData.picker} onChange={e => setFormData({ ...formData, picker: e.target.value })} />
              </div>
            </>
          )}

          <div className="modal-actions" style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Batal</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Memproses...' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Inbound() {
  const { docs: inbound, products } = InboundRoute.useLoaderData();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Stok Masuk"
        subtitle="Penerimaan barang dari supplier"
        actions={
          <>
            <button className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
              <Icon name="plus" className="ico ico-sm" /> Penerimaan baru
            </button>
          </>
        }
      />

      <div className="table-wrap">
        <div className="table-toolbar">
          <div className="table-search"><Icon name="search" className="ico ico-sm" /><input placeholder="Cari barang, supplier…" /></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Nama Barang</th><th>PO</th><th>Supplier</th>
              <th className="num">Qty</th><th>Tanggal</th><th>Status</th><th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {inbound.map((i: any) => (
              <tr key={i.ref}>
                <td style={{ fontWeight: 600 }}>{i.productName || '—'}<div className="mono xsmall muted">{i.ref}</div></td>
                <td className="mono muted">{i.po}</td>
                <td>{i.supplier}</td>
                <td className="num" style={{ fontWeight: 600 }}>{fmtNum(i.qty)}</td>
                <td className="small">{i.tanggal}</td>
                <td><StatusBadge status={i.status} /></td>
                <td><button className="icon-btn"><Icon name="more" className="ico ico-sm" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        type="inbound"
        products={products}
      />
    </>
  );
}

export function Outbound() {
  const { docs: outbound, products } = OutboundRoute.useLoaderData();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Stok Keluar"
        subtitle="Pengeluaran barang untuk toko dan marketplace"
        actions={
          <>
            <button className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
              <Icon name="plus" className="ico ico-sm" /> Pengiriman baru
            </button>
          </>
        }
      />

      <div className="table-wrap">
        <div className="table-toolbar">
          <div className="table-search"><Icon name="search" className="ico ico-sm" /><input placeholder="Cari barang, tujuan…" /></div>
        </div>
        <table>
          <thead>
            <tr><th>Nama Barang</th><th>Tujuan</th><th className="num">Qty</th><th>Tanggal</th><th>Status</th><th style={{ width: 40 }}></th></tr>
          </thead>
          <tbody>
            {outbound.map((o: any) => (
              <tr key={o.ref}>
                <td style={{ fontWeight: 600 }}>{o.productName || '—'}<div className="mono xsmall muted">{o.ref}</div></td>
                <td>{o.tujuan}</td>
                <td className="num" style={{ fontWeight: 600 }}>{fmtNum(o.qty)}</td>
                <td className="small">{o.tanggal}</td>
                <td><StatusBadge status={o.status} /></td>
                <td><button className="icon-btn"><Icon name="more" className="ico ico-sm" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        type="outbound"
        products={products}
      />
    </>
  );
}

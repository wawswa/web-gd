import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/ui';
import { fmtIDR, fmtNum, statusForStock } from '../lib/data';
import { Route as ProductsRoute } from '../routes/products/index';
import { createProduct, updateProduct, deleteProduct } from '../lib/queries';

function ProductModal({
  isOpen,
  onClose,
  initialData,
  mode,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  mode: 'add' | 'edit';
}) {
  const router = useRouter();
  const [formData, setFormData] = useState(initialData ?? {
    sku: '',
    nama: '',
    variant: '',
    kategori: 'Elektronik',
    lokasi: '',
    stok: 0,
    min: 0,
    harga: 0,
    supplier: '',
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'add') {
        await createProduct({ data: { ...formData, updated: 'Baru saja' } });
      } else {
        await updateProduct({ data: { sku: initialData.sku, payload: formData } });
      }
      router.invalidate();
      onClose();
    } catch (err) {
      alert('Gagal menyimpan produk');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h3>{mode === 'add' ? 'Produk Baru' : 'Edit Produk'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>SKU</label>
            <input
              className="input"
              value={formData.sku}
              onChange={e => setFormData({ ...formData, sku: e.target.value })}
              disabled={mode === 'edit'}
              required
            />
          </div>
          <div className="field">
            <label>Nama Produk</label>
            <input
              className="input"
              value={formData.nama}
              onChange={e => setFormData({ ...formData, nama: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>Varian</label>
            <input
              className="input"
              value={formData.variant}
              onChange={e => setFormData({ ...formData, variant: e.target.value })}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field">
              <label>Kategori</label>
              <select
                className="select"
                value={formData.kategori}
                onChange={e => setFormData({ ...formData, kategori: e.target.value })}
              >
                <option>Elektronik</option>
                <option>Aksesoris</option>
                <option>Komputer</option>
                <option>Audio</option>
                <option>Fashion</option>
              </select>
            </div>
            <div className="field">
              <label>Lokasi (Rak)</label>
              <input
                className="input"
                value={formData.lokasi}
                onChange={e => setFormData({ ...formData, lokasi: e.target.value })}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field"><label>Stok</label><input className="input" type="number" value={formData.stok} onChange={e => setFormData({ ...formData, stok: parseInt(e.target.value) })} /></div>
            <div className="field"><label>Min</label><input className="input" type="number" value={formData.min} onChange={e => setFormData({ ...formData, min: parseInt(e.target.value) })} /></div>
          </div>
          <div className="field"><label>Harga (Rp)</label><input className="input" type="number" value={formData.harga} onChange={e => setFormData({ ...formData, harga: parseInt(e.target.value) })} /></div>
          <div className="field"><label>Supplier</label><input className="input" value={formData.supplier} onChange={e => setFormData({ ...formData, supplier: e.target.value })} /></div>
          <div className="modal-actions" style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Batal</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Products() {
  const router = useRouter();
  const products = ProductsRoute.useLoaderData();
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'table' | 'grid'>('table');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const filtered = products
    .filter(p => p.nama.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 10);

  async function handleDelete(sku: string) {
    if (confirm('Hapus produk ini?')) {
      await deleteProduct({ data: sku });
      router.invalidate();
    }
  }

  return (
    <>
      <PageHeader
        title="Daftar Produk & SKU"
        subtitle={`${fmtNum(products.length)} SKU terdaftar`}
        actions={
          <>
            <button className="btn btn-primary btn-sm" onClick={() => { setModalMode('add'); setEditingProduct(null); setModalOpen(true); }}>
              <Icon name="plus" className="ico ico-sm" /> Produk baru
            </button>
          </>
        }
      />

      <div className="table-wrap">
        <div className="table-toolbar">
          <div className="table-search">
            <Icon name="search" className="ico ico-sm" />
            <input
              placeholder="Cari SKU atau nama produk…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="seg" style={{ marginLeft: "auto" }}>
            <button className={view === "table" ? "active" : ""} onClick={() => setView("table")}><Icon name="list" className="ico ico-sm" /></button>
            <button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")}><Icon name="grid" className="ico ico-sm" /></button>
          </div>
        </div>

        {view === "table" ? (
          <table>
            <thead>
              <tr>
                <th>SKU</th><th>Produk</th><th>Kategori</th><th>Stok</th><th>Min</th><th>Harga</th><th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const s = statusForStock(p.stok, p.min);
                return (
                  <tr key={p.sku}>
                    <td className="mono">{p.sku}</td>
                    <td><div style={{ fontWeight: 500 }}>{p.nama}</div><div className="xsmall muted">{p.variant}</div></td>
                    <td className="muted">{p.kategori}</td>
                    <td className="num" style={{ fontWeight: 600, color: s.kind === 'danger' ? 'var(--danger)' : undefined }}>{fmtNum(p.stok)}</td>
                    <td className="num muted">{p.min}</td>
                    <td className="num">{fmtIDR(p.harga)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="icon-btn" onClick={() => { setModalMode('edit'); setEditingProduct(p); setModalOpen(true); }}><Icon name="edit" className="ico ico-sm" /></button>
                        <button className="icon-btn" onClick={() => handleDelete(p.sku)}><Icon name="trash" className="ico ico-sm" style={{ color: 'var(--danger)' }} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: 14, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
            {filtered.map((p) => (
              <div key={p.sku} className="card">
                <div style={{ padding: 12 }}>
                  <div className="mono xsmall muted">{p.sku}</div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{p.nama}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                    <span className="mono" style={{ fontWeight: 600 }}>{p.stok} <span className="muted xsmall">unit</span></span>
                    <button className="icon-btn" onClick={() => { setModalMode('edit'); setEditingProduct(p); setModalOpen(true); }}><Icon name="edit" className="ico ico-sm" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="table-pagination">
          <div>Menampilkan {filtered.length} dari {products.length} produk (maks 10)</div>
        </div>
      </div>

      <ProductModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingProduct}
        mode={modalMode}
        key={editingProduct?.sku || 'new'}
      />
    </>
  );
}

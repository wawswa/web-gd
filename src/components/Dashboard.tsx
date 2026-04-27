import { Link, useNavigate } from '@tanstack/react-router';
import { Icon } from '../components/Icon';
import { Badge, PageHeader, BarChart } from '../components/ui';
import { fmtNum } from '../lib/data';
import { Route } from '../routes/index';

export function Dashboard() {
  const navigate = useNavigate();
  const { totalProducts, alertCount, recentAlerts, transactionLog, barData } = Route.useLoaderData();

  function onNav(to: string) {
    const routeMap: Record<string, string> = {
      inbound: '/inbound',
      outbound: '/outbound',
      products: '/products',
      alerts: '/alerts',
    };
    navigate({ to: routeMap[to] ?? '/' });
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Ringkasan operasional · 27 Apr 2026`}
        actions={
          <>
            <button className="btn btn-secondary btn-sm">
              <Icon name="calendar" className="ico ico-sm" />
              7 hari terakhir
              <Icon name="chevronDown" className="ico ico-sm" />
            </button>
            <button className="btn btn-secondary btn-sm">
              <Icon name="download" className="ico ico-sm" />
              Ekspor
            </button>
          </>
        }
      />

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="stat">
          <div className="stat-label"><Icon name="package" className="ico ico-sm" /> Total SKU aktif</div>
          <div className="stat-value">{fmtNum(totalProducts)} <span className="stat-unit">item</span></div>
          <div className="stat-delta up"><Icon name="arrowUp" className="ico ico-sm" /> dari database</div>
        </div>
        <div className="stat">
          <div className="stat-label"><Icon name="alert" className="ico ico-sm" /> Stok di bawah minimum</div>
          <div className="stat-value" style={{ color: "var(--warn)" }}>{alertCount} <span className="stat-unit">SKU</span></div>
          <div className="stat-delta down"><Icon name="arrowUp" className="ico ico-sm" /> perlu perhatian</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 14, marginBottom: 14 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Pergerakan barang</div>
              <div className="card-sub">Stok masuk vs keluar, 7 hari</div>
            </div>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-2)" }}>
                <span style={{ width: 10, height: 10, background: "var(--accent)", borderRadius: 2 }} /> Masuk
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-2)" }}>
                <span style={{ width: 10, height: 10, background: "var(--text-3)", borderRadius: 2, opacity: 0.5 }} /> Keluar
              </span>
            </div>
          </div>
          <div className="card-body">
            <BarChart data={barData} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Aksi cepat</div>
              <div className="card-sub">Shortcut operasional</div>
            </div>
          </div>
          <div className="card-body" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              { icon: "inbound", label: "Terima barang", sub: "Buat stok masuk", nav: "inbound" },
              { icon: "outbound", label: "Keluarkan barang", sub: "Buat stok keluar", nav: "outbound" },
              { icon: "plus", label: "Tambah produk", sub: "SKU baru", nav: "products" },
            ].map((a) => (
              <button key={a.label} className="quick-action" onClick={() => onNav(a.nav)}>
                <div className="quick-action-head">
                  <Icon name={a.icon} className="ico ico-sm" />
                  <span>{a.label}</span>
                </div>
                <div className="xsmall muted">{a.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Stok perlu perhatian</div>
              <div className="card-sub">{recentAlerts.length} SKU di bawah atau mendekati minimum</div>
            </div>
            <Link to="/alerts" className="btn btn-ghost btn-sm">
              Lihat semua <Icon name="arrowRight" className="ico ico-sm" />
            </Link>
          </div>
          <table>
            <thead>
              <tr>
                <th>SKU / Produk</th>
                <th className="num">Stok</th>
                <th className="num">Min</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAlerts.map((a: { sku: string; nama: string; stok: number; min: number; status: string }) => {
                const pct = Math.min(100, (a.stok / a.min) * 100);
                const kind = a.status === "habis" || a.status === "kritis" ? "danger" : "warn";
                return (
                  <tr key={a.sku}>
                    <td>
                      <div style={{ fontSize: 12.5, fontWeight: 500 }}>{a.nama}</div>
                      <div className="mono xsmall muted">{a.sku}</div>
                    </td>
                    <td className="num" style={{ fontWeight: 600, color: a.stok === 0 ? "var(--danger)" : undefined }}>{a.stok}</td>
                    <td className="num muted">{a.min}</td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 100 }}>
                        <Badge kind={kind}>{a.status.toUpperCase()}</Badge>
                        <div className={`progress ${kind}`} style={{ height: 3 }}>
                          <div className="bar" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">LOG TRANSAKSI</div>
            </div>
          </div>
          <div className="card-body">
            <div className="timeline">
              {transactionLog.length === 0 && (
                <div className="muted" style={{ padding: 20, textAlign: "center", fontSize: 13 }}>Belum ada log transaksi.</div>
              )}
              {transactionLog.map((t, i) => (
                <div key={i} className={"timeline-item" + (i === 0 ? " active" : "")}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <div style={{ fontSize: 12.5 }}><strong>{t.actor}</strong> — {t.summary}</div>
                    <div className="mono xsmall muted" style={{ whiteSpace: "nowrap" }}>{t.tanggal}</div>
                  </div>
                  <div className="mono xsmall muted" style={{ marginTop: 2 }}>{t.ref} ({t.logType})</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

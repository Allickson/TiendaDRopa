import { Navigate } from 'react-router-dom'
import Estado from '../../componentes/Estado'
import { boletasApi, categoriasApi, productosApi, usuariosApi } from '../../api/servicios'
import { useSesion } from '../../context/SesionContext'
import { useCargar } from '../../utils/useCargar'
import { formatearPrecio } from '../../utils/formato'

export const STOCK_CRITICO = 3   // unidades por talla

export function resumen(boletas, productos, usuarios, categorias) {
  const vigentes = boletas.filter((b) => b.estado !== 'ANULADA')
  return {
    compras: boletas.length,
    ventas: vigentes.reduce((s, b) => s + b.total, 0),
    productos: productos.length,
    categorias: categorias.length,
    usuarios: usuarios.length,
    criticos: productos.flatMap((p) => (p.tallas || []).filter((t) => t.stock <= STOCK_CRITICO).map((t) => ({ id: p.id, nombre: p.nombre, talla: t.talla, stock: t.stock })))
  }
}

function DashboardAdmin() {
  const { datos, cargando, error, recargar } = useCargar(async () => {
    const [boletas, productos, usuarios, categorias] = await Promise.all([
      boletasApi.listar(), productosApi.listar(), usuariosApi.listar(), categoriasApi.listar()
    ])
    return resumen(boletas, productos, usuarios, categorias)
  }, [])

  return (
    <>
      <h1>Dashboard</h1>
      <p className="text-muted">Resumen de las actividades de la tienda</p>
      <Estado cargando={cargando} error={error} onReintentar={recargar} />
      {datos && (
        <>
          <div className="row g-3 mb-4">
            {[['Compras', datos.compras, 'bi-receipt'], ['Ventas', formatearPrecio(datos.ventas), 'bi-cash-coin'],
              ['Productos', datos.productos, 'bi-bag'], ['Usuarios', datos.usuarios, 'bi-people']].map(([t, v, i]) => (
              <div className="col-6 col-lg-3" key={t}><div className="card text-center h-100"><div className="card-body">
                <i className={`bi ${i} fs-2 text-primary`}></i><h5 className="card-title mt-2">{t}</h5><p className="fs-4 mb-0">{v}</p>
              </div></div></div>
            ))}
          </div>
          <h2 className="fs-4">Tallas con stock crítico (≤ {STOCK_CRITICO})</h2>
          {datos.criticos.length === 0 ? <p className="text-muted">No hay tallas con stock crítico.</p> : (
            <ul className="list-group">{datos.criticos.map((p) => <li key={`${p.id}-${p.talla}`} className="list-group-item d-flex justify-content-between">{p.nombre} · talla {p.talla}<span className="badge text-bg-warning">{p.stock}</span></li>)}</ul>
          )}
        </>
      )}
    </>
  )
}

// El vendedor no tiene dashboard: va directo a las órdenes (y no se piden datos que no puede ver)
export default function Dashboard() {
  const { usuario } = useSesion()
  if (usuario.rol === 'VENDEDOR') return <Navigate to="/admin/ordenes" replace />
  return <DashboardAdmin />
}

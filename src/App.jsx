import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './componentes/Layout'
import AdminLayout from './componentes/AdminLayout'
import RutaProtegida from './componentes/RutaProtegida'
import Home from './paginas/Home'
import Ofertas from './paginas/Ofertas'
import Categorias from './paginas/Categorias'
import ProductosCatalogo from './paginas/Productos'
import Producto from './paginas/Producto'
import Carrito from './paginas/Carrito'
import Comprar from './paginas/Comprar'
import CompraOk from './paginas/CompraOk'
import CompraError from './paginas/CompraError'
import IniciarSesion from './paginas/IniciarSesion'
import CrearSesion from './paginas/CrearSesion'
import Nosotros from './paginas/Nosotros'
import Blog from './paginas/Blog'
import BlogDetalle from './paginas/BlogDetalle'
import Contacto from './paginas/Contacto'
import Perfil from './paginas/Perfil'
import MisCompras from './paginas/MisCompras'
import NoEncontrado from './paginas/NoEncontrado'
import Dashboard from './paginas/admin/Dashboard'
import Ordenes from './paginas/admin/Ordenes'
import OrdenDetalle from './paginas/admin/OrdenDetalle'
import Productos from './paginas/admin/Productos'
import ProductoDetalleAdmin from './paginas/admin/ProductoDetalleAdmin'
import ProductoForm from './paginas/admin/ProductoForm'
import CategoriasAdmin from './paginas/admin/Categorias'
import Usuarios from './paginas/admin/Usuarios'
import UsuarioForm from './paginas/admin/UsuarioForm'

const soloAdmin = (elemento) => <RutaProtegida roles={['ADMIN']}>{elemento}</RutaProtegida>

export default function App() {
  return (
    <Routes>
      {/* Tienda (cliente y visitantes) */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="ofertas" element={<Ofertas />} />
        <Route path="categorias" element={<Categorias />} />
        <Route path="productos" element={<ProductosCatalogo />} />
        <Route path="buscar" element={<Navigate to="/productos" replace />} />
        <Route path="producto/:id" element={<Producto />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="nosotros" element={<Nosotros />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:id" element={<BlogDetalle />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="iniciar-sesion" element={<IniciarSesion />} />
        <Route path="crear-sesion" element={<CrearSesion />} />

        {/* Requieren sesión */}
        <Route path="comprar" element={<RutaProtegida><Comprar /></RutaProtegida>} />
        <Route path="compra-ok" element={<RutaProtegida><CompraOk /></RutaProtegida>} />
        <Route path="compra-error" element={<RutaProtegida><CompraError /></RutaProtegida>} />
        <Route path="perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />
        <Route path="mis-compras" element={<RutaProtegida><MisCompras /></RutaProtegida>} />

        {/* Panel: ADMIN y VENDEDOR entran; cada ruta interna define quién más */}
        <Route path="admin" element={<RutaProtegida roles={['ADMIN', 'VENDEDOR']}><AdminLayout /></RutaProtegida>}>
          <Route index element={<Dashboard />} />
          <Route path="ordenes" element={<Ordenes />} />
          <Route path="ordenes/:id" element={<OrdenDetalle />} />
          <Route path="productos" element={<Productos />} />
          <Route path="productos/nuevo" element={soloAdmin(<ProductoForm />)} />
          <Route path="productos/:id" element={<ProductoDetalleAdmin />} />
          <Route path="productos/:id/editar" element={soloAdmin(<ProductoForm />)} />
          <Route path="categorias" element={soloAdmin(<CategoriasAdmin />)} />
          <Route path="usuarios" element={soloAdmin(<Usuarios />)} />
          <Route path="usuarios/nuevo" element={soloAdmin(<UsuarioForm />)} />
          <Route path="usuarios/:id/editar" element={soloAdmin(<UsuarioForm />)} />
        </Route>

        <Route path="inicio" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  )
}

import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { categoriasApi } from '../api/servicios'
import { useSesion } from '../context/SesionContext'
import { useCarrito } from '../context/CarritoContext'
import { useCargar } from '../utils/useCargar'
import { formatearPrecio } from '../utils/formato'
import Footer from './Footer'
import Aviso from './Aviso'

export default function Layout() {
  const { usuario, autenticado, esPersonal, logout } = useSesion()
  const { total, cantidad } = useCarrito()
  const { datos: categorias } = useCargar(() => categoriasApi.listar(), [])
  const [texto, setTexto] = useState('')
  const navegar = useNavigate()

  const buscar = (e) => {
    e.preventDefault()
    const q = texto.trim()
    navegar(q ? `/productos?q=${encodeURIComponent(q)}` : '/productos')
  }

  return (
    <>
      <nav className="navbar navbar-expand-xl navbar-dark navbar-tienda">
        <div className="container-xxl">
          <Link className="navbar-brand" to="/"><img src="/img/logo.png" alt="Pinkie, inicio" height="40" /></Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal"
            aria-controls="menuPrincipal" aria-expanded="false" aria-label="Abrir menú">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="menuPrincipal">
            <ul className="navbar-nav me-auto nav-compacta">
              <li className="nav-item"><NavLink className="nav-link" to="/" end>Inicio</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/productos">Productos</NavLink></li>
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#categorias" role="button" data-bs-toggle="dropdown" aria-expanded="false"
                  onClick={(e) => e.preventDefault()}>Categorías</a>
                <ul className="dropdown-menu">
                  <li><Link className="dropdown-item" to="/categorias">Ver todas</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  {(categorias || []).map((c) => <li key={c.id}><Link className="dropdown-item" to={`/categorias?id=${c.id}`}>{c.nombre}</Link></li>)}
                </ul>
              </li>
              <li className="nav-item"><NavLink className="nav-link" to="/ofertas">Ofertas</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/nosotros">Nosotros</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/blog">Blog</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/contacto">Contacto</NavLink></li>
            </ul>
            <form className="d-flex buscador-navbar my-2 my-xl-0 me-xl-2" role="search" onSubmit={buscar}>
              <input className="form-control form-control-sm me-1" type="search" placeholder="Buscar" aria-label="Buscar productos"
                value={texto} onChange={(e) => setTexto(e.target.value)} />
              <button className="btn btn-light btn-sm" type="submit">Buscar</button>
            </form>
            <ul className="navbar-nav align-items-xl-center gap-xl-2 text-nowrap">
              <li className="nav-item">
                <NavLink className="nav-link" to="/carrito">
                  <i className="bi bi-cart" aria-hidden="true"></i><span className="visually-hidden">Carrito</span>{' '}
                  <span className="badge rounded-pill text-bg-light">{cantidad}</span> {formatearPrecio(total)}
                </NavLink>
              </li>
              {autenticado ? (
                <>
                  {esPersonal && <li className="nav-item"><NavLink className="nav-link" to="/admin">{usuario.rol === 'ADMIN' ? 'Admin' : 'Panel'}</NavLink></li>}
                  {!esPersonal && <li className="nav-item"><NavLink className="nav-link" to="/mis-compras">Mis compras</NavLink></li>}
                  <li className="nav-item"><Link className="navbar-text text-white text-decoration-none" to="/perfil">Hola, {usuario.nombre.split(' ')[0]}</Link></li>
                  <li className="nav-item"><button className="btn btn-outline-light btn-sm" onClick={() => { logout(); navegar('/') }}>Salir</button></li>
                </>
              ) : (
                <>
                  <li className="nav-item"><Link className="btn btn-outline-light btn-sm" to="/iniciar-sesion">Iniciar sesión</Link></li>
                  <li className="nav-item"><Link className="btn btn-light btn-sm" to="/crear-sesion">Crear cuenta</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
      <main><Outlet /></main>
      <Footer />
      <Aviso />
    </>
  )
}

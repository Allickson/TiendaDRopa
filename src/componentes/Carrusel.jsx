import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

/** Carrusel simple hecho en React (cambia solo cada 5 segundos). slides: [{ imagen, titulo, texto, a }] */
export default function Carrusel({ slides, intervaloMs = 5000 }) {
  const [actual, setActual] = useState(0)
  const total = slides.length

  useEffect(() => {
    if (total < 2) return undefined
    const t = setInterval(() => setActual((a) => (a + 1) % total), intervaloMs)
    return () => clearInterval(t)
  }, [total, intervaloMs])

  const ir = (n) => setActual((n + total) % total)
  return (
    <div className="carrusel position-relative" aria-roledescription="carrusel">
      {slides.map((s, i) => (
        <div key={s.titulo} className={`carrusel-slide ${i === actual ? 'activo' : ''}`} aria-hidden={i !== actual}>
          <img src={s.imagen} alt={s.titulo} className="carrusel-img" />
          <div className="carrusel-texto">
            <h2>{s.titulo}</h2>
            <p className="d-none d-sm-block">{s.texto}</p>
            {s.a && <Link to={s.a} className="btn btn-primary">Ver más</Link>}
          </div>
        </div>
      ))}
      {total > 1 && (
        <>
          <button type="button" className="carrusel-btn izq" aria-label="Anterior" onClick={() => ir(actual - 1)}><i className="bi bi-chevron-left"></i></button>
          <button type="button" className="carrusel-btn der" aria-label="Siguiente" onClick={() => ir(actual + 1)}><i className="bi bi-chevron-right"></i></button>
          <div className="carrusel-puntos">
            {slides.map((s, i) => (
              <button key={s.titulo} type="button" aria-label={`Ir a ${s.titulo}`} className={i === actual ? 'activo' : ''} onClick={() => setActual(i)}></button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

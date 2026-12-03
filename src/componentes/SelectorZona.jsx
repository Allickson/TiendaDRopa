import Campo from './Campo'
import { regiones, comunasDeRegion } from '../data/zonas'

// Región y comuna dependientes: al cambiar la región se limpia la comuna.
// Trabaja con los NOMBRES (es lo que se guarda en el backend).
export default function SelectorZona({ region, comuna, onRegion, onComuna, errorRegion, errorComuna }) {
  const regionObj = regiones.find((r) => r.nombre === region)
  const comunas = regionObj ? comunasDeRegion(regionObj.id) : []
  return (
    <div className="row">
      <div className="col-md-6">
        <Campo as="select" id="region" etiqueta="Región" obligatorio value={region} error={errorRegion}
          onChange={(e) => { onRegion(e.target.value); onComuna('') }}>
          <option value="">Seleccione la región</option>
          {regiones.map((r) => <option key={r.id} value={r.nombre}>{r.nombre}</option>)}
        </Campo>
      </div>
      <div className="col-md-6">
        <Campo as="select" id="comuna" etiqueta="Comuna" obligatorio value={comuna} error={errorComuna}
          disabled={!regionObj} onChange={(e) => onComuna(e.target.value)}>
          <option value="">Seleccione la comuna</option>
          {comunas.map((c) => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
        </Campo>
      </div>
    </div>
  )
}

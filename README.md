# Tienda de Ropa – Frontend (React + Bootstrap)

Frontend de la tienda online (DSY1104 Desarrollo Fullstack II). Se conecta al backend Spring Boot por API REST con autenticación JWT y roles.

## Requisitos
- Node.js 20 o superior
- Backend corriendo en `http://localhost:8080` (ver el repositorio del backend)

## Cómo ejecutarlo
```bash
npm install
npm run dev        # abre http://localhost:5173
```
Si el backend está en otra dirección, crea un archivo `.env`:
```
VITE_API_URL=http://localhost:8080/api/v1
```

## Pruebas unitarias (Jasmine + Karma)
```bash
npm test           # 71 pruebas + reporte de cobertura en coverage/html/index.html
```

## Cuentas de prueba (las crea el backend)
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@tienda.cl | admin123 |
| Vendedor | vendedor@tienda.cl | vende123 |
| Cliente | cliente@tienda.cl | cliente123 |

## Qué incluye
- Tienda: inicio con carrusel, categorías, ofertas, búsqueda, detalle de producto, carrito (localStorage), pago con región/comuna, mis compras, registro (RUN módulo 11) e inicio de sesión, Nosotros, Blog y Contacto.
- Sesión: tokens JWT en localStorage (persiste al recargar) con renovación automática por refresh token.
- Restricciones por rol: `RutaProtegida` y menús según rol. Vendedor: solo productos y órdenes (lectura). Administrador: todo. Cliente: solo la tienda.
- Panel: dashboard, órdenes, productos, categorías y usuarios.

## Estructura
```
src/api          cliente fetch (http.js) y servicios por recurso
src/context      SesionContext y CarritoContext
src/componentes  Layout, RutaProtegida, AdminLayout, ProductCard, Campo...
src/paginas      pantallas de la tienda y paginas/admin
src/utils        validaciones, carrito, formato, jwt, almacenamiento
src/tests        pruebas Jasmine/Karma
```

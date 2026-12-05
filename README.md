# web-rshn – Página web informativa de la Red de Salud Huaylas Norte

Sitio estático (HTML5, CSS3 y JavaScript, sin frameworks) con tres módulos:
**Noticias**, **Cronograma de actividades** y **Contáctanos**. Proyecto del curso
Herramientas de Desarrollo (UTP, 2026 – Ciclo 2 Agosto).

- Sitio en línea: https://jl-dev-ing.github.io/web-rshn/
- Repositorio: https://github.com/JL-dev-ing/web-rshn

## Estructura

```
web-rshn/
├── index.html · noticias.html · cronograma.html · contactanos.html
├── css/estilos.css        estilos y diseño responsive
├── js/main.js             menú, carga de JSON, filtros y validación
├── data/noticias.json     contenido de Noticias
├── data/actividades.json  contenido del Cronograma
├── img/logo.svg
├── scripts/validar-datos.js        validación de los JSON
├── .github/workflows/validar.yml   integración continua (GitHub Actions)
├── .htaccess · .gitignore · README.md
```

## Cómo publicar una noticia o actividad

1. `git switch develop && git pull`
2. `git switch -c feature/<descripcion>`
3. Editar `data/noticias.json` o `data/actividades.json` (fechas en formato `AAAA-MM-DD`).
4. `node scripts/validar-datos.js` → debe terminar en «Datos correctos».
5. `git add data/ && git commit -m "feat(contenido): <descripción>"` y `git push`.
6. Abrir un pull request hacia `develop`; tras la revisión, integrar `develop` en `main` y etiquetar.
7. En la Terminal de cPanel: `cd ~/public_html && git pull origin main`.

## Ver el sitio en local

Los datos se leen con `fetch`, por lo que el sitio debe abrirse desde un servidor
(por ejemplo, la extensión Live Server de VS Code o `python -m http.server`), no con doble clic.

## Ramas

| Rama | Uso |
|---|---|
| `main` | Versión estable que se publica en cPanel (etiquetas `vX.Y.Z`) |
| `develop` | Integra los módulos terminados |
| `feature/*` | Una rama por módulo o por contenido nuevo |
| `release/*` | Preparación de una versión |
| `hotfix/*` | Correcciones urgentes sobre `main` |

## Versiones

- **v1.2.0** – Nuevo diseño del portal: barra superior, columna lateral en Inicio, noticias en lista y cronograma en tabla.
- **v1.1.1** – En Inicio, «Próximas actividades» muestra solo las actividades desde la fecha actual (INC-05).
- **v1.1.0** – Publica la noticia del tamizaje por el Día Mundial del Sida.
- **v1.0.1** – Corrige el desfase de un día en las fechas, el mensaje del cronograma sin resultados y la validación de nombres vacíos.
- **v1.0.0** – Primera versión estable: Noticias, Cronograma y Contáctanos.

> Teléfonos y datos del directorio son referenciales del prototipo.

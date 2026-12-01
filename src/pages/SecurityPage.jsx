import usePageTitle from '../hooks/usePageTitle.js'
import '../styles/security.css'

const REPO = 'https://github.com/benjaminrm38/coffee-and-candles'
const source = (path) => REPO + '/blob/main/' + path

function SourceLink({ href, children }) {
  return <a className="security-source" href={href}>{children}<span aria-hidden="true"> ↗</span></a>
}

function Rule({ title, children }) {
  return (
    <article className="security-rule">
      <h3>{title}</h3>
      <div>{children}</div>
    </article>
  )
}

export default function SecurityPage() {
  usePageTitle('Seguridad y confianza')

  return (
    <article className="page security-page">
      <header className="security-hero">
        <p className="security-kicker">EL CUIDADO DEL DIARIO</p>
        <h1 id="security-title">Seguridad y confianza</h1>
        <p className="security-hero__lead">
          Una guía clara de quién puede ver cada parte del diario, cómo se trata la información y qué evidencia técnica publica el proyecto.
        </p>
        <p className="security-hero__note">
          La revisión de solo lectura del proyecto Supabase conectado, realizada el 1 de diciembre de 2026, comprobó el estado de RLS, los disparadores y sus privilegios. Es una fotografía de ese momento, no una auditoría independiente ni una verificación de todas las solicitudes en producción.
        </p>
      </header>

      <nav className="security-index" aria-label="En esta página">
        <span className="security-index__label">EN ESTA PÁGINA</span>
        <a href="#acceso">01 · Acceso</a>
        <a href="#datos">02 · Datos</a>
        <a href="#operacion">03 · Operación</a>
        <a href="#evidencias">04 · Evidencias</a>
        <a href="#contacto">05 · Contacto</a>
      </nav>

      <section className="security-section" id="acceso" aria-labelledby="security-access-title">
        <div className="security-section__intro">
          <p className="security-number">01 / ACCESO</p>
          <h2 id="security-access-title">¿Quién puede acceder?</h2>
          <p>En la revisión del 1 de diciembre de 2026, las tablas públicas del diario y The Society tenían RLS habilitado y sus políticas estaban instaladas. La autorización se aplica fila a fila en Postgres; la revisión no sustituye pruebas con cuentas distintas.</p>
        </div>
        <div className="security-section__body">
          <Rule title="Perfil y fotografías">
            <p>Los campos de <code>profiles</code> se pueden leer públicamente; cada persona solo puede editar su perfil. La tabla no incluye el correo de Auth. Las imágenes del bucket <code>avatars</code> también son públicas y solo su propietario puede subirlas, reemplazarlas o borrarlas dentro de su carpeta.</p>
            <SourceLink href={source('supabase/schema.sql')}>Reglas de perfiles</SourceLink>
            <SourceLink href={source('supabase/profile-media.sql')}>Reglas de imágenes</SourceLink>
          </Rule>
          <Rule title="Biblioteca y entradas">
            <p>Las entradas se crean como privadas. Solo el propietario puede leer y gestionar las privadas; las entradas marcadas como públicas pueden leerse sin iniciar sesión. Un libro asociado a una entrada pública también puede quedar visible.</p>
            <SourceLink href={source('supabase/schema.sql')}>Reglas de libros y entradas</SourceLink>
          </Rule>
          <Rule title="The Society">
            <p>Las publicaciones, comentarios, clubes y eventos se definen como visibles para cuentas autenticadas. Los mensajes directos solo se pueden leer por el remitente o el destinatario. El repositorio no documenta cifrado de extremo a extremo.</p>
            <SourceLink href={source('supabase/social.sql')}>Reglas sociales</SourceLink>
            <SourceLink href={source('supabase/community.sql')}>Reglas de clubes, mensajes y eventos</SourceLink>
          </Rule>
        </div>
      </section>

      <section className="security-section" id="datos" aria-labelledby="security-data-title">
        <div className="security-section__intro">
          <p className="security-number">02 / DATOS</p>
          <h2 id="security-data-title">¿Qué datos se usan?</h2>
          <p>Los datos del diario y de la comunidad se guardan en Supabase. Los libros se consultan en un servicio externo.</p>
        </div>
        <div className="security-section__body">
          <Rule title="Búsqueda bibliográfica">
            <p>La búsqueda del catálogo envía a Open Library los parámetros <code>q</code>, <code>limit</code> y <code>fields</code>. El código de búsqueda no añade explícitamente correo, biografía, notas ni citas a esa solicitud.</p>
            <SourceLink href={source('src/lib/openLibrary.js')}>Parámetros que envía la aplicación</SourceLink>
            <SourceLink href="https://openlibrary.org/developers/api">Documentación de la API de Open Library</SourceLink>
          </Rule>
          <Rule title="Borrado de cuenta">
            <p>La función de borrado elimina la cuenta autenticada y el esquema usa relaciones en cascada para borrar su perfil y registros vinculados. La aplicación elimina primero el avatar y la portada guardados en el bucket. El repositorio no fija un plazo de retención para copias del proveedor.</p>
            <SourceLink href={source('supabase/schema.sql')}>Función SQL de borrado</SourceLink>
            <SourceLink href={source('src/data/supabaseStore.js')}>Flujo de borrado de la aplicación</SourceLink>
          </Rule>
          <div className="security-gap" role="note">
            <strong>Retención de datos:</strong> el proyecto Supabase revisado está en la región <code>eu-west-1</code>. No se verificaron los plazos reales de retención o eliminación de las copias de seguridad del proveedor.
            <SourceLink href={source('docs/DESPLIEGUE.md')}>Guía de despliegue y copias</SourceLink>
          </div>
        </div>
      </section>

      <section className="security-section" id="operacion" aria-labelledby="security-operations-title">
        <div className="security-section__intro">
          <p className="security-number">03 / OPERACIÓN</p>
          <h2 id="security-operations-title">¿Cómo se aplican los controles?</h2>
          <p>El cliente no es la frontera de seguridad: las reglas de acceso deben mantenerse en la base de datos y en el proveedor de despliegue.</p>
        </div>
        <div className="security-section__body">
          <Rule title="Claves y acceso a datos">
            <p>La aplicación usa una clave pública de Supabase en el navegador. La guía prohíbe poner la clave secreta o <code>service_role</code> en el cliente. RLS aplica las reglas de acceso en Postgres.</p>
            <SourceLink href={source('SECURITY.md')}>Política de seguridad del repositorio</SourceLink>
            <SourceLink href={source('supabase/schema.sql')}>Esquema con políticas RLS</SourceLink>
          </Rule>
          <Rule title="Funciones con privilegios">
            <p>Los disparadores de actualización, propiedad de entradas y alta de usuarios tienen un <code>search_path</code> fijo y no aceptan llamadas RPC directas de clientes. Se conservan <code>delete_my_account()</code> y <code>record_reading_session()</code> como funciones privilegiadas para acciones de la aplicación; solo las ejecuta una cuenta autenticada y cada función valida la sesión o propiedad correspondiente.</p>
            <SourceLink href={source('supabase/security-hardening.sql')}>Endurecimiento aplicado</SourceLink>
            <SourceLink href={source('supabase/reading-sessions.sql')}>Registro seguro de sesiones</SourceLink>
          </Rule>
          <Rule title="Cabeceras del servidor">
            <p><code>nginx.conf</code> define <code>X-Content-Type-Options</code>, <code>X-Frame-Options</code> y <code>Referrer-Policy</code>. <code>vercel.json</code> solo contiene la regla de rutas de la aplicación. No hay una política CSP definida en esos archivos; la cabecera enviada por un despliegue real no se ha verificado.</p>
            <SourceLink href={source('nginx.conf')}>Cabeceras de Nginx</SourceLink>
            <SourceLink href={source('vercel.json')}>Configuración de rutas de Vercel</SourceLink>
          </Rule>
        </div>
      </section>

      <section className="security-section" id="evidencias" aria-labelledby="security-evidence-title">
        <div className="security-section__intro">
          <p className="security-number">04 / EVIDENCIAS</p>
          <h2 id="security-evidence-title">¿Qué se ha comprobado?</h2>
          <p>Las pruebas disponibles son automatizadas y tienen un alcance concreto.</p>
        </div>
        <div className="security-section__body">
          <Rule title="Pruebas del repositorio">
            <p>El workflow ejecuta pruebas de la aplicación, compilación e integración con Postgres y PostgREST. Esa integración prepara <code>schema.sql</code>, <code>security-hardening.sql</code> y <code>reading-sessions.sql</code>, y comprueba que las funciones de disparador no sean invocables por clientes. No prepara las migraciones sociales, de comunidad ni de imágenes.</p>
            <SourceLink href={source('.github/workflows/ci.yml')}>Pasos definidos en CI</SourceLink>
            <SourceLink href={source('tests/integration/supabaseStore.pg.test.js')}>Pruebas de integración RLS</SourceLink>
          </Rule>
          <div className="security-gap security-gap--evidence" role="note">
            <strong>Alcance y límites.</strong> La inspección de Supabase confirmó las políticas y los privilegios consultados el 1 de diciembre de 2026; no prueba cada flujo de la aplicación en producción. Las pruebas automatizadas tampoco equivalen a una auditoría independiente. En los materiales revisados no se documentan certificaciones ni un informe de terceros; por eso esta página no muestra insignias de certificación.
          </div>
        </div>
      </section>

      <section className="security-section security-section--last" id="contacto" aria-labelledby="security-contact-title">
        <div className="security-section__intro">
          <p className="security-number">05 / CONTACTO</p>
          <h2 id="security-contact-title">¿Has encontrado un problema?</h2>
          <p>Los avisos de seguridad deben mantenerse privados mientras se revisan.</p>
        </div>
        <div className="security-section__body security-contact">
          <p>No abras una incidencia pública con detalles de una vulnerabilidad. La guía del proyecto indica usar la sección Security del repositorio para reportarla de forma privada si la opción está habilitada. Si no aparece, la guía indica contactar al propietario. La política dice que se intentará responder en pocos días; no se publica una dirección de correo de seguridad.</p>
          <p className="security-contact__links">
            <a className="security-button" href={REPO + '/security'}>Abrir Security en GitHub</a>
            <SourceLink href={source('SECURITY.md')}>Leer la guía de reporte</SourceLink>
            <a href="https://github.com/benjaminrm38">Contactar al propietario en GitHub</a>
          </p>
        </div>
      </section>

      <aside className="security-pending" aria-labelledby="security-pending-title">
        <p className="security-number">PARA COMPLETAR ESTA PÁGINA</p>
        <h2 id="security-pending-title">Datos que faltan publicar</h2>
        <ul>
          <li>Plazos reales de retención o eliminación de copias de seguridad del proyecto desplegado.</li>
          <li>Cabeceras HTTP que responde el dominio activo; se conocen las declaradas en archivos, no se verificó la respuesta del despliegue.</li>
          <li>La protección contra contraseñas filtradas está desactivada en el proyecto revisado; Supabase la ofrece en Pro y superiores, por lo que queda pendiente habilitarla cuando esté disponible. <a href="https://supabase.com/docs/guides/auth/password-security">Documentación de Supabase</a>.</li>
          <li>Un informe independiente, si se encarga alguno, con su fecha, alcance y proveedor.</li>
          <li>Confirmar que el repositorio tiene habilitado el reporte privado de vulnerabilidades y publicar una dirección de seguridad dedicada, si se añade.</li>
          <li>Un inventario completo de proveedores y sus condiciones; el proyecto menciona Supabase y Open Library, pero no publica un registro integral.</li>
          <li>El archivo de referencia <code>reference.webp</code> solicitado para comparar la composición visual no venía adjunto.</li>
        </ul>
        <p className="security-pending__foot">No se han rellenado estos datos con valores estimados.</p>
      </aside>

      <p className="security-page__closing">
        Esta página combina controles del repositorio con una revisión puntual de solo lectura del proyecto Supabase conectado. No es una certificación ni una garantía legal o de seguridad futura de una instancia concreta.
      </p>
    </article>
  )
}

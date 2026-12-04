import { getGlobal } from '@/lib/queries'
import { getDict } from '@/lib/request'
import { linkHref, SmartLink } from './Header'

const REDES: Record<string, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  x: 'X',
}

export async function SiteFooter() {
  const footer = await getGlobal('footer', 2)
  const d = await getDict()

  return (
    <footer className="site-footer">
      <div className="row site-footer__cols">
        {footer.columnas?.map((col) => (
          <section key={col.id} className="widget">
            {col.titulo && <h4>{col.titulo}</h4>}
            <ul>
              {col.enlaces?.map((l) => (
                <li key={l.id}>
                  <SmartLink href={linkHref(l)}>{l.label}</SmartLink>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {!!footer.redes?.length && (
          <section className="widget">
            <h4>{d.followUs}</h4>
            <ul>
              {footer.redes.map((r) => (
                <li key={r.id}>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    {REDES[r.red] ?? r.red}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="widget widget--text">
          {footer.horario && <p>{footer.horario}</p>}
          {footer.direccion && <p className="pre">{footer.direccion}</p>}
          {!!footer.telefonos?.length && <p>☎ {footer.telefonos.map((t) => t.numero).join(', ')}</p>}
        </section>
      </div>
      <p className="site-footer__copy">escueladeartenúmerodiez {new Date().getFullYear()}</p>
    </footer>
  )
}

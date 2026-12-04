import Link from 'next/link'
import type { Where } from 'payload'
import type { Page as PageDoc } from '@/payload-types'
import { linkHref, SmartLink } from './Header'
import { PostTile, RichText } from './parts'
import { getCiclosByArea, getDocumentos, getGlobal, getPartners, getPostsPage, getTramites } from '@/lib/queries'
import { cicloUrl, imgSrc, relUrl } from '@/lib/urls'

type Block = NonNullable<PageDoc['layout']>[number]
type Of<T extends Block['blockType']> = Extract<Block, { blockType: T }>

const id = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number | null | undefined))

export const CATEGORIAS_TRAMITE: Record<string, string> = {
  matricula: 'Matrícula',
  becas: 'Becas',
  evaluacion: 'Evaluación',
  'titulos-certificados': 'Títulos y certificados',
  expediente: 'Expediente',
  acceso: 'Acceso',
}

const SECRETARIA = '/la-escuela-de-arte-numero-diez/secretaria'

/* ------------------------------------------------------------------ blocks */

async function ListaDocumentos({ b }: { b: Of<'listaDocumentos'> }) {
  const ajustes = b.soloCursoVigente ? await getGlobal('ajustes', 0) : null
  const docs = await getDocumentos(
    b.modo === 'manual'
      ? { ids: (b.documentos ?? []).map(id).filter((x): x is number => !!x) }
      : { tipo: b.tipo, curso: (id(ajustes?.cursoVigente) as number | undefined) ?? null },
  )
  return (
    <section className="block">
      {b.titulo && <h2>{b.titulo}</h2>}
      {docs.length === 0 ? (
        <p className="muted">No hay documentos publicados.</p>
      ) : (
        <ul className="doc-list">
          {docs.map((d) => (
            <li key={d.id}>
              <a href={relUrl(d.url)} target="_blank" rel="noreferrer">
                {d.titulo}
              </a>
              <span className="muted"> · PDF{d.filesize ? ` · ${Math.round(d.filesize / 1024)} KB` : ''}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

async function ListaPosts({ b }: { b: Of<'listaPosts'> }) {
  const and: Where[] = []
  if (b.blog) and.push({ blog: { equals: id(b.blog) } })
  if (b.categoria) and.push({ categorias: { in: [id(b.categoria)] } })
  if (b.area) and.push({ areas: { in: [id(b.area)] } })
  const { docs } = await getPostsPage(and.length ? { and } : {}, 1, b.limite ?? 6)
  return (
    <section className="block">
      {b.titulo && <h2>{b.titulo}</h2>}
      <div className="grid-2">
        {docs.map((p) => (
          <PostTile key={p.id} post={p} />
        ))}
      </div>
    </section>
  )
}

async function ListaCiclos({ b }: { b: Of<'listaCiclos'> }) {
  const areaId = id(b.area)
  const ciclos = areaId ? await getCiclosByArea(areaId) : []
  return (
    <section className="block">
      {b.titulo && <h2>{b.titulo}</h2>}
      <ul className="link-list">
        {ciclos.map((c) => (
          <li key={c.id}>
            <Link href={cicloUrl(c)}>{c.nombre}</Link>
            {c.titulacion && <span className="muted"> · {c.titulacion}</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}

export async function ListaTramites({ categoria, titulo }: { categoria?: string | null; titulo?: string | null }) {
  const tramites = await getTramites(categoria)
  const grupos = new Map<string, typeof tramites>()
  for (const t of tramites) grupos.set(t.categoria, [...(grupos.get(t.categoria) ?? []), t])
  return (
    <section className="block">
      {titulo && <h2>{titulo}</h2>}
      {[...grupos].map(([cat, lista]) => (
        <div key={cat} className="tramite-group">
          {!categoria && <h3>{CATEGORIAS_TRAMITE[cat] ?? cat}</h3>}
          <ul className="link-list">
            {lista.map((t) => (
              <li key={t.id}>
                <Link href={`${SECRETARIA}/${t.slug}`}>{t.titulo}</Link>
                {t.resumen && <span className="muted"> — {t.resumen}</span>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

function Galeria({ b }: { b: Of<'galeria'> }) {
  return (
    <section className="block gallery">
      {b.imagenes.map((m) =>
        typeof m === 'object' ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={m.id} src={imgSrc(m, 'card') ?? ''} alt={m.alt} loading="lazy" />
        ) : null,
      )}
    </section>
  )
}

function Acordeon({ b }: { b: Of<'acordeon'> }) {
  return (
    <section className="block faq">
      {b.items?.map((it) => (
        <details key={it.id}>
          <summary>{it.pregunta}</summary>
          <RichText data={it.respuesta} />
        </details>
      ))}
    </section>
  )
}

function Enlaces({ b }: { b: Of<'enlaces'> }) {
  return (
    <section className="block">
      {b.titulo && <h2>{b.titulo}</h2>}
      <div className="link-cards">
        {b.items?.map((it) => (
          <SmartLink key={it.id} href={linkHref(it)} className="link-card">
            <strong>{it.label}</strong>
            {it.descripcion && <span>{it.descripcion}</span>}
          </SmartLink>
        ))}
      </div>
    </section>
  )
}

async function ListaPartners({ b }: { b: Of<'listaPartners'> }) {
  const partners = await getPartners()
  return (
    <section className="block">
      {b.titulo && <h2>{b.titulo}</h2>}
      <table className="horas">
        <thead>
          <tr>
            <th>Centro</th>
            <th>País</th>
            <th>Ciudad</th>
          </tr>
        </thead>
        <tbody>
          {partners.map((p) => (
            <tr key={p.id}>
              <td>
                {p.web ? (
                  <a href={p.web} target="_blank" rel="noreferrer">
                    {p.nombre}
                  </a>
                ) : (
                  p.nombre
                )}
              </td>
              <td>{p.pais}</td>
              <td>{p.ciudad}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

/* ------------------------------------------------------------------ render */

export function RenderBlocks({ blocks }: { blocks?: PageDoc['layout'] }) {
  return (
    <>
      {blocks?.map((b) => {
        switch (b.blockType) {
          case 'hero':
            return (
              <header key={b.id} className="block hero">
                {b.subtitulo && <p className="lead">{b.subtitulo}</p>}
              </header>
            )
          case 'textoRico':
            return <RichText key={b.id} data={b.contenido} />
          case 'listaDocumentos':
            return <ListaDocumentos key={b.id} b={b} />
          case 'listaPosts':
            return <ListaPosts key={b.id} b={b} />
          case 'listaCiclos':
            return <ListaCiclos key={b.id} b={b} />
          case 'listaTramites':
            return <ListaTramites key={b.id} categoria={b.categoria} titulo={b.titulo} />
          case 'galeria':
            return <Galeria key={b.id} b={b} />
          case 'acordeon':
            return <Acordeon key={b.id} b={b} />
          case 'enlaces':
            return <Enlaces key={b.id} b={b} />
          case 'listaPartners':
            return <ListaPartners key={b.id} b={b} />
          default:
            return null
        }
      })}
    </>
  )
}


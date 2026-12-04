'use client'

import { useRowLabel } from '@payloadcms/ui'

/**
 * Array row titles styled so collapsed lists scan like a table:
 * modules → "[1º] Fotografía · 2 h/sem", deadlines and career paths → their text.
 */
export function ModuloLabel() {
  const { data, rowNumber } = useRowLabel<{
    nombre?: string
    curso?: string
    horas?: number
    tipo?: string
  }>()

  if (!data?.nombre) {
    return (
      <span className="adz-rowlabel__muted">
        Módulo {String((rowNumber ?? 0) + 1).padStart(2, '0')}
      </span>
    )
  }

  const horas = data.horas ? `${data.horas} h${data.tipo === 'total' ? ' totales' : '/sem'}` : null

  return (
    <span className="adz-rowlabel">
      {data.curso && <span className="adz-rowlabel__tag">{data.curso}º</span>}
      <span className="adz-rowlabel__title">{data.nombre}</span>
      {horas && <span className="adz-rowlabel__meta">· {horas}</span>}
    </span>
  )
}

export function TextoLabel() {
  const { data, rowNumber } = useRowLabel<{
    texto?: string
    descripcion?: string
    nombre?: string
    grupo?: string
  }>()

  const label = data?.texto ?? data?.descripcion ?? data?.nombre ?? data?.grupo
  if (!label) {
    return (
      <span className="adz-rowlabel__muted">
        Fila {String((rowNumber ?? 0) + 1).padStart(2, '0')}
      </span>
    )
  }

  return <span className="adz-rowlabel__title">{label}</span>
}

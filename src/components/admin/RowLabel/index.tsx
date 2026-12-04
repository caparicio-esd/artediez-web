'use client'

import { useRowLabel } from '@payloadcms/ui'

/**
 * Array row titles that say what the row is, so a collapsed list reads like a table:
 * modules → "1º · Fotografía · 2 h/sem", deadlines and career paths → their text.
 */
export function ModuloLabel() {
  const { data, rowNumber } = useRowLabel<{
    nombre?: string
    curso?: string
    horas?: number
    tipo?: string
  }>()
  if (!data?.nombre) return <span>Módulo {String((rowNumber ?? 0) + 1).padStart(2, '0')}</span>
  const horas = data.horas ? ` · ${data.horas} h${data.tipo === 'total' ? '' : '/sem'}` : ''
  return (
    <span>
      {data.curso ? `${data.curso}º · ` : ''}
      {data.nombre}
      {horas}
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
  const t = data?.texto ?? data?.descripcion ?? data?.nombre ?? data?.grupo
  return <span>{t || `Fila ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`}</span>
}

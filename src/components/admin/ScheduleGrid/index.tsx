'use client'

import React, { useMemo, useRef, useState } from 'react'
import { useField, useFormFields } from '@payloadcms/ui'
import { DEFAULT_TRAMOS_MANANA, DEFAULT_TRAMOS_TARDE } from '@/lib/horarios'

type ScheduleCell = {
  id?: string
  dia: 'L' | 'M' | 'X' | 'J' | 'V'
  codigoTramo: string
  subgrupo?: 'completo' | 'G1' | 'G2'
  moduloNombre?: string
  modulo?: number | string | null
  profesor?: number | string | null
  aula?: string
}

const DAYS: { code: ScheduleCell['dia']; label: string }[] = [
  { code: 'L', label: 'Lunes' },
  { code: 'M', label: 'Martes' },
  { code: 'X', label: 'Miércoles' },
  { code: 'J', label: 'Jueves' },
  { code: 'V', label: 'Viernes' },
]

const uid = () => Math.random().toString(36).slice(2, 10)

/**
 * Visual weekly schedule matrix (`Lunes`–`Viernes` × shift periods) for `grupos-horarios.celdas`.
 * Supports full-group slots, split workshop groups (`G1` / `G2` desdobles), live weekly hour totals,
 * and 1-click CSV/TSV template export & import compatible with Excel.
 */
export function ScheduleGrid({ path }: { path: string }) {
  const { value = [], setValue } = useField<ScheduleCell[]>({ path })
  const turno = useFormFields(([fields]) => (fields.turno?.value as string) || 'manana')
  const etiquetaGrupo = useFormFields(([fields]) => (fields.etiquetaGrupo?.value as string) || 'grupo')
  const fileRef = useRef<HTMLInputElement | null>(null)

  const [editing, setEditing] = useState<{
    dia: ScheduleCell['dia']
    codigoTramo: string
    split: boolean
    completoModulo: string
    completoAula: string
    g1Modulo: string
    g1Aula: string
    g2Modulo: string
    g2Aula: string
  } | null>(null)
  const [importMsg, setImportMsg] = useState<string | null>(null)

  const cells: ScheduleCell[] = useMemo(() => (Array.isArray(value) ? value : []), [value])
  const tramos = turno === 'tarde' ? DEFAULT_TRAMOS_TARDE : DEFAULT_TRAMOS_MANANA

  const bySlot = useMemo(() => {
    const map = new Map<string, ScheduleCell[]>()
    for (const c of cells) {
      if (!c?.dia || !c?.codigoTramo) continue
      const k = `${c.dia}:${c.codigoTramo}`
      map.set(k, [...(map.get(k) ?? []), c])
    }
    return map
  }, [cells])

  const moduleHours = useMemo(() => {
    const counts = new Map<string, number>()
    let totalSlots = 0
    for (const t of tramos) {
      if (!t.esLectivo) continue
      for (const d of DAYS) {
        const list = bySlot.get(`${d.code}:${t.codigo}`) ?? []
        if (list.length > 0) totalSlots += 1
        for (const item of list) {
          const name = item.moduloNombre?.trim()
          if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
        }
      }
    }
    return { totalSlots, byModule: [...counts.entries()].sort((a, b) => b[1] - a[1]) }
  }, [bySlot, tramos])

  const openEditor = (dia: ScheduleCell['dia'], codigoTramo: string) => {
    const existing = bySlot.get(`${dia}:${codigoTramo}`) ?? []
    const g1 = existing.find((x) => x.subgrupo === 'G1')
    const g2 = existing.find((x) => x.subgrupo === 'G2')
    const comp = existing.find((x) => !x.subgrupo || x.subgrupo === 'completo')
    const isSplit = Boolean(g1 || g2)
    setEditing({
      dia,
      codigoTramo,
      split: isSplit,
      completoModulo: comp?.moduloNombre ?? '',
      completoAula: comp?.aula ?? '',
      g1Modulo: g1?.moduloNombre ?? '',
      g1Aula: g1?.aula ?? '',
      g2Modulo: g2?.moduloNombre ?? '',
      g2Aula: g2?.aula ?? '',
    })
  }

  const saveEditor = () => {
    if (!editing) return
    const rest = cells.filter(
      (c) => !(c.dia === editing.dia && c.codigoTramo === editing.codigoTramo),
    )
    const next: ScheduleCell[] = [...rest]
    if (editing.split) {
      if (editing.g1Modulo.trim()) {
        next.push({
          id: uid(),
          dia: editing.dia,
          codigoTramo: editing.codigoTramo,
          subgrupo: 'G1',
          moduloNombre: editing.g1Modulo.trim(),
          aula: editing.g1Aula.trim() || undefined,
        })
      }
      if (editing.g2Modulo.trim()) {
        next.push({
          id: uid(),
          dia: editing.dia,
          codigoTramo: editing.codigoTramo,
          subgrupo: 'G2',
          moduloNombre: editing.g2Modulo.trim(),
          aula: editing.g2Aula.trim() || undefined,
        })
      }
    } else if (editing.completoModulo.trim()) {
      next.push({
        id: uid(),
        dia: editing.dia,
        codigoTramo: editing.codigoTramo,
        subgrupo: 'completo',
        moduloNombre: editing.completoModulo.trim(),
        aula: editing.completoAula.trim() || undefined,
      })
    }
    setValue(next)
    setEditing(null)
  }

  const downloadTemplate = () => {
    const header = 'Dia;Tramo;Hora;Subgrupo;Modulo;Aula'
    const lines: string[] = [header]
    for (const t of tramos) {
      if (!t.esLectivo) continue
      for (const d of DAYS) {
        const list = bySlot.get(`${d.code}:${t.codigo}`) ?? []
        if (!list.length) {
          lines.push(`${d.code};${t.codigo};${t.inicio}-${t.fin};completo;;`)
        } else {
          for (const item of list) {
            lines.push(
              `${d.code};${t.codigo};${t.inicio}-${t.fin};${item.subgrupo ?? 'completo'};${(item.moduloNombre ?? '').replace(/;/g, ',')};${(item.aula ?? '').replace(/;/g, ',')}`,
            )
          }
        }
      }
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `horario-${etiquetaGrupo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const raw = await file.text()
    const sep = raw.includes(';') ? ';' : raw.includes('\t') ? '\t' : ','
    const rows = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
    const imported: ScheduleCell[] = []
    for (const row of rows.slice(1)) {
      const cols = row.split(sep).map((x) => x.trim().replace(/^"|"$/g, ''))
      const [diaRaw, tramoRaw, _hora, subRaw, modRaw, aulaRaw] =
        cols.length >= 6 ? cols : [cols[0], cols[1], '', cols[2], cols[3], cols[4]]
      const dia = diaRaw?.toUpperCase() as ScheduleCell['dia']
      if (!['L', 'M', 'X', 'J', 'V'].includes(dia) || !tramoRaw || !modRaw) continue
      const sub: ScheduleCell['subgrupo'] =
        subRaw === 'G1' || subRaw === 'G2' ? subRaw : 'completo'
      imported.push({
        id: uid(),
        dia,
        codigoTramo: tramoRaw.toUpperCase(),
        subgrupo: sub,
        moduloNombre: modRaw,
        aula: aulaRaw || undefined,
      })
    }
    setValue(imported)
    setImportMsg(`Importadas ${imported.length} asignaciones desde "${file.name}". Guarda el documento para aplicar cambios.`)
    e.target.value = ''
  }

  return (
    <div style={{ marginTop: '8px', marginBottom: '20px' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '12px',
          padding: '10px 12px',
          borderRadius: '4px',
          background: 'var(--theme-elevation-50)',
          border: '1px solid var(--theme-elevation-150)',
        }}
      >
        <div style={{ fontSize: '13px' }}>
          <strong>Rejilla semanal ({turno === 'tarde' ? 'Tarde 14:15–21:15' : 'Mañana 08:15–15:15'})</strong>
          <span style={{ marginLeft: '10px', color: 'var(--theme-elevation-600)' }}>
            {moduleHours.totalSlots} franjas ocupadas
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={downloadTemplate}
            style={{
              padding: '5px 10px',
              fontSize: '12px',
              cursor: 'pointer',
              borderRadius: '4px',
              border: '1px solid var(--theme-elevation-250)',
              background: 'var(--theme-elevation-0)',
              color: 'var(--theme-text)',
            }}
          >
            ↓ Descargar plantilla Excel (CSV)
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            style={{
              padding: '5px 10px',
              fontSize: '12px',
              cursor: 'pointer',
              borderRadius: '4px',
              border: '1px solid var(--theme-elevation-250)',
              background: 'var(--theme-elevation-0)',
              color: 'var(--theme-text)',
            }}
          >
            ↑ Importar CSV / TSV de Excel
          </button>
          {cells.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setValue([])
                setImportMsg('Rejilla vaciada.')
              }}
              style={{
                padding: '5px 10px',
                fontSize: '12px',
                cursor: 'pointer',
                borderRadius: '4px',
                border: '1px solid var(--theme-elevation-250)',
                background: 'transparent',
                color: 'var(--theme-error-500, #dc2626)',
              }}
            >
              Vaciar
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv,.txt"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>
      </div>

      {importMsg && (
        <div
          style={{
            marginBottom: '10px',
            padding: '8px 12px',
            fontSize: '12px',
            borderRadius: '4px',
            background: 'var(--theme-elevation-100)',
          }}
        >
          {importMsg}
        </div>
      )}

      {/* Summary pills per module */}
      {moduleHours.byModule.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
          {moduleHours.byModule.map(([mod, h]) => (
            <span
              key={mod}
              style={{
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '3px',
                background: 'var(--theme-elevation-100)',
                border: '1px solid var(--theme-elevation-200)',
              }}
            >
              {mod}: <strong>{h} h</strong>
            </span>
          ))}
        </div>
      )}

      {/* Inline slot editor */}
      {editing && (
        <div
          style={{
            marginBottom: '14px',
            padding: '14px',
            borderRadius: '4px',
            border: '2px solid var(--theme-elevation-400)',
            background: 'var(--theme-elevation-50)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <strong>
              Editar {DAYS.find((d) => d.code === editing.dia)?.label} · Tramo {editing.codigoTramo}
            </strong>
            <label style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={editing.split}
                onChange={(e) => setEditing({ ...editing, split: e.target.checked })}
              />
              Desdoble de taller (Subgrupos G1 / G2)
            </label>
          </div>

          {!editing.split ? (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
              <input
                type="text"
                placeholder="Nombre del módulo (ej. Proyectos de ilustración)"
                value={editing.completoModulo}
                onChange={(e) => setEditing({ ...editing, completoModulo: e.target.value })}
                style={{ padding: '7px 10px', fontSize: '13px', border: '1px solid var(--theme-elevation-250)', borderRadius: '4px', background: 'var(--theme-input-bg)' }}
              />
              <input
                type="text"
                placeholder="Aula / Taller (ej. Aula 2.1)"
                value={editing.completoAula}
                onChange={(e) => setEditing({ ...editing, completoAula: e.target.value })}
                style={{ padding: '7px 10px', fontSize: '13px', border: '1px solid var(--theme-elevation-250)', borderRadius: '4px', background: 'var(--theme-input-bg)' }}
              />
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '60px 2fr 1fr', gap: '8px', alignItems: 'center' }}>
                <strong style={{ fontSize: '12px' }}>Desdoble G1</strong>
                <input
                  type="text"
                  placeholder="Módulo G1 (ej. Medios informáticos)"
                  value={editing.g1Modulo}
                  onChange={(e) => setEditing({ ...editing, g1Modulo: e.target.value })}
                  style={{ padding: '6px 10px', fontSize: '13px', border: '1px solid var(--theme-elevation-250)', borderRadius: '4px', background: 'var(--theme-input-bg)' }}
                />
                <input
                  type="text"
                  placeholder="Aula Mac 1"
                  value={editing.g1Aula}
                  onChange={(e) => setEditing({ ...editing, g1Aula: e.target.value })}
                  style={{ padding: '6px 10px', fontSize: '13px', border: '1px solid var(--theme-elevation-250)', borderRadius: '4px', background: 'var(--theme-input-bg)' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '60px 2fr 1fr', gap: '8px', alignItems: 'center' }}>
                <strong style={{ fontSize: '12px' }}>Desdoble G2</strong>
                <input
                  type="text"
                  placeholder="Módulo G2 (ej. Fotografía)"
                  value={editing.g2Modulo}
                  onChange={(e) => setEditing({ ...editing, g2Modulo: e.target.value })}
                  style={{ padding: '6px 10px', fontSize: '13px', border: '1px solid var(--theme-elevation-250)', borderRadius: '4px', background: 'var(--theme-input-bg)' }}
                />
                <input
                  type="text"
                  placeholder="Plató 1"
                  value={editing.g2Aula}
                  onChange={(e) => setEditing({ ...editing, g2Aula: e.target.value })}
                  style={{ padding: '6px 10px', fontSize: '13px', border: '1px solid var(--theme-elevation-250)', borderRadius: '4px', background: 'var(--theme-input-bg)' }}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            <button
              type="button"
              onClick={saveEditor}
              style={{
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                borderRadius: '4px',
                border: 'none',
                background: 'var(--theme-text)',
                color: 'var(--theme-bg)',
              }}
            >
              Aplicar celda
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                cursor: 'pointer',
                borderRadius: '4px',
                border: '1px solid var(--theme-elevation-250)',
                background: 'transparent',
                color: 'var(--theme-text)',
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Weekly table */}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12px',
            border: '1px solid var(--theme-elevation-200)',
          }}
        >
          <thead>
            <tr style={{ background: 'var(--theme-elevation-100)' }}>
              <th style={{ padding: '8px', textAlign: 'left', width: '120px', borderBottom: '1px solid var(--theme-elevation-200)' }}>
                Tramo
              </th>
              {DAYS.map((d) => (
                <th
                  key={d.code}
                  style={{
                    padding: '8px',
                    textAlign: 'left',
                    borderLeft: '1px solid var(--theme-elevation-200)',
                    borderBottom: '1px solid var(--theme-elevation-200)',
                  }}
                >
                  {d.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tramos.map((t) => {
              if (!t.esLectivo) {
                return (
                  <tr key={t.codigo} style={{ background: 'var(--theme-elevation-50)' }}>
                    <td
                      colSpan={6}
                      style={{
                        padding: '5px 8px',
                        textAlign: 'center',
                        fontStyle: 'italic',
                        color: 'var(--theme-elevation-500)',
                        borderBottom: '1px solid var(--theme-elevation-150)',
                      }}
                    >
                      {t.etiqueta} ({t.inicio} – {t.fin})
                    </td>
                  </tr>
                )
              }
              return (
                <tr key={t.codigo}>
                  <td
                    style={{
                      padding: '8px',
                      verticalAlign: 'top',
                      borderBottom: '1px solid var(--theme-elevation-150)',
                      fontFamily: 'monospace',
                    }}
                  >
                    <div>
                      <strong>{t.codigo}</strong> · {t.etiqueta}
                    </div>
                    <div style={{ color: 'var(--theme-elevation-550)', fontSize: '11px' }}>
                      {t.inicio}–{t.fin}
                    </div>
                  </td>
                  {DAYS.map((d) => {
                    const slotItems = bySlot.get(`${d.code}:${t.codigo}`) ?? []
                    const isEditingThis =
                      editing?.dia === d.code && editing?.codigoTramo === t.codigo
                    return (
                      <td
                        key={d.code}
                        onClick={() => openEditor(d.code, t.codigo)}
                        style={{
                          padding: '6px 8px',
                          verticalAlign: 'top',
                          cursor: 'pointer',
                          minWidth: '140px',
                          borderLeft: '1px solid var(--theme-elevation-150)',
                          borderBottom: '1px solid var(--theme-elevation-150)',
                          background: isEditingThis
                            ? 'var(--theme-elevation-150)'
                            : slotItems.length
                              ? 'var(--theme-elevation-50)'
                              : 'transparent',
                        }}
                      >
                        {slotItems.length === 0 ? (
                          <span style={{ color: 'var(--theme-elevation-400)', fontSize: '11px' }}>
                            + Asignar
                          </span>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {slotItems.map((it, idx) => (
                              <div
                                key={idx}
                                style={{
                                  padding: '4px 6px',
                                  borderRadius: '3px',
                                  background: 'var(--theme-elevation-100)',
                                  borderLeft:
                                    it.subgrupo && it.subgrupo !== 'completo'
                                      ? '3px solid #2563eb'
                                      : '3px solid #e4572e',
                                }}
                              >
                                {it.subgrupo && it.subgrupo !== 'completo' && (
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      fontWeight: 700,
                                      marginRight: '5px',
                                      fontFamily: 'monospace',
                                    }}
                                  >
                                    [{it.subgrupo}]
                                  </span>
                                )}
                                <strong style={{ display: 'block', fontSize: '12px' }}>
                                  {it.moduloNombre || 'Módulo'}
                                </strong>
                                {it.aula && (
                                  <span style={{ fontSize: '11px', color: 'var(--theme-elevation-600)' }}>
                                    Aula: {it.aula}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

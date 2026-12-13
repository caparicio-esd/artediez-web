import Link from 'next/link'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'

export default function NotFound() {
  return (
    <>
      <section className="page-top">
        <p className="crumb mono">
          <Link href="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <span>404</span>
        </p>
        <h1 className="page-h1--entry">Página no encontrada</h1>
        <div className="page-intro-grid" style={{ marginTop: 32 }}>
          <div className="page-intro-side">
            <span className="mono muted">Error 404</span>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              La dirección que buscas no existe o ha cambiado en la nueva arquitectura de Artediez.
            </p>
            <div className="empty-exits" style={{ marginTop: 32 }}>
              <Link className="btn btn-ink" href="/estudios">
                Ver los 14 ciclos
              </Link>
              <Link className="btn btn-line" href="/acceso-y-tramites">
                Acceso y trámites
              </Link>
              <Link className="btn btn-line" href="/buscar">
                Buscar en la web
              </Link>
            </div>
          </div>
        </div>
      </section>
      <BloqueCierre variante="secretaria" />
    </>
  )
}

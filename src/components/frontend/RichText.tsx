import { RichText as PayloadRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import React from 'react'

export function RichText({
  data,
  className = 'prose',
}: {
  data: unknown
  className?: string
}) {
  if (!data || typeof data !== 'object' || !('root' in data)) return null
  const state = data as SerializedEditorState
  if (!state.root?.children?.length) return null

  return (
    <div className={className}>
      <PayloadRichText data={state} />
    </div>
  )
}

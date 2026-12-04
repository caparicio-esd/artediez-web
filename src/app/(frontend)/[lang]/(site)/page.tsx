import { BlogCard, PostTile, RichText } from '@/components/site/parts'
import { Slider } from '@/components/site/Slider'
import { getGlobal, getHomeTiles, getLatestPerBlog } from '@/lib/queries'
import { imgSrc } from '@/lib/urls'
import type { Media } from '@/payload-types'
import { getDict } from '@/lib/request'

export default async function Home() {
  const [portada, tiles, blogs] = await Promise.all([getGlobal('portada', 1), getHomeTiles(6), getLatestPerBlog()])
  const d = await getDict()

  const slides = (portada.slides ?? [])
    .filter((m): m is Media => typeof m === 'object')
    .map((m) => ({ src: imgSrc(m, 'hero') ?? '', alt: m.alt }))
    .filter((s) => s.src)

  return (
    <>
      <Slider slides={slides} labels={{ prev: d.prev, next: d.next, carousel: d.carousel }} />

      {!!portada.intro?.length && (
        <section className="row intro">
          {portada.intro.map((col) => (
            <div key={col.id} className="intro__col">
              <RichText data={col.contenido} />
            </div>
          ))}
        </section>
      )}

      {tiles.length > 0 && (
        <section className="band">
          <div className="row grid-3">
            {tiles.map((p) => (
              <PostTile key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      {blogs.length > 0 && (
        <section className="row masonry blogs">
          {blogs.map((p) => (
            <BlogCard key={p.id} post={p} />
          ))}
        </section>
      )}
    </>
  )
}

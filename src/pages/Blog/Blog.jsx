import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Clock, Newspaper } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import '../Public.scss'

const COVERS = ['cover-a', 'cover-b', 'cover-c', 'cover-d']

function Post({ post, index }) {
  const { t } = useApp()
  const b = t.blog
  return (
    <article className="post">
      <Link to="/blog" className="back-link">
        <ArrowLeft /> {b.back}
      </Link>
      <div className={`post-cover ${COVERS[index % COVERS.length]}`}>
        <span className="post-tag">{b.tags[post.tag]}</span>
      </div>
      <h1>{post.title}</h1>
      <p className="post-meta">
        {new Date(post.date).toLocaleDateString(t.locale, { day: 'numeric', month: 'long', year: 'numeric' })} · <Clock /> {b.minRead(post.min)}
      </p>
      <div className="post-body">
        <p className="lead">{post.excerpt}</p>
        {post.body.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  )
}

function Blog() {
  const { t } = useApp()
  const b = t.blog
  const { slug } = useParams()
  const [tag, setTag] = useState('all')

  if (slug) {
    const index = b.posts.findIndex((p) => p.slug === slug)
    if (index === -1)
      return (
        <div className="empty-state glass">
          <Newspaper />
          <h3>{b.notFound}</h3>
          <Link to="/blog" className="btn btn-primary">
            {b.back}
          </Link>
        </div>
      )
    return <Post post={b.posts[index]} index={index} />
  }

  const posts = b.posts.map((p, i) => ({ ...p, i })).filter((p) => tag === 'all' || p.tag === tag)
  const [first, ...rest] = posts

  return (
    <div className="pub">
      <header className="pub-hero">
        <span className="pub-badge">
          <Newspaper /> {b.badge}
        </span>
        <h1>{b.title}</h1>
        <p>{b.sub}</p>
      </header>

      <div className="chip-row">
        {['all', ...Object.keys(b.tags)].map((k) => (
          <button key={k} className={`chip ${tag === k ? 'active' : ''}`} onClick={() => setTag(k)}>
            {k === 'all' ? b.all : b.tags[k]}
          </button>
        ))}
      </div>

      {first && (
        <Link to={`/blog/${first.slug}`} className="glass post-feature">
          <div className={`post-cover ${COVERS[first.i % COVERS.length]}`}>
            <span className="post-tag">{b.tags[first.tag]}</span>
          </div>
          <div className="post-feature-text">
            <p className="post-meta">
              {new Date(first.date).toLocaleDateString(t.locale, { day: 'numeric', month: 'long' })} · {b.minRead(first.min)}
            </p>
            <h2>{first.title}</h2>
            <p>{first.excerpt}</p>
            <span className="read-more">
              {b.read} <ArrowRight />
            </span>
          </div>
        </Link>
      )}

      <div className="post-grid stagger" key={tag}>
        {rest.map((p) => (
          <Link key={p.slug} to={`/blog/${p.slug}`} className="glass post-card">
            <div className={`post-cover small ${COVERS[p.i % COVERS.length]}`}>
              <span className="post-tag">{b.tags[p.tag]}</span>
            </div>
            <p className="post-meta">
              {new Date(p.date).toLocaleDateString(t.locale, { day: 'numeric', month: 'long' })} · {b.minRead(p.min)}
            </p>
            <h3>{p.title}</h3>
            <p>{p.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default Blog

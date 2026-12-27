export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="lost">
      <img src="/icon-192.png" alt="" width="96" height="96" />
      <h1>Nothing here.</h1>
      <p>This page does not exist, or it has moved.</p>
      {/* A full page load: the home page is not a React page */}
      <a href="/">Back to the start</a>
    </main>
  )
}

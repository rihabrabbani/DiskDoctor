'use client';

// The only client code on a blog post: the native share sheet (as before). Hidden where it isn't supported.
export default function ShareButton({ title }: { title: string }) {
  return (
    <button
      type="button"
      className="dd-btn dd-btn-ink"
      onClick={() => navigator.share?.({ title, url: window.location.href })}
    >
      Share
    </button>
  );
}

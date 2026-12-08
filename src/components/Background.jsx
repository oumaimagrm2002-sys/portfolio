/** Animated gradient blobs + subtle grid behind the whole page. */
export default function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
    </div>
  );
}

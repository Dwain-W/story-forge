function ImageGrid({ images }) {
  return (
    <section className="image-section">
      <div className="image-section-heading">
        <h2>Image Grid</h2>
        <p>Your saved projects appear here after login and generation.</p>
      </div>

      <div className="image-grid">
        {images.map((image) => (
          <article key={image.id} className="image-card">
            {image.imageUrl ? (
              <img className="image-preview" src={image.imageUrl} alt={image.title} />
            ) : (
              <div className="image-placeholder">Preview</div>
            )}
            <div className="image-card-body">
              <div className="image-title">{image.title}</div>
              <div className="image-status">{image.status}</div>
            </div>
          </article>
        ))}
      </div>

      {images.length === 0 && (
        <div className="empty-state">Your generated image cards will appear here.</div>
      )}
    </section>
  );
}

export default ImageGrid;

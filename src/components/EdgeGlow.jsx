const SEGMENTS = 14;

// Un tramo de luz: manchas difusas encadenadas, de la cabeza (0) a la cola.
export default function EdgeGlow() {
  return (
    <div aria-hidden="true" className="edge-glow">
      {Array.from({ length: SEGMENTS }, (_, index) => (
        <span key={index} style={{ '--i': index, '--tail': index / SEGMENTS }} />
      ))}
    </div>
  );
}

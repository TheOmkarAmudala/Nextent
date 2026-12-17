/* A page section with one of the five color themes. A section with wipe keeps its own
   text colors but gets no background, so the page color behind it can change with a wipe. */
export default function Section({ theme, wipe = false, className = "", children, ...rest }) {
  const cls = wipe ? `th-${theme}` : `th-${theme} themed`;
  return (
    <section data-theme={theme} data-wipe={wipe ? "" : undefined} className={`${cls} ${className}`} {...rest}>
      {children}
    </section>
  );
}

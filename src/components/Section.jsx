/* A page section with one of the five color themes. A section with wipe gets no
   background of its own, so the page color behind it can change with a wipe. */
export default function Section({ theme, wipe = false, className = "", children, ...rest }) {
  const cls = wipe ? "" : `th-${theme} themed`;
  return (
    <section data-theme={theme} data-wipe={wipe ? "" : undefined} className={`${cls} ${className}`} {...rest}>
      {children}
    </section>
  );
}

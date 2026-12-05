/** Version compacte du logo autonome, avec son balisage et ses styles d’origine. */
export function FlamelBrand() {
  return (
    <div className="fm-brand fm-brand--compact" data-flamel-brand="compact" data-fm-brand-ready="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="fm-brand-logo" src="/worlds/branding/flamel-symbol-transparent.png" alt="Flamel, les quêtes du savoir" width={400} height={336} decoding="async" />
    </div>
  );
}

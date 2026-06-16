import { usePDFExport } from "../hooks/usePDFExport"

/**
 * Botón que genera y descarga el catálogo en PDF.
 *
 * Props:
 *  - compact   : versión pequeña para la barra de navegación desktop
 *  - fullWidth : ocupa todo el ancho (menú móvil)
 */
const ExportButton = ({ compact = false, fullWidth = false }) => {
  const { generate, loading, error } = usePDFExport()

  const baseClasses =
    "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 select-none"

  const variantClasses = compact
    ? // Desktop navbar — estilo ghost blanco, pequeño
      "text-white/60 hover:text-white text-[11px] tracking-widest uppercase py-1 disabled:opacity-40 disabled:cursor-not-allowed"
    : fullWidth
    ? // Móvil — bloque completo, igual que los otros botones del drawer
      "w-full py-3 border border-white/20 hover:border-white/40 text-white/70 hover:text-white text-xs tracking-widest uppercase rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
    : // Uso independiente — pill oscuro por defecto
      "px-5 py-2.5 rounded-full bg-neutral-900 text-white text-sm hover:bg-neutral-700 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"

  return (
    <div className={fullWidth ? "w-full" : ""}>
      <button
        type="button"
        onClick={generate}
        disabled={loading}
        aria-label="Exportar catálogo en PDF"
        className={`${baseClasses} ${variantClasses}`}
      >
        {loading ? (
          <>
            <svg
              className="w-3.5 h-3.5 animate-spin shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            {!compact && "Generando…"}
          </>
        ) : (
          <>
            <svg
              className="w-3.5 h-3.5 shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
            </svg>
            {compact ? "PDF" : "Exportar catálogo PDF"}
          </>
        )}
      </button>

      {error && !compact && (
        <p className="mt-1 text-xs text-red-400 text-center max-w-xs">
          {error}
        </p>
      )}
    </div>
  )
}

export default ExportButton

const PATRON_MINIATURA = /^\/thumbnail-([a-z0-9-]+)\.jpg$/i;

export function obtenerMiniatura(ruta: string | null | undefined): string | null {
	if (!ruta) return null;
	const coincidencia = ruta.match(PATRON_MINIATURA);
	return coincidencia ? `/miniaturas/${coincidencia[1]}.webp` : ruta;
}

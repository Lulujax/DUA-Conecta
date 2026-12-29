export type Tema = 'light' | 'dark';

export function esTema(valor: unknown): valor is Tema {
	return valor === 'light' || valor === 'dark';
}

export function elegirTema(guardado: unknown, prefiereOscuro: boolean): Tema {
	if (esTema(guardado)) return guardado;
	return prefiereOscuro ? 'dark' : 'light';
}

export function temaContrario(actual: Tema): Tema {
	return actual === 'light' ? 'dark' : 'light';
}

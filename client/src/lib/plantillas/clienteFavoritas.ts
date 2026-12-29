import { api } from '$lib/api';
import type { ClienteFavoritas } from './favoritas.svelte';

export function crearClienteFavoritasApi(): ClienteFavoritas {
	return {
		cargarIds: () => api.get('/api/favoritas'),
		agregar: (plantillaId: number) => api.put(`/api/favoritas/${plantillaId}`, {}),
		quitar: (plantillaId: number) => api.delete(`/api/favoritas/${plantillaId}`)
	};
}

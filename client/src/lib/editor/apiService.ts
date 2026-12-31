import { api } from '$lib/api';
import { toast } from '$lib/stores/toast.svelte';
import { editorStore } from './editor.store.svelte';
import { MENSAJE_HOJA_PESADA, pesaDemasiado } from './limiteHoja';
import { registro } from './registro';

let avisoDePesoMostrado = false;

function respuestaEsError(respuesta: { error?: unknown; status?: unknown } | null | undefined): boolean {
	if (!respuesta) return true;
	if (respuesta.error) return true;
	if (typeof respuesta.status === 'number' && (respuesta.status === 0 || respuesta.status >= 400)) {
		return true;
	}
	return false;
}

async function loadActivity(id: number): Promise<void> {
	if (!Number.isFinite(id) || id <= 0) {
		throw new Error('El identificador de la actividad no es válido.');
	}
	try {
		const result = await api.get(`/api/activities/${id}`);
		if (!respuestaEsError(result) && result.activity) {
			const elements = result.activity.elements || [];
			editorStore.setLoadedActivity(result.activity.id, result.activity.name, elements);
			registro.info('actividad_cargada', { actividadId: id, estado: result.status });
			return;
		}
		registro.aviso('actividad_carga_error', { actividadId: id, estado: result?.status ?? 0 });
		toast.error('Error al cargar la actividad.');
		editorStore.resetToBase();
	} catch {
		registro.error('actividad_carga_excepcion', { actividadId: id });
		toast.error('Error al cargar la actividad.');
		editorStore.resetToBase();
	}
}

export interface OpcionesGuardado {
	silencioso?: boolean;
}

async function saveChanges(
	templateId: string,
	previewImg: string | null = null,
	opciones: OpcionesGuardado = {}
): Promise<boolean> {
	const silencioso = opciones.silencioso === true;
	if (typeof templateId !== 'string' || !templateId.trim()) {
		if (!silencioso) {
			toast.error('No se encontró la plantilla de la actividad.');
		}
		return false;
	}

	const nombreCrudo = editorStore.activityName;
	const nameToSave = nombreCrudo.trim();
	const currentId = editorStore.currentActivityId;

	if (!silencioso) {
		editorStore.updateActivityName(nameToSave);
	}

	if (!nameToSave) {
		if (!silencioso) {
			toast.error('La actividad debe tener un nombre.');
		}
		return false;
	}

	const endpoint = currentId ? `/api/activities/${currentId}` : '/api/activities';
	const instantaneaEnviada = editorStore.tomarInstantanea();
	const nombreMarcado = silencioso ? nombreCrudo : nameToSave;
	const payload = {
		...editorStore.getActivityPayload(templateId),
		name: nameToSave,
		previewImg
	};

	if (pesaDemasiado(payload)) {
		registro.aviso('actividad_demasiado_pesada', { actividadId: currentId });
		if (!silencioso || !avisoDePesoMostrado) {
			toast.error(MENSAJE_HOJA_PESADA);
			avisoDePesoMostrado = true;
		}
		return false;
	}
	avisoDePesoMostrado = false;

	try {
		const body = await (currentId ? api.put(endpoint, payload) : api.post(endpoint, payload));

		if (respuestaEsError(body)) {
			const mensaje =
				typeof body?.error === 'string' ? body.error : 'No se pudieron guardar los cambios.';
			registro.error('actividad_guardar_error', {
				actividadId: currentId,
				estado: typeof body?.status === 'number' ? body.status : 0,
				codigo: typeof body?.code === 'string' ? body.code : undefined
			});
			if (!silencioso) {
				toast.error(mensaje);
			}
			return false;
		}

		if (!currentId && body.activityId) {
			editorStore.setSavedAsNew(body.activityId, nombreMarcado, instantaneaEnviada);
		} else {
			editorStore.setChangesSaved(nombreMarcado, instantaneaEnviada);
		}

		registro.info('actividad_guardada', {
			actividadId: body.activityId ?? currentId,
			estado: body.status
		});
		if (!silencioso) {
			toast.success(body.message || '¡Guardado con éxito!');
		}
		return true;
	} catch {
		registro.error('actividad_guardar_excepcion', { actividadId: currentId });
		if (!silencioso) {
			toast.error('No se pudieron guardar los cambios.');
		}
		return false;
	}
}

export const apiService = {
	loadActivity,
	saveChanges
};

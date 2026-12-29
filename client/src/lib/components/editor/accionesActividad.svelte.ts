import { tick } from 'svelte';
import { editorStore } from '$lib/editor/editor.store.svelte';
import { apiService, type OpcionesGuardado } from '$lib/editor/apiService';
import { pdfService } from '$lib/editor/pdfService';
import { crearNombrePdf } from '$lib/editor/nombreArchivo';
import { ErrorImagenes } from '$lib/editor/capturaHoja';
import { registro } from '$lib/editor/registro';
import { toast } from '$lib/stores/toast.svelte';

export class AccionesActividad {
	guardando = $state(false);
	descargando = $state(false);
	private colaGuardado: Promise<void> = Promise.resolve();

	async guardar(
		plantillaId: string,
		hoja: HTMLElement | null,
		opciones: OpcionesGuardado = {}
	): Promise<boolean> {
		if (typeof plantillaId !== 'string' || !plantillaId.trim()) {
			throw new Error('El identificador de la plantilla es obligatorio para guardar.');
		}
		if (this.guardando) return false;
		this.guardando = true;
		return this.encolarGuardado(async () => {
			registro.info('Guardando actividad', { actividadId: editorStore.currentActivityId });
			try {
				const miniatura = await this.crearMiniatura(hoja);
				return await apiService.saveChanges(plantillaId, miniatura, opciones);
			} finally {
				this.guardando = false;
			}
		});
	}

	guardarSilencioso(plantillaId: string): Promise<boolean> {
		if (typeof plantillaId !== 'string' || !plantillaId.trim()) {
			throw new Error('El identificador de la plantilla es obligatorio para guardar.');
		}
		return this.encolarGuardado(async () => {
			if (editorStore.currentActivityId === null) {
				return false;
			}
			if (!editorStore.hasUnsavedChanges) {
				return true;
			}
			registro.info('Guardado automático de actividad', { actividadId: editorStore.currentActivityId });
			return apiService.saveChanges(plantillaId, null, { silencioso: true });
		});
	}

	async descargar(nombre: string, hoja: HTMLElement | null): Promise<boolean> {
		if (this.descargando) return false;
		if (!hoja) throw new Error('No se encontró la hoja para crear el PDF');
		this.descargando = true;
		registro.info('Creando PDF');
		try {
			await this.soltarSeleccion();
			await pdfService.downloadPdf(hoja as HTMLDivElement, crearNombrePdf(nombre));
			toast.success('PDF descargado');
			return true;
		} catch (error) {
			registro.error('Falló la creación del PDF', { tipo: error instanceof Error ? error.name : 'desconocido' });
			toast.error(this.explicarFalla(error));
			return false;
		} finally {
			this.descargando = false;
		}
	}

	private encolarGuardado<T>(tarea: () => Promise<T>): Promise<T> {
		const ejecucion = this.colaGuardado.then(tarea, tarea);
		this.colaGuardado = ejecucion.then(
			() => undefined,
			() => undefined
		);
		return ejecucion;
	}

	private explicarFalla(error: unknown): string {
		return error instanceof ErrorImagenes
			? 'No se pudo cargar una de las imágenes de la actividad. Revisa tu conexión o cámbiala, y vuelve a descargar.'
			: 'No se pudo crear el PDF. Vuelve a intentarlo.';
	}

	private async crearMiniatura(hoja: HTMLElement | null): Promise<string | null> {
		if (!hoja) return null;
		try {
			await this.soltarSeleccion();
			return await pdfService.generarVistaPrevia(hoja as HTMLDivElement);
		} catch {
			registro.aviso('La actividad se guarda sin miniatura');
			return null;
		}
	}

	private async soltarSeleccion(): Promise<void> {
		editorStore.deselect();
		await tick();
	}
}

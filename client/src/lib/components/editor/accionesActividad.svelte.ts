import { tick } from 'svelte';
import { editorStore } from '$lib/editor/editor.store.svelte';
import { apiService } from '$lib/editor/apiService';
import { pdfService } from '$lib/editor/pdfService';
import { crearNombrePdf } from '$lib/editor/nombreArchivo';
import { ErrorImagenes } from '$lib/editor/capturaHoja';
import { registro } from '$lib/editor/registro';
import { toast } from '$lib/stores/toast.svelte';

export class AccionesActividad {
	guardando = $state(false);
	descargando = $state(false);

	async guardar(plantillaId: string, hoja: HTMLElement | null): Promise<boolean> {
		if (this.guardando) return false;
		this.guardando = true;
		registro.info('Guardando actividad', { actividadId: editorStore.currentActivityId });
		try {
			const miniatura = await this.crearMiniatura(hoja);
			return await apiService.saveChanges(plantillaId, miniatura);
		} finally {
			this.guardando = false;
		}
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

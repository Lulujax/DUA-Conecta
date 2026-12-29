import { toast } from '$lib/stores/toast.svelte';
import { alinear, cajaEnvolvente, distribuir, elementosEnZona, type Eje, type ModoAlineacion } from './alineacion';
import { resolverAtajo, type EventoTeclado } from './atajos';
import { crearBloque, type TipoBloque } from './bloques';
import { ordenarCapa } from './capas';
import {
	crearForma,
	crearImagen,
	crearPictograma,
	crearTexto,
	duplicar,
	siguienteCapa,
	type DatosPictograma
} from './fabrica';
import { RECORTE_COMPLETO, cajaTrasRecorte } from './recorte';
import { FORMAS_VALIDAS } from './formas';
import { moverVarios, type Caja, type Punto } from './geometria';
import { agrupar, comoCopias, conSuGrupo, desagrupar } from './grupos';
import { calcularGuias } from './guias';
import {
	avanzar,
	crearHistorial,
	puedeAvanzar,
	puedeRetroceder,
	registrar,
	retroceder,
	type Historial
} from './historial';
import { ajustarTamano, leerImagenSubida } from './imagenes';
import { buscarAlturaLibre } from './espacioLibre';
import { aplicarPosiciones, conAltoReal } from './medidas';
import { normalizarElementos } from './normalizar';
import { registro } from './registro';
import { alternar, vaciar } from './seleccion';
import { crearTrazo, tocaTrazo } from './trazos';
import type { Alineacion, ElementoEditor, Recorte, TipoForma } from './tipos';

const TEXTO_PORTAPAPELES = 'Elementos de DUA-Conecta';
const SIN_GUIAS = { vertical: null, horizontal: null };
const ALINEACIONES_VALIDAS = new Set<Alineacion>(['left', 'center', 'right', 'justify']);
const TOLERANCIA_RECORTE_COMPLETO = 1e-6;

type ActualizacionElemento = Omit<Partial<ElementoEditor>, 'shapeType' | 'textAlign'> & {
	shapeType?: TipoForma | string;
	textAlign?: Alineacion | string;
};

function serializarEstado(lista: readonly ElementoEditor[]): string {
	return JSON.stringify(lista);
}

function deserializarEstado(texto: string): ElementoEditor[] {
	return JSON.parse(texto) as ElementoEditor[];
}

function sanitizarActualizacion(datos: ActualizacionElemento): Partial<ElementoEditor> {
	const limpio: Partial<ElementoEditor> = { ...datos } as Partial<ElementoEditor>;
	if (datos.shapeType !== undefined) {
		if (FORMAS_VALIDAS.has(datos.shapeType as TipoForma)) {
			limpio.shapeType = datos.shapeType as TipoForma;
		} else {
			delete limpio.shapeType;
		}
	}
	if (datos.textAlign !== undefined) {
		if (ALINEACIONES_VALIDAS.has(datos.textAlign as Alineacion)) {
			limpio.textAlign = datos.textAlign as Alineacion;
		} else {
			delete limpio.textAlign;
		}
	}
	return limpio;
}

function medirImagenRemota(url: string): Promise<{ width: number; height: number }> {
	if (typeof Image === 'undefined') {
		return Promise.resolve({ width: 200, height: 200 });
	}
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => {
			const ancho = img.naturalWidth || img.width;
			const alto = img.naturalHeight || img.height;
			if (ancho > 0 && alto > 0) {
				resolve({ width: ancho, height: alto });
				return;
			}
			resolve({ width: 200, height: 200 });
		};
		img.onerror = () => resolve({ width: 200, height: 200 });
		img.src = url;
	});
}

let elements = $state<ElementoEditor[]>([]);
let selectedIds = $state<number[]>([]);
let baseElements: ElementoEditor[] = [];
let activityName = $state('Plantilla sin nombre');
let currentActivityId = $state<number | null>(null);
let historial = $state<Historial<string>>(crearHistorial('[]'));
let instantaneaGuardada = $state<string>('[]');
let nombreGuardado = $state<string>('Plantilla sin nombre');
let clipboard = $state<ElementoEditor[] | null>(null);
let elementosInicioArrastre: ElementoEditor[] | null = null;
let idsArrastre: number[] = [];
let cajaArrastre: Caja | null = null;
let cajasFijas: Caja[] = [];
let ultimoAgregado = $state<number | null>(null);
let guias = $state<{ vertical: number | null; horizontal: number | null }>(SIN_GUIAS);
let croppingId = $state<number | null>(null);
let draftCrop = $state<Recorte | null>(null);

function esRecorteCompleto(recorte: Recorte): boolean {
	return (
		Math.abs(recorte.x) <= TOLERANCIA_RECORTE_COMPLETO &&
		Math.abs(recorte.y) <= TOLERANCIA_RECORTE_COMPLETO &&
		Math.abs(recorte.width - 1) <= TOLERANCIA_RECORTE_COMPLETO &&
		Math.abs(recorte.height - 1) <= TOLERANCIA_RECORTE_COMPLETO
	);
}

function limpiarRecorteActivo(): void {
	croppingId = null;
	draftCrop = null;
}

let selectedElement = $derived(
	selectedIds.length > 0
		? elements.find((elemento) => elemento.id === selectedIds[selectedIds.length - 1]) || null
		: null
);

let selectedElements = $derived(elements.filter(({ id }) => selectedIds.includes(id)));
let isLocked = $derived(selectedElements.length > 0 && selectedElements.every(({ locked }) => locked));
let isGrouped = $derived(
	selectedElements.length > 1 &&
		selectedElements[0].group !== undefined &&
		selectedElements.every(({ group }) => group === selectedElements[0].group)
);

let canUndo = $derived(puedeRetroceder(historial));
let canRedo = $derived(puedeAvanzar(historial));
let hasUnsavedChanges = $derived(
	serializarEstado(elements) !== instantaneaGuardada || activityName !== nombreGuardado
);

function registrarActual(): void {
	historial = registrar(historial, serializarEstado(elements));
}

function aplicarHistorial(nuevoHistorial: Historial<string>): void {
	try {
		elements = deserializarEstado(nuevoHistorial.estados[nuevoHistorial.indice]);
		historial = nuevoHistorial;
		selectedIds = vaciar();
		limpiarRecorteActivo();
	} catch {
		registro.error('historial_error_carga', { indice: nuevoHistorial.indice });
	}
}

function undo(): void {
	if (!canUndo) return;
	aplicarHistorial(retroceder(historial));
}

function redo(): void {
	if (!canRedo) return;
	aplicarHistorial(avanzar(historial));
}

function idsEditables(): number[] {
	return selectedElements.filter(({ locked }) => !locked).map(({ id }) => id);
}

function selectElement(id: number, multi: boolean = false): void {
	const grupo = conSuGrupo(elements, id);
	selectedIds = multi ? grupo.reduce<number[]>(alternar, selectedIds) : grupo;
	if (croppingId !== null && (selectedIds.length !== 1 || selectedIds[0] !== croppingId)) {
		limpiarRecorteActivo();
	}
}

function selectAll(): void {
	selectedIds = elements.filter(({ locked }) => !locked).map(({ id }) => id);
	limpiarRecorteActivo();
}

function selectInZone(zona: Caja): void {
	selectedIds = elementosEnZona(elements.map(conAltoReal), zona);
	limpiarRecorteActivo();
}

function deselect(): void {
	selectedIds = vaciar();
	limpiarRecorteActivo();
}

function updateElement(
	id: number,
	data: ActualizacionElemento,
	isFinalChange: boolean = true
): void {
	const limpio = sanitizarActualizacion(data);
	elements = elements.map((elemento) => {
		if (elemento.id !== id) {
			return elemento;
		}
		if (elemento.type === 'image') {
			const anchoAnterior = elemento.width;
			const altoAnterior = elemento.height;
			const actualizado = { ...limpio };
			if (
				actualizado.width !== undefined &&
				actualizado.height === undefined &&
				anchoAnterior > 0 &&
				altoAnterior > 0
			) {
				actualizado.height = actualizado.width / (anchoAnterior / altoAnterior);
			} else if (
				actualizado.height !== undefined &&
				actualizado.width === undefined &&
				anchoAnterior > 0 &&
				altoAnterior > 0
			) {
				actualizado.width = actualizado.height * (anchoAnterior / altoAnterior);
			}
			return { ...elemento, ...actualizado };
		}
		return { ...elemento, ...limpio };
	});
	if (isFinalChange) {
		registrarActual();
	}
}

function updateSelectedElement(data: ActualizacionElemento, isFinalChange: boolean = true): void {
	const conjunto = new Set(idsEditables());
	if (conjunto.size === 0) return;
	const limpio = sanitizarActualizacion(data);
	elements = elements.map((elemento) =>
		conjunto.has(elemento.id) ? { ...elemento, ...limpio } : elemento
	);
	if (isFinalChange) {
		registrarActual();
	}
}

function startMove(): void {
	elementosInicioArrastre = elements.map((elemento) => ({ ...elemento }));
	idsArrastre = idsEditables();
	const conjunto = new Set(idsArrastre);
	const medidos = elements.map(conAltoReal);
	const enMovimiento = medidos.filter(({ id }) => conjunto.has(id));
	cajaArrastre = enMovimiento.length > 0 ? cajaEnvolvente(enMovimiento) : null;
	cajasFijas = medidos.filter(({ id }) => !conjunto.has(id));
}

function moveBy(dx: number, dy: number, pegarAGuias: boolean = false): void {
	if (!elementosInicioArrastre || !cajaArrastre) return;
	let ajuste = { dx: 0, dy: 0 };
	guias = SIN_GUIAS;
	if (pegarAGuias) {
		const { vertical, horizontal, ...movimiento } = calcularGuias(
			{ ...cajaArrastre, x: cajaArrastre.x + dx, y: cajaArrastre.y + dy },
			cajasFijas
		);
		ajuste = movimiento;
		guias = { vertical, horizontal };
	}
	elements = moverVarios(elementosInicioArrastre, idsArrastre, dx + ajuste.dx, dy + ajuste.dy);
}

function endMove(): void {
	if (!elementosInicioArrastre) return;
	elementosInicioArrastre = null;
	idsArrastre = [];
	cajaArrastre = null;
	cajasFijas = [];
	guias = SIN_GUIAS;
	registrarActual();
}

function nudgeSelected(dx: number, dy: number): void {
	const ids = idsEditables();
	if (ids.length === 0) return;
	elements = moverVarios(elements, ids, dx, dy);
	registrarActual();
}

function deleteSelected(): void {
	const conjunto = new Set(idsEditables());
	if (conjunto.size === 0) return;
	elements = elements.filter((elemento) => !conjunto.has(elemento.id));
	selectedIds = vaciar();
	limpiarRecorteActivo();
	registrarActual();
}

function duplicateSelectedElement(): void {
	if (selectedElements.length === 0) return;
	const copias = comoCopias(duplicar(selectedElements, siguienteCapa(elements)));
	elements = [...elements, ...copias];
	selectedIds = copias.map((copia) => copia.id);
	registrarActual();
}

function copySelected(): void {
	if (selectedElements.length === 0) return;
	clipboard = selectedElements.map((elemento) => ({ ...elemento }));
	navigator.clipboard?.writeText(TEXTO_PORTAPAPELES).catch(() => registro.aviso('portapapeles_no_disponible'));
}

function cutSelected(): void {
	copySelected();
	deleteSelected();
}

function paste(): void {
	if (!clipboard || clipboard.length === 0) return;
	const pegados = comoCopias(duplicar(clipboard, siguienteCapa(elements)));
	elements = [...elements, ...pegados];
	selectedIds = pegados.map((elemento) => elemento.id);
	registrarActual();
}

function reorder(movimiento: 'frente' | 'fondo' | 'subir' | 'bajar'): void {
	const ids = idsEditables();
	if (ids.length === 0) return;
	elements = ordenarCapa(elements, ids, movimiento);
	registrarActual();
}

function align(modo: ModoAlineacion): void {
	elements = aplicarPosiciones(elements, alinear(elements.map(conAltoReal), selectedIds, modo));
	registrarActual();
}

function distribute(eje: Eje): void {
	elements = aplicarPosiciones(elements, distribuir(elements.map(conAltoReal), selectedIds, eje));
	registrarActual();
}

function group(): void {
	if (selectedIds.length < 2) return;
	elements = agrupar(elements, selectedIds);
	registrarActual();
}

function ungroup(): void {
	if (selectedIds.length === 0) return;
	elements = desagrupar(elements, selectedIds);
	registrarActual();
}

function setLocked(ids: readonly number[], bloqueado: boolean): void {
	const conjunto = new Set(ids);
	elements = elements.map((elemento) =>
		conjunto.has(elemento.id) ? { ...elemento, locked: bloqueado } : elemento
	);
	registrarActual();
}

function toggleLock(): void {
	if (selectedIds.length === 0) return;
	setLocked(selectedIds, !isLocked);
}

function agregar(nuevos: ElementoEditor[]): void {
	limpiarRecorteActivo();
	const caja = cajaEnvolvente(nuevos);
	const alturaLibre = buscarAlturaLibre(caja, elements.map(conAltoReal));
	if (alturaLibre === null) {
		toast.info('Ya no queda espacio libre en la hoja. Lo puse encima: muévelo o quita algo.');
	}
	const bajar = (alturaLibre ?? caja.y) - caja.y;
	elements = [...elements, ...nuevos.map((nuevo) => ({ ...nuevo, y: nuevo.y + bajar }))];
	ultimoAgregado = nuevos[0].id;
	selectedIds = nuevos.map(({ id }) => id);
	registrarActual();
}

function addElements(crear: (capaInicial: number) => ElementoEditor[]): boolean {
	try {
		const nuevos = crear(siguienteCapa(elements));
		if (nuevos.length === 0) throw new Error('No hay nada para agregar.');
		agregar(nuevos);
		return true;
	} catch (error) {
		registro.aviso('elementos_rechazados');
		toast.error(error instanceof Error ? error.message : 'No se pudo agregar.');
		return false;
	}
}

function addBlock(tipo: TipoBloque, medidas?: { filas: number; columnas: number }): void {
	addElements((capa) => crearBloque(tipo, capa, medidas));
}

function addPictogram(pictograma: DatosPictograma, conPalabra: boolean = true): boolean {
	return addElements((capa) => crearPictograma(pictograma, capa, conPalabra));
}

function startCrop(id?: number): boolean {
	if (id !== undefined && !Number.isFinite(id)) {
		throw new Error('El identificador del elemento a recortar debe ser un número válido.');
	}
	const objetivoId = id ?? (selectedIds.length === 1 ? selectedIds[0] : null);
	if (objetivoId === null) {
		return false;
	}
	const elemento = elements.find((candidato) => candidato.id === objetivoId);
	if (!elemento || elemento.type !== 'image' || elemento.locked) {
		return false;
	}
	selectedIds = [elemento.id];
	croppingId = elemento.id;
	draftCrop = elemento.crop ? { ...elemento.crop } : { ...RECORTE_COMPLETO };
	return true;
}

function updateDraftCrop(recorte: Recorte): void {
	if (croppingId === null) {
		return;
	}
	if (
		!recorte ||
		!Number.isFinite(recorte.x) ||
		!Number.isFinite(recorte.y) ||
		!Number.isFinite(recorte.width) ||
		!Number.isFinite(recorte.height)
	) {
		throw new Error('El recorte borrador debe contener coordenadas numéricas finitas.');
	}
	draftCrop = { ...recorte };
}

function cancelCrop(): void {
	limpiarRecorteActivo();
}

function applyCrop(id: number, recorteNuevo: Recorte): boolean {
	if (!Number.isFinite(id)) {
		throw new Error('El identificador del elemento a recortar debe ser un número válido.');
	}
	const elemento = elements.find((candidato) => candidato.id === id);
	if (!elemento) {
		throw new Error('No se encontró el elemento que quieres recortar.');
	}
	if (elemento.type !== 'image') {
		throw new Error('Solo se pueden recortar imágenes.');
	}
	if (elemento.locked) {
		throw new Error('No se puede recortar una imagen bloqueada.');
	}

	const completo = esRecorteCompleto(recorteNuevo);
	const recorteFinal: Recorte = completo
		? { ...RECORTE_COMPLETO }
		: {
				x: recorteNuevo.x,
				y: recorteNuevo.y,
				width: recorteNuevo.width,
				height: recorteNuevo.height
			};
	const nuevaCaja = cajaTrasRecorte(elemento, recorteFinal);

	const sinCambio =
		(completo && !elemento.crop) ||
		(elemento.crop !== undefined &&
			Math.abs(elemento.crop.x - recorteFinal.x) <= TOLERANCIA_RECORTE_COMPLETO &&
			Math.abs(elemento.crop.y - recorteFinal.y) <= TOLERANCIA_RECORTE_COMPLETO &&
			Math.abs(elemento.crop.width - recorteFinal.width) <= TOLERANCIA_RECORTE_COMPLETO &&
			Math.abs(elemento.crop.height - recorteFinal.height) <= TOLERANCIA_RECORTE_COMPLETO);

	limpiarRecorteActivo();
	if (sinCambio) {
		return false;
	}

	elements = elements.map((actual) => {
		if (actual.id !== id) {
			return actual;
		}
		const actualizado: ElementoEditor = {
			...actual,
			x: nuevaCaja.x,
			y: nuevaCaja.y,
			width: nuevaCaja.width,
			height: nuevaCaja.height
		};
		if (completo) {
			delete actualizado.crop;
		} else {
			actualizado.crop = recorteFinal;
		}
		return actualizado;
	});
	registrarActual();
	return true;
}

function confirmCrop(): boolean {
	if (croppingId === null || draftCrop === null) {
		return false;
	}
	return applyCrop(croppingId, draftCrop);
}

function resetCrop(id?: number): boolean {
	if (id !== undefined && !Number.isFinite(id)) {
		throw new Error('El identificador del elemento a restaurar debe ser un número válido.');
	}
	const objetivoId = id ?? croppingId ?? (selectedIds.length === 1 ? selectedIds[0] : null);
	if (objetivoId === null) {
		return false;
	}
	return applyCrop(objetivoId, RECORTE_COMPLETO);
}

function replaceElements(nuevos: ElementoEditor[]): void {
	if (!Array.isArray(nuevos)) throw new Error('Los elementos nuevos deben ser una lista.');
	elements = nuevos;
	selectedIds = vaciar();
	limpiarRecorteActivo();
	registrarActual();
}

function addDrawing(puntos: Punto[], opciones: { color: string; grosor: number; opacidad: number }): void {
	elements = [...elements, crearTrazo(puntos, { ...opciones, z: siguienteCapa(elements) })];
	registrarActual();
}

function eraseAt(punto: Punto, radio: number): void {
	const restantes = elements.filter(
		(elemento) => elemento.locked || !tocaTrazo(elemento, punto, radio)
	);
	if (restantes.length !== elements.length) {
		elements = restantes;
	}
}

function addText(opciones?: Parameters<typeof crearTexto>[1]): void {
	agregar([crearTexto(siguienteCapa(elements), opciones)]);
}

async function addImage(file: File, x: number = 50, y: number = 50): Promise<void> {
	try {
		const resultado = await leerImagenSubida(file);
		const dimensiones = ajustarTamano(resultado.width, resultado.height, 150);
		const posX = Math.max(0, x - dimensiones.width / 2);
		const posY = Math.max(0, y - dimensiones.height / 2);
		const nueva = crearImagen(
			resultado.url,
			dimensiones.width,
			dimensiones.height,
			posX,
			posY,
			siguienteCapa(elements)
		);
		elements = [...elements, nueva];
		selectedIds = [nueva.id];
		registrarActual();
	} catch (error) {
		const mensaje =
			error instanceof Error ? error.message : 'No se pudo agregar la imagen seleccionada.';
		registro.aviso('imagen_subida_rechazada', { estado: 'rechazada' });
		toast.error(mensaje);
	}
}

async function addImageFromUrl(url: string, x: number = 50, y: number = 50): Promise<void> {
	if (typeof url !== 'string' || !url.trim()) {
		return;
	}
	const reales = await medirImagenRemota(url);
	const dimensiones = ajustarTamano(reales.width, reales.height, 200);
	const nueva = crearImagen(
		url,
		dimensiones.width,
		dimensiones.height,
		x,
		y,
		siguienteCapa(elements)
	);
	agregar([nueva]);
}

function addShape(type: TipoForma): void {
	agregar([crearForma(type, siguienteCapa(elements))]);
}

function changeTextAlign(align: Alineacion): void {
	updateSelectedElement({ textAlign: align }, true);
}

function changeFontSize(delta: number): void {
	const conjunto = new Set(idsEditables());
	if (conjunto.size === 0 || !Number.isFinite(delta)) return;
	elements = elements.map((elemento) => {
		if (conjunto.has(elemento.id) && elemento.type === 'text') {
			const nuevoTamano = Math.max(8, Math.min(120, (elemento.fontSize || 16) + delta));
			return { ...elemento, fontSize: nuevoTamano };
		}
		return elemento;
	});
	registrarActual();
}

function updateFontSizeFromInput(event: Event): void {
	const input = event.target as HTMLInputElement;
	const valor = parseInt(input.value, 10);
	if (!Number.isNaN(valor)) {
		const acotado = Math.max(8, Math.min(120, valor));
		updateSelectedElement({ fontSize: acotado }, true);
	}
}

function toggleFlip(): void {
	const conjunto = new Set(idsEditables());
	if (conjunto.size === 0) return;
	elements = elements.map((elemento) =>
		conjunto.has(elemento.id) ? { ...elemento, flipX: !elemento.flipX } : elemento
	);
	registrarActual();
}

function changeLineHeight(newLineHeight: number): void {
	updateSelectedElement({ lineHeight: newLineHeight }, true);
}

function runShortcut(evento: EventoTeclado): boolean {
	const atajo = resolverAtajo(evento);
	if (!atajo) {
		return false;
	}
	if (atajo.accion === 'guardar' || atajo.accion === 'pegar') {
		return false;
	}
	if (croppingId !== null) {
		if (atajo.accion === 'soltar') {
			if ('preventDefault' in evento && typeof evento.preventDefault === 'function') {
				evento.preventDefault();
			}
			cancelCrop();
			return true;
		}
		return false;
	}
	if (atajo.accion === 'eliminar' && selectedIds.length === 0) {
		return false;
	}
	if (atajo.accion === 'mover' && selectedIds.length === 0) {
		return false;
	}

	if ('preventDefault' in evento && typeof evento.preventDefault === 'function') {
		evento.preventDefault();
	}

	switch (atajo.accion) {
		case 'deshacer':
			undo();
			return true;
		case 'rehacer':
			redo();
			return true;
		case 'copiar':
			copySelected();
			return true;
		case 'cortar':
			cutSelected();
			return true;
		case 'seleccionar-todo':
			selectAll();
			return true;
		case 'agrupar':
			group();
			return true;
		case 'desagrupar':
			ungroup();
			return true;
		case 'duplicar':
			duplicateSelectedElement();
			return true;
		case 'eliminar':
			deleteSelected();
			return true;
		case 'soltar':
			deselect();
			return true;
		case 'mover':
			nudgeSelected(atajo.dx, atajo.dy);
			return true;
	}
}

function init(base: unknown, activityId: number | null, activityNameStr: string | null): void {
	const normalizados = normalizarElementos(base);
	baseElements = normalizados.map((elemento) => ({ ...elemento }));
	elements = normalizados.map((elemento) => ({ ...elemento }));
	const instantanea = serializarEstado(elements);
	historial = crearHistorial(instantanea);
	instantaneaGuardada = instantanea;
	currentActivityId = activityId;
	activityName = activityNameStr || 'Plantilla sin nombre';
	nombreGuardado = activityName;
	selectedIds = vaciar();
	elementosInicioArrastre = null;
	idsArrastre = [];
	ultimoAgregado = null;
	limpiarRecorteActivo();
}

function setLoadedActivity(id: number, name: string, loadedElements: unknown): void {
	init(loadedElements, id, name);
}

function resetToBase(): void {
	init(baseElements, currentActivityId, activityName);
}

function tomarInstantanea(): string {
	return serializarEstado(elements);
}

function setSavedAsNew(id: number, name: string, instantanea: string = tomarInstantanea()): void {
	currentActivityId = id;
	setChangesSaved(name, instantanea);
}

function setChangesSaved(
	name: string = activityName,
	instantanea: string = tomarInstantanea()
): void {
	nombreGuardado = name;
	instantaneaGuardada = instantanea;
}

function getActivityPayload(templateId: string) {
	return {
		name: activityName.trim() || 'Plantilla sin nombre',
		templateId,
		elements
	};
}

function updateActivityName(name: string): void {
	if (name !== activityName) {
		activityName = name;
	}
}

export const editorStore = {
	get elements() {
		return elements;
	},
	get selectedIds() {
		return selectedIds;
	},
	get selectedElementId() {
		return selectedIds.length > 0 ? selectedIds[0] : null;
	},
	get hasClipboard() {
		return clipboard !== null && clipboard.length > 0;
	},
	get hasUnsavedChanges() {
		return hasUnsavedChanges;
	},
	get activityName() {
		return activityName;
	},
	get currentActivityId() {
		return currentActivityId;
	},
	get selectedElement() {
		return selectedElement;
	},
	get isLocked() {
		return isLocked;
	},
	get isGrouped() {
		return isGrouped;
	},
	get ultimoAgregado() {
		return ultimoAgregado;
	},
	get guias() {
		return guias;
	},
	get canUndo() {
		return canUndo;
	},
	get canRedo() {
		return canRedo;
	},
	get croppingId() {
		return croppingId;
	},
	get draftCrop() {
		return draftCrop;
	},
	undo,
	redo,
	updateElement,
	updateSelectedElement,
	startMove,
	moveBy,
	endMove,
	nudgeSelected,
	runShortcut,
	selectElement,
	selectAll,
	selectInZone,
	deselect,
	deleteSelected,
	duplicateSelectedElement,
	copySelected,
	paste,
	reorder,
	align,
	distribute,
	group,
	ungroup,
	setLocked,
	toggleLock,
	addBlock,
	addPictogram,
	startCrop,
	updateDraftCrop,
	confirmCrop,
	cancelCrop,
	applyCrop,
	resetCrop,
	addElements,
	replaceElements,
	addDrawing,
	eraseAt,
	endErase: registrarActual,
	addText,
	addImage,
	addImageFromUrl,
	addShape,
	changeTextAlign,
	changeFontSize,
	updateFontSizeFromInput,
	toggleFlip,
	changeLineHeight,
	init,
	setLoadedActivity,
	resetToBase,
	tomarInstantanea,
	setSavedAsNew,
	setChangesSaved,
	getActivityPayload,
	updateActivityName
};

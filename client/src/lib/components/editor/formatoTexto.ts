export type ComandoFormato =
	| 'bold'
	| 'italic'
	| 'underline'
	| 'insertUnorderedList'
	| 'insertOrderedList'
	| 'foreColor'
	| 'hiliteColor';

export function aplicarFormato(elementoId: number | null, comando: ComandoFormato, valor?: string): void {
	if (elementoId === null) return;
	const envoltura = document.querySelector(`[data-element-id="${elementoId}"]`);
	envoltura?.dispatchEvent(new CustomEvent('exec-cmd', { detail: { command: comando, value: valor }, bubbles: true }));
}

export function obtenerSeleccionDeTexto(): Range | null {
	const seleccion = window.getSelection();
	const dentroDelTexto = seleccion?.anchorNode?.parentElement?.closest('.text-content[contenteditable="true"]');
	return seleccion && seleccion.rangeCount > 0 && dentroDelTexto ? seleccion.getRangeAt(0).cloneRange() : null;
}

export function recuperarSeleccionDeTexto(rango: Range | null): void {
	if (!rango || !rango.startContainer.isConnected) return;
	const seleccion = window.getSelection();
	seleccion?.removeAllRanges();
	seleccion?.addRange(rango);
}

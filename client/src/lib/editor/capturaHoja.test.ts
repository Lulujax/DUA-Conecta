import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('$env/static/public', () => ({ PUBLIC_API_URL: 'http://api.prueba' }));

import { ErrorImagenes, conHojaPreparada } from './capturaHoja';

function crearContenedorPrueba() {
	const padre = document.createElement('div');
	padre.style.transform = 'scale(0.5)';
	const hoja = document.createElement('div');
	padre.appendChild(hoja);
	document.body.appendChild(padre);
	return { padre, hoja };
}

function definirDimensionesImagen(
	img: HTMLImageElement,
	cajaAncho: number,
	cajaAlto: number,
	naturalAncho: number,
	naturalAlto: number
) {
	Object.defineProperty(img, 'clientWidth', { configurable: true, value: cajaAncho });
	Object.defineProperty(img, 'clientHeight', { configurable: true, value: cajaAlto });
	Object.defineProperty(img, 'naturalWidth', { configurable: true, value: naturalAncho });
	Object.defineProperty(img, 'naturalHeight', { configurable: true, value: naturalAlto });
}

describe('capturaHoja', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		vi.restoreAllMocks();
	});

	it('reemplaza solo imágenes externas, ajusta contain y transform del padre, y restaura todo al terminar', async () => {
		const { padre, hoja } = crearContenedorPrueba();

		const externa = document.createElement('img');
		externa.setAttribute('src', 'https://cdn.pixabay.com/foto.jpg');
		externa.setAttribute('style', 'object-fit: contain; width: 200px; height: 200px;');
		definirDimensionesImagen(externa, 200, 200, 400, 200);

		const local = document.createElement('img');
		const origenMismo = window.location.origin.startsWith('http')
			? `${window.location.origin}/mano_1.png`
			: '/mano_1.png';
		local.setAttribute('src', origenMismo);

		hoja.appendChild(externa);
		hoja.appendChild(local);

		const descargar = vi.fn().mockResolvedValue('data:image/jpeg;base64,AAA=');

		const resultado = await conHojaPreparada(
			hoja,
			async () => {
				expect(padre.style.transform).toBe('none');
				expect(externa.getAttribute('src')).toBe('data:image/jpeg;base64,AAA=');
				expect(local.getAttribute('src')).toBe(origenMismo);
				expect(externa.style.width).toBe('200px');
				expect(externa.style.height).toBe('100px');
				expect(externa.style.marginLeft).toBe('0px');
				expect(externa.style.marginTop).toBe('50px');
				expect(externa.style.objectFit).toBe('fill');
				return 'capturado';
			},
			descargar
		);

		expect(resultado).toBe('capturado');
		expect(descargar).toHaveBeenCalledTimes(1);
		expect(descargar).toHaveBeenCalledWith('https://cdn.pixabay.com/foto.jpg');
		expect(externa.getAttribute('src')).toBe('https://cdn.pixabay.com/foto.jpg');
		expect(externa.getAttribute('style')).toBe('object-fit: contain; width: 200px; height: 200px;');
		expect(padre.style.transform).toBe('scale(0.5)');
	});

	it('restaura imágenes y estilos aunque la acción de captura falle', async () => {
		const { padre, hoja } = crearContenedorPrueba();
		const externa = document.createElement('img');
		externa.setAttribute('src', 'https://images.pexels.com/a.jpg');
		hoja.appendChild(externa);

		const descargar = vi.fn().mockResolvedValue('data:image/jpeg;base64,BBB=');

		await expect(
			conHojaPreparada(
				hoja,
				async () => {
					expect(externa.getAttribute('src')).toBe('data:image/jpeg;base64,BBB=');
					throw new Error('Error simulado en captura');
				},
				descargar
			)
		).rejects.toThrow('Error simulado en captura');

		expect(externa.getAttribute('src')).toBe('https://images.pexels.com/a.jpg');
		expect(padre.style.transform).toBe('scale(0.5)');
	});

	it('lanza ErrorImagenes con la cantidad de fallos y restaura las imágenes ya cambiadas', async () => {
		const { padre, hoja } = crearContenedorPrueba();
		const okImg = document.createElement('img');
		okImg.setAttribute('src', 'https://cdn.pixabay.com/ok.jpg');
		const rota1 = document.createElement('img');
		rota1.setAttribute('src', 'https://cdn.pixabay.com/rota1.jpg');
		const rota2 = document.createElement('img');
		rota2.setAttribute('src', 'https://cdn.pixabay.com/rota2.jpg');

		hoja.append(okImg, rota1, rota2);

		const descargar = vi.fn(async (url: string) => {
			if (url.includes('ok.jpg')) {
				return 'data:image/jpeg;base64,CCC=';
			}
			throw new Error('Falló descarga');
		});
		const accion = vi.fn();

		let errorCapturado: unknown = null;
		try {
			await conHojaPreparada(hoja, accion, descargar);
		} catch (error) {
			errorCapturado = error;
		}

		expect(errorCapturado).toBeInstanceOf(ErrorImagenes);
		expect((errorCapturado as ErrorImagenes).cantidad).toBe(2);
		expect(accion).not.toHaveBeenCalled();
		expect(okImg.getAttribute('src')).toBe('https://cdn.pixabay.com/ok.jpg');
		expect(padre.style.transform).toBe('scale(0.5)');
	});

	it('conserva los estilos de recorte en imágenes recortadas y reemplaza su origen externo', async () => {
		const { hoja } = crearContenedorPrueba();
		const recortada = document.createElement('img');
		recortada.setAttribute('src', 'https://static.arasaac.org/pictograms/2349/2349_500.png');
		recortada.setAttribute('data-recortada', '');
		recortada.style.width = '200%';
		recortada.style.height = '400%';
		recortada.style.left = '-50%';
		recortada.style.top = '-200%';
		definirDimensionesImagen(recortada, 200, 200, 500, 500);
		hoja.appendChild(recortada);

		const descargar = vi.fn().mockResolvedValue('data:image/png;base64,DDD=');

		await conHojaPreparada(
			hoja,
			async () => {
				expect(recortada.getAttribute('src')).toBe('data:image/png;base64,DDD=');
				expect(recortada.style.width).toBe('200%');
				expect(recortada.style.height).toBe('400%');
				expect(recortada.style.left).toBe('-50%');
				expect(recortada.style.top).toBe('-200%');
				expect(recortada.style.marginLeft).toBe('');
				expect(recortada.style.marginTop).toBe('');
			},
			descargar
		);

		expect(descargar).toHaveBeenCalledTimes(1);
		expect(recortada.getAttribute('src')).toBe(
			'https://static.arasaac.org/pictograms/2349/2349_500.png'
		);
	});

	it('valida precondiciones cuando el contenedor o la acción no son válidos', async () => {
		await expect(
			conHojaPreparada(null as unknown as HTMLElement, async () => 'ok')
		).rejects.toThrow(/contenedor/i);

		const { hoja } = crearContenedorPrueba();
		await expect(
			conHojaPreparada(hoja, null as unknown as () => Promise<string>)
		).rejects.toThrow(/función/i);
	});
});

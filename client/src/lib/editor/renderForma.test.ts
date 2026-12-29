import { describe, expect, it } from 'vitest';
import { FORMAS_VALIDAS } from './formas';
import { renderizarFormaSvg, renderizarTrazoSvg } from './renderForma';
import type { ElementoEditor, TipoForma } from './tipos';

function crearFormaBase(shapeType: TipoForma, parcial?: Partial<ElementoEditor>): ElementoEditor {
	return {
		id: 1,
		type: 'shape',
		shapeType,
		x: 0,
		y: 0,
		width: 100,
		height: 80,
		z: 1,
		stroke: '#112233',
		fill: '#abcdef',
		strokeWidth: 4,
		...parcial
	};
}

describe('renderForma', () => {
	it('renderiza todas las formas válidas con SVG y bordes dentro de la caja', () => {
		for (const forma of FORMAS_VALIDAS) {
			const svg = renderizarFormaSvg(crearFormaBase(forma));
			expect(svg.startsWith('<svg ')).toBe(true);
			expect(svg.endsWith('</svg>')).toBe(true);
		}

		const rect = renderizarFormaSvg(crearFormaBase('rectangle'));
		expect(rect).toContain('<rect x="2" y="2" width="96" height="76"');

		const redondeado = renderizarFormaSvg(crearFormaBase('rounded'));
		expect(redondeado).toContain('<rect x="2" y="2" width="96" height="76" rx="14.4" ry="14.4"');

		const elipse = renderizarFormaSvg(crearFormaBase('ellipse', { width: 100, height: 60 }));
		expect(elipse).toContain('<ellipse cx="50%" cy="50%" rx="48" ry="28"');

		const rombo = renderizarFormaSvg(crearFormaBase('diamond'));
		expect(rombo).toContain('<polygon points="50,2 98,40 50,78 2,40"');

		const estrella = renderizarFormaSvg(crearFormaBase('star'));
		const coincidenciaEstrella = estrella.match(/points="([^"]+)"/);
		expect(coincidenciaEstrella?.[1].split(' ')).toHaveLength(10);

		const corazon = renderizarFormaSvg(crearFormaBase('heart'));
		expect(corazon).toContain('<path d="M ');

		const globo = renderizarFormaSvg(crearFormaBase('bubble'));
		expect(globo).toContain('<path d="M ');
		expect(globo).toContain('Q ');

		const punteada4 = renderizarFormaSvg(crearFormaBase('dashed', { strokeWidth: 4 }));
		const punteada2 = renderizarFormaSvg(crearFormaBase('dashed', { strokeWidth: 2 }));
		expect(punteada4).toContain('stroke-dasharray="12 8"');
		expect(punteada2).toContain('stroke-dasharray="6 4"');
	});

	it('renderiza trazos SVG con viewBox, overflow visible, fill none y extremos redondeados', () => {
		const trazo: ElementoEditor = {
			id: 2,
			type: 'drawing',
			x: 10,
			y: 20,
			width: 120,
			height: 80,
			z: 1,
			stroke: '#334455',
			strokeWidth: 5,
			points: [0, 0, 0.5, 1, 1, 0]
		};

		const svg = renderizarTrazoSvg(trazo);
		expect(svg).toContain('viewBox="0 0 120 80"');
		expect(svg).toContain('overflow="visible"');
		expect(svg).toContain('fill="none"');
		expect(svg).toContain('stroke="#334455"');
		expect(svg).toContain('stroke-width="5"');
		expect(svg).toContain('stroke-linecap="round"');
		expect(svg).toContain('stroke-linejoin="round"');
		expect(svg).toContain('d="M 0 0 Q 60 80 90 40 L 120 0"');
	});

	it('sanea colores inseguros y maneja trazos de un solo punto', () => {
		const formaInsegura = renderizarFormaSvg(
			crearFormaBase('rectangle', {
				stroke: 'javascript:alert(1)',
				fill: 'url(malo)'
			})
		);
		expect(formaInsegura).toContain('stroke="#000000"');
		expect(formaInsegura).toContain('fill="transparent"');

		const toque: ElementoEditor = {
			id: 3,
			type: 'drawing',
			x: 0,
			y: 0,
			width: 10,
			height: 10,
			z: 1,
			stroke: 'invalido',
			strokeWidth: 4,
			points: [0.5, 0.5]
		};
		const svgToque = renderizarTrazoSvg(toque);
		expect(svgToque).toContain('stroke="#000000"');
		expect(svgToque).toContain('d="M 5 5 l 0.01 0"');
	});

	it('lanza error claro con elementos inválidos', () => {
		const texto: ElementoEditor = {
			id: 1,
			type: 'text',
			content: 'Hola',
			x: 0,
			y: 0,
			width: 50,
			height: 20,
			z: 1
		};
		expect(() => renderizarFormaSvg(texto)).toThrow(/forma válida/i);
		expect(() =>
			renderizarFormaSvg(crearFormaBase('inexistente' as TipoForma))
		).toThrow(/forma válida/i);
		expect(() => renderizarTrazoSvg(texto)).toThrow(/trazo válido/i);
		expect(() =>
			renderizarTrazoSvg({
				id: 4,
				type: 'drawing',
				x: 0,
				y: 0,
				width: 20,
				height: 20,
				z: 1,
				points: [0.5]
			})
		).toThrow(/puntos válidos/i);
	});
});

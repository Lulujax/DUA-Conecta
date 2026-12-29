import { describe, expect, it } from 'vitest';
import { AREAS, CICLOS, IDEAS } from './catalogo';
import { filtrarIdeas } from './filtrar';
import type { CriteriosFiltro, FiltroArea, FiltroCiclo, Idea } from './tipos';

describe('catálogo de ideas', () => {
	it('contiene exactamente 48 ideas con identificadores únicos y todos los campos llenos', () => {
		expect(IDEAS).toHaveLength(48);

		const identificadores = new Set(IDEAS.map((idea) => idea.id));
		expect(identificadores.size).toBe(48);

		const ciclosValidos = new Set(CICLOS.map((ciclo) => ciclo.id));
		const areasValidas = new Set(AREAS.map((area) => area.id));

		for (const idea of IDEAS) {
			expect(idea.id.trim().length).toBeGreaterThan(0);
			expect(idea.id).toMatch(/^[a-z0-9-]+$/);
			expect(idea.id.endsWith(`-${idea.ciclo}`)).toBe(true);
			expect(idea.titulo.trim().length).toBeGreaterThan(0);
			expect(idea.titulo).not.toMatch(/^\d+\./);
			expect(ciclosValidos.has(idea.ciclo)).toBe(true);
			expect(areasValidas.has(idea.area)).toBe(true);
			expect(idea.objetivo.trim().length).toBeGreaterThan(0);
			expect(idea.descripcion.trim().length).toBeGreaterThan(0);
			expect(idea.adaptaciones.length).toBeGreaterThan(0);

			for (const adaptacion of idea.adaptaciones) {
				expect(adaptacion.perfil.trim().length).toBeGreaterThan(0);
				expect(adaptacion.texto.trim().length).toBeGreaterThan(0);
			}
		}
	});

	it('expone los ciclos y áreas esperados sin emojis', () => {
		expect(CICLOS).toHaveLength(3);
		expect(AREAS).toHaveLength(4);

		for (const ciclo of CICLOS) {
			expect(ciclo.nombre.trim().length).toBeGreaterThan(0);
			expect(ciclo.grados.trim().length).toBeGreaterThan(0);
		}

		for (const area of AREAS) {
			expect(area.nombre.trim().length).toBeGreaterThan(0);
			expect(area.nombre).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
		}
	});
});

describe('filtrarIdeas', () => {
	it('filtra correctamente por ciclo, área y búsqueda en el caso feliz', () => {
		const primerCiclo = filtrarIdeas(IDEAS, {
			ciclo: 'primero',
			area: 'todos',
			busqueda: ''
		});
		expect(primerCiclo).toHaveLength(16);
		expect(primerCiclo.every((idea) => idea.ciclo === 'primero')).toBe(true);

		const matematica = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'matematica',
			busqueda: ''
		});
		expect(matematica).toHaveLength(12);
		expect(matematica.every((idea) => idea.area === 'matematica')).toBe(true);

		const combinado = filtrarIdeas(IDEAS, {
			ciclo: 'segundo',
			area: 'matematica',
			busqueda: 'LEGO'
		});
		expect(combinado).toHaveLength(1);
		expect(combinado.map((idea) => idea.id)).toEqual(['problemas-con-lego-segundo']);
	});

	it('busca en título, objetivo, descripción y perfiles de adaptación', () => {
		const porTitulo = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'Pescando Rimas'
		});
		expect(porTitulo.map((idea) => idea.id)).toEqual(['pescando-rimas-primero']);

		const porObjetivo = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'plano cartesiano'
		});
		expect(porObjetivo.map((idea) => idea.id)).toEqual(['batalla-naval-de-coordenadas-tercero']);

		const porDescripcion = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'volcán de bicarbonato'
		});
		expect(porDescripcion.map((idea) => idea.id)).toEqual([
			'experimentos-cientificos-hands-on-tercero'
		]);

		const porPerfil = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'Altas Capacidades'
		});
		expect(porPerfil.map((idea) => idea.id)).toEqual(['sudokus-y-kenken-tercero']);
	});

	it('devuelve todas las ideas correspondientes cuando la búsqueda está vacía o solo tiene espacios', () => {
		const conCadenaVacia = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: ''
		});
		expect(conCadenaVacia).toHaveLength(48);

		const conEspacios = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: '   '
		});
		expect(conEspacios).toHaveLength(48);

		const sinCriterios = filtrarIdeas(IDEAS, {});
		expect(sinCriterios).toHaveLength(48);
	});

	it('devuelve un arreglo vacío cuando no hay coincidencias', () => {
		const sinResultados = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'actividad-inexistente-xyz'
		});
		expect(sinResultados).toEqual([]);

		const cicloIncorrecto = filtrarIdeas(IDEAS, {
			ciclo: 'primero',
			area: 'matematica',
			busqueda: 'Sudokus'
		});
		expect(cicloIncorrecto).toEqual([]);
	});

	it('ignora mayúsculas y tildes al buscar en todos los campos admitidos', () => {
		const sinTildeEnTitulo = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'semaforo'
		});
		expect(sinTildeEnTitulo.map((idea) => idea.id)).toEqual(['semaforo-de-la-conducta-primero']);

		const mayusculasConTilde = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'GEOMETRÍA'
		});
		expect(mayusculasConTilde.map((idea) => idea.id)).toEqual(['geometria-con-palillos-segundo']);

		const sinTildeEnObjetivo = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'conciencia fonologica'
		});
		expect(sinTildeEnObjetivo.map((idea) => idea.id)).toEqual(['pescando-rimas-primero']);

		const sinTildeEnPerfil = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'hipersensibilidad tactil'
		});
		expect(sinTildeEnPerfil.map((idea) => idea.id)).toEqual(['modelado-con-arcilla-segundo']);

		const sinTildeEnPerfilDisgrafia = filtrarIdeas(IDEAS, {
			ciclo: 'todos',
			area: 'todos',
			busqueda: 'DISGRAFIA'
		});
		expect(sinTildeEnPerfilDisgrafia.map((idea) => idea.id)).toEqual([
			'creacion-de-un-blog-de-aula-tercero',
			'mecanografia-y-herramientas-digitales-tercero'
		]);
	});

	it('valida precondiciones y lanza errores claros en español', () => {
		expect(() => filtrarIdeas(null as unknown as Idea[], {})).toThrow(
			'La lista de ideas debe ser un arreglo válido.'
		);
		expect(() => filtrarIdeas(IDEAS, null as unknown as CriteriosFiltro)).toThrow(
			'Los criterios de filtrado deben ser un objeto válido.'
		);
		expect(() =>
			filtrarIdeas(IDEAS, { ciclo: 'cuarto' as unknown as FiltroCiclo })
		).toThrow('El ciclo indicado no es válido.');
		expect(() =>
			filtrarIdeas(IDEAS, { area: 'arte' as unknown as FiltroArea })
		).toThrow('El área indicada no es válida.');
		expect(() =>
			filtrarIdeas(IDEAS, { busqueda: 123 as unknown as string })
		).toThrow('El texto de búsqueda debe ser una cadena de caracteres.');
	});
});

import { describe, expect, it, vi } from 'vitest';
import {
	crearGuardadoAutomatico,
	type EstadoGuardado,
	type OpcionesGuardadoAutomatico
} from './guardadoAutomatico';

interface ColaTemporizadores {
	programar: (accion: () => void, esperaMs: number) => number;
	cancelar: (id: number) => void;
	ejecutarUltimo: () => void;
	pendientes: () => number;
	esperas: number[];
}

function crearRelojFalso(): ColaTemporizadores {
	let siguienteId = 1;
	const tareas = new Map<number, () => void>();
	const esperas: number[] = [];

	return {
		esperas,
		programar(accion: () => void, esperaMs: number) {
			const id = siguienteId;
			siguienteId += 1;
			tareas.set(id, accion);
			esperas.push(esperaMs);
			return id;
		},
		cancelar(id: number) {
			tareas.delete(id);
		},
		ejecutarUltimo() {
			const entradas = Array.from(tareas.entries());
			if (entradas.length === 0) {
				return;
			}
			const [id, accion] = entradas[entradas.length - 1];
			tareas.delete(id);
			accion();
		},
		pendientes() {
			return tareas.size;
		}
	};
}

function crearPromesaDiferida<T>() {
	let resolver!: (valor: T) => void;
	let rechazar!: (motivo: unknown) => void;
	const promesa = new Promise<T>((res, rej) => {
		resolver = res;
		rechazar = rej;
	});
	return { promesa, resolver, rechazar };
}

async function vaciarMicrotareas(): Promise<void> {
	for (let indice = 0; indice < 6; indice += 1) {
		await Promise.resolve();
	}
}

describe('guardadoAutomatico', () => {
	it('reinicia la espera ante cambios seguidos y guarda una sola vez', async () => {
		const reloj = crearRelojFalso();
		const estados: EstadoGuardado[] = [];
		const guardar = vi.fn(async () => true);

		const auto = crearGuardadoAutomatico({
			esperaMs: 4000,
			guardar,
			alCambiarEstado: (estado) => estados.push(estado),
			programar: reloj.programar,
			cancelar: reloj.cancelar
		});

		auto.avisarCambio();
		auto.avisarCambio();
		auto.avisarCambio();

		expect(reloj.pendientes()).toBe(1);
		expect(reloj.esperas).toEqual([4000, 4000, 4000]);
		expect(guardar).not.toHaveBeenCalled();
		expect(estados).toEqual(['pendiente']);

		reloj.ejecutarUltimo();
		await vaciarMicrotareas();

		expect(guardar).toHaveBeenCalledTimes(1);
		expect(estados).toEqual(['pendiente', 'guardando', 'al-dia']);
	});

	it('nunca corre dos guardados a la vez y vuelve a guardar si hubo cambio en curso', async () => {
		const reloj = crearRelojFalso();
		const estados: EstadoGuardado[] = [];
		const primero = crearPromesaDiferida<boolean>();
		const segundo = crearPromesaDiferida<boolean>();
		let activos = 0;
		let maximoActivos = 0;
		let llamadas = 0;

		const guardar = vi.fn(async () => {
			llamadas += 1;
			activos += 1;
			maximoActivos = Math.max(maximoActivos, activos);
			const resultado = await (llamadas === 1 ? primero.promesa : segundo.promesa);
			activos -= 1;
			return resultado;
		});

		const auto = crearGuardadoAutomatico({
			esperaMs: 4000,
			guardar,
			alCambiarEstado: (estado) => estados.push(estado),
			programar: reloj.programar,
			cancelar: reloj.cancelar
		});

		const promesaGuardarYa = auto.guardarYa();
		expect(guardar).toHaveBeenCalledTimes(1);
		expect(estados).toEqual(['guardando']);

		auto.avisarCambio();
		const segundaPromesa = auto.guardarYa();
		expect(guardar).toHaveBeenCalledTimes(1);

		primero.resolver(true);
		await vaciarMicrotareas();

		expect(guardar).toHaveBeenCalledTimes(2);
		segundo.resolver(true);

		expect(await promesaGuardarYa).toBe(true);
		expect(await segundaPromesa).toBe(true);
		expect(maximoActivos).toBe(1);
		expect(estados).toEqual(['guardando', 'al-dia']);
	});

	it('cuenta un error lanzado como falla y permite reintentar cuando vuelve la conexión', async () => {
		const reloj = crearRelojFalso();
		const estados: EstadoGuardado[] = [];
		let debeFallar = true;

		const guardar = vi.fn(async () => {
			if (debeFallar) {
				throw new Error('Sin red');
			}
			return true;
		});

		const auto = crearGuardadoAutomatico({
			esperaMs: 4000,
			guardar,
			alCambiarEstado: (estado) => estados.push(estado),
			programar: reloj.programar,
			cancelar: reloj.cancelar
		});

		expect(await auto.guardarYa()).toBe(false);
		expect(estados).toEqual(['guardando', 'sin-conexion']);

		debeFallar = false;
		expect(await auto.reintentar()).toBe(true);
		expect(estados).toEqual(['guardando', 'sin-conexion', 'guardando', 'al-dia']);

		expect(await auto.reintentar()).toBe(true);
		expect(guardar).toHaveBeenCalledTimes(2);
	});

	it('guardarYa cancela el temporizador pendiente y detiene futuras ejecuciones al detener', async () => {
		const reloj = crearRelojFalso();
		const guardar = vi.fn(async () => true);

		const auto = crearGuardadoAutomatico({
			esperaMs: 4000,
			guardar,
			alCambiarEstado: () => {},
			programar: reloj.programar,
			cancelar: reloj.cancelar
		});

		auto.avisarCambio();
		expect(reloj.pendientes()).toBe(1);
		expect(await auto.guardarYa()).toBe(true);
		expect(reloj.pendientes()).toBe(0);
		expect(guardar).toHaveBeenCalledTimes(1);

		auto.avisarCambio();
		expect(reloj.pendientes()).toBe(1);
		auto.detener();
		expect(reloj.pendientes()).toBe(0);

		auto.avisarCambio();
		expect(reloj.pendientes()).toBe(0);
		expect(await auto.guardarYa()).toBe(false);
		expect(guardar).toHaveBeenCalledTimes(1);
	});

	it('valida precondiciones al crear el guardado automático', () => {
		const base = {
			esperaMs: 1000,
			guardar: async () => true,
			alCambiarEstado: () => {}
		};

		expect(() => crearGuardadoAutomatico({ ...base, esperaMs: -1 })).toThrow(/espera/i);
		expect(() =>
			crearGuardadoAutomatico({ ...base, guardar: null as unknown as () => Promise<boolean> })
		).toThrow(/guardado/i);
		expect(() =>
			crearGuardadoAutomatico({
				...base,
				alCambiarEstado: null as unknown as OpcionesGuardadoAutomatico['alCambiarEstado']
			})
		).toThrow(/estado/i);
	});
});

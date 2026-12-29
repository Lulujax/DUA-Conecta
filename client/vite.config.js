import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

const PRUEBAS_CON_NAVEGADOR = [
	'src/lib/editor/{capturaHoja,imagenes,atajos,guardado,hoja,editorStoreApoyosRecorte}.test.ts',
	'src/lib/stores/auth.test.ts'
];

export default defineConfig(({ mode }) => ({
	plugins: [sveltekit()],
	optimizeDeps: { exclude: ['@lucide/svelte'] },
	...(mode === 'test' ? { resolve: { conditions: ['browser'] } } : {}),
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: 'logica',
					environment: 'node',
					include: ['src/**/*.test.ts'],
					exclude: PRUEBAS_CON_NAVEGADOR
				}
			},
			{
				extends: true,
				test: { name: 'navegador', environment: 'jsdom', include: PRUEBAS_CON_NAVEGADOR }
			}
		]
	}
}));

<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import FlipHorizontal2 from '@lucide/svelte/icons/flip-horizontal-2';
	import Group from '@lucide/svelte/icons/group';
	import Lock from '@lucide/svelte/icons/lock';
	import LockOpen from '@lucide/svelte/icons/lock-open';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Ungroup from '@lucide/svelte/icons/ungroup';
	import { editorStore } from '$lib/editor/editor.store.svelte';
	import MenuOrganizar from './MenuOrganizar.svelte';
</script>

{#if editorStore.isLocked}
	<div class="grupo">
		<button class="texto desbloquear" onclick={editorStore.toggleLock}><LockOpen size={18} aria-hidden="true" />Desbloquear</button>
	</div>
{:else}
	<div class="grupo">
		<button class="boton-icono borrar" onclick={editorStore.deleteSelected} title="Borrar" aria-label="Borrar">
			<Trash2 size={20} aria-hidden="true" />
		</button>
		<button class="boton-icono" onclick={editorStore.duplicateSelectedElement} title="Duplicar (Ctrl+D)" aria-label="Duplicar">
			<Copy size={20} aria-hidden="true" />
		</button>
		<button class="boton-icono" onclick={editorStore.toggleFlip} title="Voltear" aria-label="Voltear">
			<FlipHorizontal2 size={20} aria-hidden="true" />
		</button>
		<button class="boton-icono" onclick={editorStore.toggleLock} title="Bloquear" aria-label="Bloquear">
			<Lock size={20} aria-hidden="true" />
		</button>
		{#if editorStore.isGrouped}
			<button class="boton-icono" onclick={editorStore.ungroup} title="Desagrupar (Ctrl+Shift+G)" aria-label="Desagrupar">
				<Ungroup size={20} aria-hidden="true" />
			</button>
		{:else if editorStore.selectedIds.length > 1}
			<button class="boton-icono" onclick={editorStore.group} title="Agrupar (Ctrl+G)" aria-label="Agrupar">
				<Group size={20} aria-hidden="true" />
			</button>
		{/if}
		<MenuOrganizar />
	</div>
{/if}

<style>
	.borrar {
		color: var(--error);
	}

	.desbloquear {
		display: inline-flex;
		align-items: center;
		gap: var(--e-2);
	}
</style>

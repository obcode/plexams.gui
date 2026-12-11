<script lang="ts">
	import EmailSender from '#lib/email/EmailSender.svelte';
	import type { EmailDef } from '#lib/email/emails.js';
	import { formatDateInput, fromDateInput, toDateInput } from '#lib/email/feedbackDate.js';

	let {
		email,
		conditionsDone = {},
		allRequirementsPresent = false,
		defaultFeedbackDate = null
	}: {
		email: EmailDef;
		conditionsDone?: Record<string, boolean>;
		allRequirementsPresent?: boolean;
		/** Default-Frist des Backends (ISO), solange sie lädt null */
		defaultFeedbackDate?: string | null;
	} = $props();

	// Rückmeldefrist: vorbelegt mit dem Default, bis man selbst etwas wählt.
	let defaultDay = $derived(toDateInput(defaultFeedbackDate));
	let chosenDay: string | null = $state(null);
	let feedbackDay = $derived(chosenDay ?? defaultDay);
	let isDefault = $derived(!chosenDay || chosenDay === defaultDay);
	const today = toDateInput(new Date().toISOString());

	let extraArgs = $derived(
		email.feedbackDate
			? {
					...(email.extraArgs ?? {}),
					// leer → null → das Backend nimmt seinen Default
					feedbackDate: { type: 'Time', value: fromDateInput(feedbackDay) }
				}
			: (email.extraArgs ?? {})
	);
</script>

<div id={email.key} class="flex scroll-mt-20 flex-col gap-2">
	<EmailSender
		emailKey={email.key}
		title={email.title}
		description={email.description}
		{extraArgs}
		conditionKey={email.conditionKey ?? ''}
		{conditionsDone}
		hideRealSend={email.key === 'sendEmailInvigilationsMissing' && allRequirementsPresent}
		hideRealSendHint="alle Anforderungen vorhanden — kein Versand nötig"
	>
		{#if email.feedbackDate}
			<div class="flex flex-wrap items-center gap-2 text-sm">
				<label class="flex items-center gap-2" for="{email.key}-feedback">Rückmeldung bis</label>
				<input
					id="{email.key}-feedback"
					type="date"
					class="input input-sm w-full sm:w-44"
					min={today}
					value={feedbackDay}
					onchange={(e) => (chosenDay = e.currentTarget.value)}
				/>
				{#if isDefault}
					<span class="text-xs text-base-content/50">Standard: eine Woche ab heute</span>
				{:else}
					<button class="btn btn-ghost btn-xs" onclick={() => (chosenDay = null)}>
						zurück auf {formatDateInput(defaultDay) || 'Standard'}
					</button>
				{/if}
			</div>
		{/if}
	</EmailSender>
	{#if email.links}
		<div class="flex flex-wrap gap-2 px-1">
			{#each email.links as link}
				<a
					href={link.href}
					class="btn btn-sm h-auto max-w-full gap-2 whitespace-normal {link.primary
						? 'btn-primary'
						: 'btn-outline'}"
				>
					{link.label}
				</a>
			{/each}
		</div>
	{/if}
</div>

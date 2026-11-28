<script lang="ts">
import {
	loadSearchIndex,
	searchLocalDocuments,
	searchPagefind,
	type SearchDocument,
	type SearchResult,
} from "@utils/search-utils";
import { onMount } from "svelte";

let query = "";
let results: SearchResult[] = [];
let loading = true;
let error = "";
let searchIndex: SearchDocument[] = [];
let searchIndexLoaded = false;
let pagefindReady = false;
let generation = 0;

async function runSearch(searchQuery: string): Promise<void> {
	const currentGeneration = ++generation;
	if (!searchQuery) {
		results = [];
		loading = false;
		return;
	}

	loading = true;
	error = "";
	try {
		let searchResults: SearchResult[];
		if (import.meta.env.DEV) {
			if (!searchIndexLoaded) {
				throw new Error("Development search index is not available.");
			}
			searchResults = searchLocalDocuments(searchIndex, searchQuery, 100);
		} else {
			if (!pagefindReady) {
				throw new Error("Pagefind search index is not available.");
			}
			searchResults = await searchPagefind(searchQuery, 100);
		}
		if (currentGeneration === generation) results = searchResults;
	} catch (cause) {
		if (currentGeneration !== generation) return;
		console.error("Search results failed to load:", cause);
		error = "검색 결과를 불러오지 못했습니다.";
	} finally {
		if (currentGeneration === generation) loading = false;
	}
}

onMount(() => {
	query = new URLSearchParams(window.location.search).get("q")?.trim() ?? "";

	if (import.meta.env.DEV) {
		loadSearchIndex()
			.then((documents) => {
				searchIndex = documents;
				searchIndexLoaded = true;
				return runSearch(query);
			})
			.catch((cause: unknown) => {
				console.error("Search index failed to load:", cause);
				error = "검색 인덱스를 불러오지 못했습니다.";
				loading = false;
			});
		return;
	}

	const initialize = () => {
		pagefindReady = !!window.pagefind;
		void runSearch(query);
	};

	if (window.pagefind) {
		initialize();
		return;
	}

	let timeout: number | undefined;
	const cleanup = () => {
		if (timeout !== undefined) window.clearTimeout(timeout);
		document.removeEventListener("pagefindready", handleReady);
		document.removeEventListener("pagefindloaderror", handleLoadError);
	};
	const handleReady = () => {
		cleanup();
		initialize();
	};
	const handleLoadError = () => {
		cleanup();
		error = "검색 인덱스를 불러오지 못했습니다.";
		loading = false;
	};
	document.addEventListener("pagefindready", handleReady, { once: true });
	document.addEventListener("pagefindloaderror", handleLoadError, {
		once: true,
	});

	timeout = window.setTimeout(() => {
		if (window.pagefind) {
			handleReady();
		} else {
			handleLoadError();
		}
	}, 2500);

	return cleanup;
});
</script>

<section class="card-base px-6 py-6 md:px-8">
	<h1 class="mb-2 text-2xl font-bold text-90">
		{query ? `"${query}" 검색 결과` : "검색"}
	</h1>
	{#if query && !loading && !error}
		<p class="mb-5 text-sm text-50">{results.length}개의 결과</p>
	{/if}

	{#if loading}
		<p class="py-8 text-center text-50">검색 중...</p>
	{:else if error}
		<p class="py-8 text-center text-red-600 dark:text-red-400">{error}</p>
	{:else if !query}
		<p class="py-8 text-center text-50">검색어를 입력해 주세요.</p>
	{:else if results.length === 0}
		<p class="py-8 text-center text-50">검색 결과가 없습니다.</p>
	{:else}
		<div class="flex flex-col gap-2">
			{#each results as result}
				<a
					href={result.url}
					class="group rounded-xl px-4 py-3 transition hover:bg-[var(--btn-plain-bg-hover)]"
				>
					<h2 class="mb-1 font-bold text-90 group-hover:text-[var(--primary)]">
						{result.meta.title}
					</h2>
					<p class="text-sm text-50">{@html result.excerpt}</p>
				</a>
			{/each}
		</div>
	{/if}
</section>

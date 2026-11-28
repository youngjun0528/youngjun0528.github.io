import { url } from "./url-utils";

export interface SearchDocument {
	url: string;
	title: string;
	description: string;
	content: string;
}

export interface SearchResult {
	url: string;
	meta: { title: string };
	excerpt: string;
}

function escapeHtml(value: string): string {
	return value.replace(
		/[&<>"']/g,
		(character) =>
			({
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#39;",
			})[character] ?? character,
	);
}

function escapeRegExp(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function makeExcerpt(document: SearchDocument, query: string): string {
	const terms = query.trim().split(/\s+/).filter(Boolean);
	const source =
		[document.description, document.content].find((field) =>
			terms.some((term) =>
				field.toLocaleLowerCase().includes(term.toLocaleLowerCase()),
			),
		) ||
		document.description ||
		document.content;
	const lowerSource = source.toLocaleLowerCase();
	const matchIndex = terms
		.map((term) => lowerSource.indexOf(term.toLocaleLowerCase()))
		.filter((index) => index >= 0)
		.sort((a, b) => a - b)[0];
	const start =
		matchIndex !== undefined && matchIndex > 80 ? matchIndex - 80 : 0;
	const end = Math.min(source.length, start + 200);
	const excerpt = `${start > 0 ? "…" : ""}${source.slice(start, end)}${end < source.length ? "…" : ""}`;
	const escaped = escapeHtml(excerpt);
	const pattern = terms
		.sort((a, b) => b.length - a.length)
		.map(escapeHtml)
		.map(escapeRegExp)
		.join("|");

	return pattern
		? escaped.replace(new RegExp(`(${pattern})`, "giu"), "<mark>$1</mark>")
		: escaped;
}

export async function loadSearchIndex(): Promise<SearchDocument[]> {
	const response = await fetch(url("/search-index.json"));
	if (!response.ok) {
		throw new Error(`Search index request failed: ${response.status}`);
	}
	return response.json() as Promise<SearchDocument[]>;
}

export function searchLocalDocuments(
	documents: SearchDocument[],
	query: string,
	limit = 10,
): SearchResult[] {
	const terms = query
		.trim()
		.toLocaleLowerCase()
		.split(/\s+/)
		.filter(Boolean);

	return documents
		.map((document) => {
			const fields = [
				document.title,
				document.description,
				document.content,
			].map((field) => field.toLocaleLowerCase());
			if (!terms.every((term) => fields.some((field) => field.includes(term)))) {
				return null;
			}

			const title = document.title.toLocaleLowerCase();
			const description = document.description.toLocaleLowerCase();
			const score =
				terms.filter((term) => title.includes(term)).length * 10 +
				terms.filter((term) => description.includes(term)).length * 5;

			return {
				result: {
					url: document.url,
					meta: { title: document.title },
					excerpt: makeExcerpt(document, query),
				},
				score,
			};
		})
		.filter((match): match is { result: SearchResult; score: number } =>
			match !== null,
		)
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map((match) => match.result);
}

export async function searchPagefind(
	query: string,
	limit = 50,
): Promise<SearchResult[]> {
	if (!window.pagefind) {
		throw new Error("Pagefind search index is not available.");
	}

	const response = await window.pagefind.search(query);
	return Promise.all(
		response.results.slice(0, limit).map((item) => item.data()),
	);
}

import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getPostUrlBySlug } from "../utils/url-utils";

function markdownToText(markdown: string): string {
	return markdown
		.replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
		.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
		.replace(/<[^>]*>/g, " ")
		.replace(/[#>*_`~|]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

export const GET: APIRoute = async () => {
	if (import.meta.env.PROD) {
		return new Response("[]", {
			headers: {
				"Content-Type": "application/json; charset=utf-8",
			},
		});
	}

	const posts = await getCollection("posts");

	const documents = posts.map((post) => ({
		url: getPostUrlBySlug(post.slug),
		title: post.data.title,
		description: post.data.description ?? "",
		content: markdownToText(post.body),
	}));

	return new Response(JSON.stringify(documents), {
		headers: {
			"Content-Type": "application/json; charset=utf-8",
		},
	});
};

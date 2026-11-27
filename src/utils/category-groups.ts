import type { Category } from "./content-utils";

const categoryGroupByName: Record<string, string> = {
	Programming: "개발",
	"Modern Web": "개발",
	"Vue.js": "개발",
	"Software Architecture": "설계와 데이터",
	"System Design": "설계와 데이터",
	MySQL: "설계와 데이터",
	"Data Modeling": "설계와 데이터",
	"Software Engineering": "개발 방법론",
	"Unit Testing": "개발 방법론",
	Performance: "개발 방법론",
	Cloud: "인프라",
	"Linux Master": "인프라",
	ASDP: "자격증",
	Notes: "노트",
};

export type CategoryGroup = {
	name: string;
	categories: Category[];
};

export function groupCategories(categories: Category[]): CategoryGroup[] {
	const groups = new Map<string, Category[]>();
	for (const category of categories) {
		const groupName = categoryGroupByName[category.name] ?? "기타";
		const group = groups.get(groupName);
		if (group) {
			group.push(category);
		} else {
			groups.set(groupName, [category]);
		}
	}

	return [...groups].map(([name, groupedCategories]) => ({
		name,
		categories: groupedCategories,
	}));
}

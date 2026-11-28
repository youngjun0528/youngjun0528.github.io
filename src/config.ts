import type {
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "Yoon's Programming Study",
	subtitle: "개발과 기술을 공부하며 기록합니다",
	lang: "ko",
	themeColor: {
		hue: 215,
		fixed: false,
	},
	banner: {
		enable: true,
		src: "/images/developer-banner.svg",
		position: "center",
		credit: {
			enable: false,
			text: "",
			url: "",
		},
	},
	toc: {
		enable: true,
		depth: 2,
	},
	favicon: [{ src: "/images/site-avatar.svg" }],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		LinkPreset.About,
		LinkPreset.Archive,
		{
			name: "GitHub",
			url: "https://github.com/youngjun0528",
			external: true,
		},
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "/images/site-avatar.svg",
	name: "Youngjun",
	bio: "개발과 기술을 공부하며 기록합니다.",
	links: [
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/youngjun0528",
		},
	],
};

export const licenseConfig: LicenseConfig = {
	enable: false,
	name: "",
	url: "",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	theme: "github-dark",
};

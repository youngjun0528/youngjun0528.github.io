# Yoon's Programming Study

Astro와 [Fuwari](https://github.com/saicaca/fuwari) 테마로 만든 한국어 기술 블로그입니다. 정적 사이트를 GitHub Pages에 배포하며, 로컬 개발과 빌드는 Docker로 재현할 수 있습니다.

- 사이트: <https://youngjun0528.github.io/>
- 배포 브랜치: `master`
- 프레임워크: Astro 5
- 패키지 매니저: pnpm 9.14.4
- 런타임: Node.js 22

## 시작하기

### 사전 준비

- Docker Engine 또는 Docker Desktop
- Docker Compose v2 (`docker compose` 명령)

Node.js와 pnpm을 호스트에 설치하지 않아도 아래 Docker 명령으로 개발과 빌드를 할 수 있습니다.

저장소 폴더의 위치와 관계없이 스크립트 경로를 기준으로 실행하려면 `docker_build.sh`를 사용합니다.

```sh
./docker_build.sh start    # 개발 컨테이너 빌드 후 백그라운드 실행 (기본값)
./docker_build.sh check    # Astro 및 타입 검사
./docker_build.sh build    # 검사 후 정적 사이트와 Pagefind 검색 인덱스 빌드
./docker_build.sh preview  # 빌드 결과 미리보기
./docker_build.sh logs     # 개발 서버 로그 보기
./docker_build.sh status   # 컨테이너 상태 보기
./docker_build.sh stop     # 컨테이너 중지
```

스크립트는 실행 위치가 아니라 스크립트가 있는 디렉터리를 프로젝트 루트로 사용합니다.

### 개발 서버 실행

저장소 루트에서 다음을 실행합니다.

```sh
docker compose up --build
```

브라우저에서 <http://localhost:4321>을 엽니다. 소스 파일을 수정하면 Astro 개발 서버가 변경 사항을 감지해 페이지를 갱신합니다. 종료하려면 `Ctrl+C`를 누릅니다. 백그라운드로 실행한 경우에는 다음 명령으로 컨테이너를 종료합니다.

```sh
docker compose down
```

Compose는 현재 저장소를 컨테이너의 `/app`에 연결하고, `node_modules`는 Docker 볼륨에 보관합니다. 컨테이너 시작 시 lockfile에 고정된 의존성을 설치한 후 개발 서버를 실행합니다.

### 검사 및 프로덕션 빌드

```sh
docker compose run --rm site \
  sh -c "pnpm install --frozen-lockfile && pnpm check && pnpm build"
```

- `pnpm check`: Astro 컴포넌트, TypeScript 및 콘텐츠 스키마를 검사합니다.
- `pnpm build`: 정적 페이지를 `dist/`에 생성하고 Pagefind 검색 인덱스를 만듭니다.
- `--frozen-lockfile`: `pnpm-lock.yaml`과 의존성 정의가 맞지 않으면 임의로 lockfile을 갱신하지 않고 실패합니다.

생성된 정적 결과물을 로컬에서 미리 보려면 빌드 후 아래 명령을 실행합니다.

```sh
docker compose run --rm --service-ports site \
  pnpm preview --host 0.0.0.0
```

미리보기 주소는 <http://localhost:4321>입니다. 개발 서버와 미리보기 서버를 동시에 실행하지 마세요. 둘 다 같은 포트를 사용합니다.

### 호스트에서 실행하는 방법

Docker 대신 로컬 Node.js 환경을 사용할 수도 있습니다. Node.js 22와 Corepack을 준비한 다음 저장소 루트에서 실행합니다.

```sh
corepack enable
corepack prepare pnpm@9.14.4 --activate
pnpm install --frozen-lockfile
pnpm dev
```

자주 사용하는 명령은 다음과 같습니다.

```sh
pnpm check       # Astro 및 타입 검사
pnpm build       # 정적 사이트와 Pagefind 검색 인덱스 빌드
pnpm preview     # dist/ 결과물 미리보기
pnpm type-check  # TypeScript 단독 검사
```

## 새 게시글 작성

게시글은 `src/content/posts/` 아래 Markdown 파일로 관리합니다. 스크립트로 날짜가 포함된 기본 frontmatter를 만들 수 있습니다.

```sh
pnpm run new-post -- programming/my-new-topic.md
```

생성된 파일에서 `title`, `description`, `category`, `tags`, `published`, `draft` 값을 실제 게시글에 맞게 수정합니다. 게시글 메타데이터는 `src/content/config.ts`의 콘텐츠 스키마를 따라야 하며, `pnpm check`에서 형식 오류를 확인할 수 있습니다.

```yaml
---
title: "게시글 제목"
published: 2026-11-27
description: "게시글 요약"
tags: ["Astro"]
category: "개발"
draft: false
---
```

이미지는 `public/images/`에 넣고 Markdown에서 사이트 루트 기준 경로로 연결합니다.

```markdown
![이미지 설명](/images/example/image.png)
```

`public/` 파일은 빌드 결과물에 같은 경로로 복사됩니다. 이미지 링크에 해당하는 파일이 실제로 있는지 확인하고, 새 게시글을 추가한 뒤에는 최소한 `pnpm check`와 `pnpm build`를 실행하세요.

## GitHub Actions 및 Pages 배포

배포 파이프라인은 [`.github/workflows/build-docs.yml`](.github/workflows/build-docs.yml)에 정의되어 있습니다. 저장소에 코드를 올리면 GitHub Actions가 검사와 빌드를 실행하며, `master` 브랜치의 빌드만 GitHub Pages에 배포합니다.

### 최초 저장소 설정

GitHub 저장소에서 다음 설정을 확인합니다.

1. **Settings → Pages**로 이동합니다.
2. **Build and deployment → Source**를 **GitHub Actions**로 설정합니다.
3. 저장소의 기본 배포 브랜치가 `master`인지 확인합니다. 현재 workflow는 `master` 푸시에서만 Pages 배포를 수행합니다.
4. **Actions** 탭에서 `Build and deploy Astro site` workflow가 활성화되어 있는지 확인합니다.

Workflow는 필요한 권한만 선언해 사용합니다. 빌드 작업은 저장소 내용을 읽고 Pages artifact를 업로드하며, 배포 작업은 `pages: write`와 `id-token: write` 권한으로 `github-pages` 환경에 배포합니다. 별도의 배포 토큰이나 비밀값은 설정하지 않습니다.

### 실행 조건과 동작

| 이벤트 | 검사 및 빌드 | Pages 배포 |
|---|---:|---:|
| `master`를 대상으로 한 Pull Request | 실행 | 실행 안 함 |
| `master`에 push 또는 merge | 실행 | 성공하면 실행 |
| Actions 탭에서 수동 실행 (`workflow_dispatch`) | 실행 | 현재 브랜치가 `master`일 때만 실행 |

각 실행은 다음 순서로 진행됩니다.

1. 저장소를 체크아웃합니다.
2. pnpm 9.14.4와 Node.js 22를 설정하고 pnpm 캐시를 사용합니다.
3. `pnpm install --frozen-lockfile`로 lockfile 그대로 의존성을 설치합니다.
4. `pnpm check`와 `pnpm build`를 실행합니다.
5. 빌드 성공 시 `dist/`를 Pages artifact로 업로드합니다. Pull Request에서는 artifact를 운영에 배포하지 않습니다.
6. `master` push 빌드만 `github-pages` 환경을 통해 배포합니다.

코드를 반영하기 전에는 기능 브랜치에서 Docker 빌드와 화면을 확인하고, `master`를 대상으로 Pull Request를 만들어 CI 결과를 확인하는 것을 권장합니다. 배포가 시작되면 **Actions** 탭에서 빌드·배포 job을 확인할 수 있고, 완료된 배포의 주소는 workflow 실행 상세 및 `github-pages` 환경에 표시됩니다.

## 저장소 구조

```text
.
├── .github/workflows/       # GitHub Actions 검사·빌드·Pages 배포
├── .vscode/                 # VS Code 권장 확장 및 프로젝트 설정
├── docs/source-diagrams/    # 게시글 이미지의 편집 가능한 Draw.io 원본
├── public/
│   ├── favicon/             # 사이트 파비콘
│   └── images/              # 게시글 및 사이트에서 사용하는 공개 이미지
├── scripts/                 # 게시글 생성 등 개발 스크립트
└── src/
    ├── components/          # Astro 및 Svelte 화면 컴포넌트
    ├── constants/           # 공통 상수와 아이콘 정의
    ├── content/
    │   ├── posts/           # 블로그 게시글 Markdown
    │   └── spec/            # 소개 등 고정 콘텐츠
    ├── i18n/                # UI 문자열 및 언어별 번역
    ├── layouts/             # 페이지 공통 레이아웃
    ├── pages/               # URL 라우트: 홈, 게시글, 아카이브, 소개, RSS 등
    ├── plugins/             # Markdown, 코드 블록용 Remark/Rehype 플러그인
    ├── styles/              # 전역, Markdown, 코드 블록 스타일
    ├── types/               # TypeScript 타입 정의
    └── utils/               # 콘텐츠, 날짜, URL 관련 공통 함수
```

### 주요 설정 파일

| 파일 | 역할 |
|---|---|
| `src/config.ts` | 사이트 제목·설명·언어·테마 색상·배너·프로필·사이드바 설정 |
| `src/content/config.ts` | 게시글과 고정 콘텐츠의 frontmatter 스키마 |
| `astro.config.mjs` | Astro 통합, Markdown 처리, 코드 하이라이터, 사이트 주소 및 sitemap 설정 |
| `package.json` | 실행 스크립트, 의존성 및 pnpm 버전 선언 |
| `pnpm-lock.yaml` | 재현 가능한 의존성 버전 고정 |
| `Dockerfile`, `compose.yaml` | Docker 개발 환경 및 포트·볼륨 설정 |
| `.github/workflows/build-docs.yml` | CI 빌드와 GitHub Pages 배포 조건 |
| `pagefind.yml` | 검색 인덱스에서 제외할 요소 |
| `frontmatter.json` | Front Matter 편집기용 게시글 경로와 메타데이터 설정 |
| `tailwind.config.cjs`, `postcss.config.mjs` | Tailwind CSS와 PostCSS 설정 |
| `svelte.config.js`, `tsconfig.json`, `biome.json` | Svelte, TypeScript 및 Biome 설정 |
| `LICENSE-FUWARI.txt` | Fuwari 테마의 MIT 라이선스 고지 |
| `MIGRATION_PLAN.md` | Writerside에서 Astro로 이전한 범위, 결정 및 검증 기록 |

## 주의 사항

- `dist/`, `.astro/`, `node_modules/`는 생성물 또는 의존성 디렉터리이며 Git에 커밋하지 않습니다.
- 게시글 콘텐츠는 `src/content/posts/`, 이미지와 파비콘은 `public/`에 저장합니다. UI 설정 변경은 주로 `src/config.ts`에서 합니다.
- `astro.config.mjs`의 `site`와 `base`는 GitHub Pages의 개인 사용자 사이트 주소 및 루트 경로에 맞춰져 있습니다. 다른 도메인이나 프로젝트 저장소로 옮길 때는 함께 확인해야 합니다.
- 현재 배포 workflow는 기본 브랜치 이름으로 `master`를 사용합니다. 브랜치 이름을 변경하면 workflow의 트리거와 배포 조건도 같이 변경해야 합니다.

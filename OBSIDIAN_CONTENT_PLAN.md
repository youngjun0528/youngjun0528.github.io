# Obsidian 문서 블로그 반영 계획

## 목적과 진행 원칙

Obsidian 보관함(`/home/yoon/home-work/obsidian/`)의 문서 중 공개 블로그에 도움이 될 만한 기술 콘텐츠만 선별해 현재 Astro 게시글로 재구성한다. 사용자는 대상 문서가 Claude의 도움으로 작성한 본인 글이라고 확인했다. 따라서 이 계획은 해당 기술 노트를 사용자의 초안으로 다루며, vault 전체를 복사하거나 문서를 자동으로 일괄 발행하지 않는다.

사용자가 1차 후보의 작업 시작을 승인했고, 이어서 보류 후보도 안전한 샘플과 일반화된 설명으로 작성하도록 요청했다. 원문을 그대로 복사하지 않고, 현재 공식 자료를 확인해 독립적인 한국어 초안으로 재작성한다. 게시글은 사용자 검토 전까지 `draft: true`로 유지한다.

## 1차 후보

| 우선순위 | Obsidian 원문 | 제안 게시글 주제 | 처리 방향 |
|---|---|---|---|
| 1 | `fastmcp_transport_guide.md` | MCP 전송 방식과 FastMCP의 애플리케이션 상태 | **초안 작성 완료:** `src/content/posts/software_architecture/2026-11-27-mcp-streamable-http-stateful.md`. MCP 2026-07-28 전송·호환성 사양과 FastMCP 4 session 문서를 기준으로 이전 세션/GET SSE 설명을 갱신했다. Docker 검사·빌드 통과, 운영 산출물에는 초안 경로가 없다. |
| 2 | `PRESIDIO_ENTROPY_COMPLETE_GUIDE.md`, `PRESIDIO_COMPLETE_GUIDE.md`, `ENTROPY_MASKING_COMPLETE_GUIDE.md` | Presidio 사용자 정의 분석기와 엔트로피를 이용한 비밀정보 후보 탐지 | **초안 작성 완료:** `src/content/posts/programming/2026-11-27-presidio-entropy-secret-detection.md`. Presidio 공식 문서에 맞춰 recognizer와 엔트로피 보조 지표를 구분했다. 예시는 `DEMO_` 접두사의 비작동 샘플이다. Docker 검사·빌드 통과. |
| 3 | `code-index-mcp-vs-serena.md` | AST 검색과 LSP 기반 코드 탐색: 접근 방식과 선택 기준 | **초안 작성 완료:** `src/content/posts/programming/2026-11-27-ast-vs-lsp-code-navigation.md`. Tree-sitter·LSP·각 프로젝트의 현재 설명을 근거로 재작성하고 출처 없는 성능 수치는 제외했다. Docker 검사·빌드 통과, 운영 산출물에는 초안 경로가 없다. |

위 세 편은 초안 작성 완료다. 본문은 원문 복사본이 아닌 독립 설명이며, 참고한 공식 문서와 프로젝트 자료를 각 게시글에 명시했다. 아홉 초안을 포함한 Docker 검사·빌드도 통과했으며, 사용자 검토와 공개 승인은 남아 있다.

## 보류 후보 작성 결과

사용자 요청에 따라 아래 보류 자료도 검토해 여섯 편의 초안으로 묶었다. 중복 버전은 한 주제로 통합하고, 내부 환경·계정·주소·자격 증명·측정값은 게시글에 옮기지 않았다. 각 게시글은 `draft: true` 상태다.

| 원문/범위 | 보류 이유와 포함 조건 |
|---|---|
| `lightrag-llmwiki-hybrid-guide.md`, `lightrag-llmwiki.md`, `LightRAG_Architecture_Guide.md`, `lightrag_project/lightrag_project/README.md` | **초안 작성:** `src/content/posts/software_architecture/2026-11-27-layered-rag-knowledge-base.md`. 벡터 검색·그래프 검색·사람이 검토하는 위키의 역할과 접근 제어·최신성을 일반화했다. 계정, 실제 규모, 리전, 모델 ID, 비용 추정, 내부 시스템 구성을 제외하고 현재 LightRAG/AWS 문서를 연결했다. |
| `webhook-sync-ai-*`, `webhook-sync/README.md`, `webhook-sync-ui/webhook-sync-ui/README.md` | **초안 작성:** `src/content/posts/software_architecture/2026-11-27-webhook-document-sync-ai.md`. 제품·프로젝트 식별자와 실 URL을 걷어내고 중복된 버전 문서를 하나의 이벤트 기반 동기화·AI 보조 설계 글로 통합했다. |
| `agent-alert-system/agent-alert-service-design.md` | **초안 작성:** `src/content/posts/software_architecture/2026-11-27-reliable-alert-ingestion.md`. 특정 이슈 트래커·협업 도구·디렉터리·계정 환경을 일반화하고 이벤트 수신, 멱등성, 비동기 처리, 재시도, 관리자 권한 원칙으로 재구성했다. |
| `mcp-asis-tobe.md`, `mcp-servers-setup-guide.md`, `agentgateway-ec2-setup-guide.md`, `sparfenyuk_mcp_proxy_guide*.md`, `punkpeye_mcp_proxy_guide*.md`, proxy·API Gateway 프로젝트 README 및 `README_ADMIN.md` | **초안 작성:** `src/content/posts/software_architecture/2026-11-27-mcp-gateway-security-boundaries.md`. 성능·메모리 수치와 제품별 설치 명령은 근거·버전 의존성이 있어 제외했다. MCP 최신 사양과 AWS API key 권고를 기준으로 관리면 분리, 인증·인가, 로그 최소화, 버전 호환성 원칙을 정리했다. |
| 루트 `README.md`, `README-1.md` (Gliffy/Draw.io/PlantUML 변환기 설명) | **초안 작성:** `src/content/posts/programming/2026-11-27-deterministic-diagram-conversion.md`. 프로젝트의 접근 방식을 파서·공통 IR·renderer 설계로 다시 설명하고, 지원 범위를 과장하지 않도록 손실·테스트 한계를 함께 적었다. 제3자 구현 코드는 복사하지 않았다. |
| `mcp-tz-middleware/mcp-tz-middleware/README.md` | **초안 작성:** `src/content/posts/programming/2026-11-27-timezone-safe-timestamps.md`. 특정 upstream 응답과 서버 주소 대신 UTC, IANA 시간대, 명시적 epoch 단위, 스키마 기반 변환 원칙으로 일반화했다. |

위 여섯 초안은 앞의 세 초안과 함께 모두 `draft: true`다. `mcp-asis-tobe.md`와 `LightRAG_Architecture_Guide.md` 파일도 실제 확인해 해당 주제의 초안에 반영했다.

## 제외할 자료

아래 항목은 별도 게시글로 가져오지 않는다. 단편 메모가 다른 글의 참고 자료로 유용하면, 복사하지 않고 검증된 내용만 해당 글에 반영할 수 있다.

- 빈 파일, 독립적인 설명이 되지 않는 단편 메모
- 같은 주제를 반복하는 중복 문서. 버전별로 의미 있는 차이가 없으면 한 글로 통합한다.
- 다이어그램만 있고 설명·맥락이 없는 파일
- `Claude-code-main/` 등 중첩된 upstream/vendor 저장소의 README나 문서. vault 글과 구분하며 제3자 문서를 그대로 옮기지 않는다.

## 2. 작성 및 검토 절차

1. **안전한 샘플로 정리**
   - 공개 글마다 자격 증명, 토큰, 비밀번호, 계정 ID, 사용자·조직·고객명, 내부 URL, 호스트명, 사설 IP, 내부 파일 경로를 확인한다.
   - 실제 값인지 샘플인지 불확실한 값은 그대로 두지 않는다. 키·토큰은 작동하지 않는 placeholder로, 네트워크 값은 문서용 도메인과 IP 범위로 바꾼다.
   - 서비스 설계 글은 내부 시스템을 식별할 수 있는 이름과 세부 구성을 일반화하고 공개 목적에 꼭 필요한 부분만 남긴다.
2. **사실 관계와 최신성 검증**
   - MCP, FastMCP, Presidio, Tree-sitter, LSP 및 비교 대상 프로젝트의 공식 문서를 우선 확인한다.
   - 버전이 명시된 동작은 해당 버전과 현재 버전을 구분한다.
   - 벤치마크에는 출처·환경·측정 조건이 없으면 수치를 싣지 않는다.
   - 외부 문서 문장을 복사하지 않고, 사실을 확인한 후 자체 설명과 예제로 재구성한다.
3. **Astro 게시글 작성**
   - 게시글은 `src/content/posts/` 아래 기존 카테고리 구조를 따른다.
   - 제안 카테고리는 MCP/FastMCP 글은 `Software Architecture`, Presidio와 AST/LSP 글은 `Programming`이다. 태그는 `MCP`, `FastMCP`, `Security`, `Python`, `AST`, `LSP` 등 실제 내용에 맞춰 정한다.
   - 제목·설명·게시일·태그·카테고리를 frontmatter에 기록한다. 원문 날짜를 확인할 수 없는 글은 과거 날짜를 임의로 만들지 않고 실제 발행 시점에 정한다.
   - 초안은 `draft: true`로 추가해 운영 빌드에서 공개되지 않게 한다. **현재 작성된 아홉 편 모두 `draft: true`**이며 사용자가 검토·공개를 승인하면 `draft: false`로 변경한다.
4. **콘텐츠 및 사이트 검증**
   - 코드 예제를 최소화된 독립 예제로 재작성하고, 실행 가능한 예제는 해당 언어 또는 프로젝트 환경에서 검증한다.
   - 링크, 이미지, 인용, frontmatter와 한국어 표현을 검토한다.
   - Docker에서 `pnpm check`와 `pnpm build`를 실행했다. `pnpm check`는 0 errors, 0 warnings, 1 기존 hint로 통과했고, 빌드는 79페이지와 Pagefind 69페이지를 생성했다.
   - 빌드를 막던 `src/styles/markdown.css`의 `@apply btn-regular-dark`를 Tailwind가 처리 가능한 유틸리티 조합으로 바꿔 해결했다. `dist/posts`에는 기존 공개 글 68개만 있고, 신규 초안 9개의 route는 생성되지 않는 것을 확인했다. 사용자가 검토할 때까지 초안은 계속 `draft: true`로 둔다.

## 3. 파일 경로 초안

날짜는 게시글 작성과 발행 시점에 정한다.

```text
src/content/posts/software_architecture/2026-11-27-mcp-streamable-http-stateful.md
src/content/posts/programming/2026-11-27-presidio-entropy-secret-detection.md
src/content/posts/programming/2026-11-27-ast-vs-lsp-code-navigation.md
src/content/posts/software_architecture/2026-11-27-layered-rag-knowledge-base.md
src/content/posts/software_architecture/2026-11-27-webhook-document-sync-ai.md
src/content/posts/software_architecture/2026-11-27-reliable-alert-ingestion.md
src/content/posts/software_architecture/2026-11-27-mcp-gateway-security-boundaries.md
src/content/posts/programming/2026-11-27-deterministic-diagram-conversion.md
src/content/posts/programming/2026-11-27-timezone-safe-timestamps.md
```

위 파일명과 카테고리는 초안이다. 기존 슬러그 및 게시글과 중복되지 않는지 작성 단계에서 확인한다.

## 4. 완료 조건

- [x] 사용자 확인 후 1차 후보 세 편의 작성에 착수한다. 원문 파일을 게시글에 그대로 복사하지 않는다.
- [x] 사용자 요청에 따라 보류 후보도 안전한 샘플·일반화 방식으로 검토하고 여섯 개 주제 초안으로 작성한다.
- [x] 사실 주장에 공식 출처를 연결하고, MCP 사양처럼 변경된 동작은 버전을 명시한다.
- [x] credential 형태 예시는 비작동 `DEMO_` 값만 사용하고, 보류 문서의 실제 credential·운영 주소·조직 식별자·IP·계정·비용/성능 추정치를 새 게시글에 넣지 않는다.
- [x] 아홉 편을 독립적인 한국어 초안으로 작성하고 모두 `draft: true`로 설정한다.
- [x] Docker `pnpm check` (아홉 편 포함): 0 errors, 0 warnings, 1 기존 hint.
- [x] Docker `pnpm build`: 79페이지 생성, Pagefind 69페이지 인덱싱.
- [x] 운영 산출물 확인: 공개 게시글 68개 유지, 신규 초안 9개 미포함.
- [ ] 사용자 검토 후 공개 여부와 게시일을 확정한다.

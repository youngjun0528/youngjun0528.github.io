---
title: "MCP 게이트웨이의 역할과 보안 경계 설계"
published: 2026-11-27
description: "여러 MCP 서버를 게이트웨이 뒤에 둘 때 인증·권한·관리면·로그·프로토콜 호환성을 분리하는 기준을 설명합니다."
tags: ["MCP", "Gateway", "Security", "AWS"]
category: "Software Architecture"
draft: false
lang: "ko"
---

여러 MCP 서버를 운영하면 클라이언트별 접속 설정, 인증, 라우팅, 로그와 배포를 관리하기 어려워집니다. 게이트웨이는 이 연결을 한 곳에서 중개할 수 있지만, 단순히 서버들을 한 주소로 모으는 것만으로 안전한 경계가 만들어지는 것은 아닙니다.

이 글은 특정 proxy의 설치 절차가 아닌, MCP 게이트웨이 도입 시 확인할 책임과 보안 경계를 정리합니다.

## 게이트웨이가 맡을 수 있는 일

- 여러 서버에 대한 연결 설정과 라우팅
- 클라이언트 인증과 대상 서버 권한 확인
- 요청 제한, timeout, 장애 격리
- 연결 상태와 최소한의 운영 지표 제공
- 서버별 도구 노출 범위와 정책 관리

게이트웨이는 각 도구가 수행하는 작업의 인가를 대신하지 않습니다. 예를 들어 사용자가 읽기 권한만 가져야 한다면, 네트워크 경계 외에도 tool 수준 권한과 upstream 서비스 자격 증명을 점검해야 합니다.

## 데이터면과 관리면을 분리한다

```text
MCP client
    │
    ▼
인증된 MCP endpoint
    │
    ├── 허용된 tool server A
    └── 허용된 tool server B

운영자 ── 별도 인증 경로 ── 관리 API / 설정 저장소
```

클라이언트가 호출하는 MCP endpoint와 서버 목록을 추가·삭제하거나 게이트웨이를 재시작하는 관리 기능은 서로 다른 권한을 가져야 합니다. 관리 UI나 재시작 API를 MCP 사용자에게 노출하지 말고, 사설 네트워크·VPN 또는 강한 운영자 인증으로 제한합니다.

설정 파일을 갱신할 수 있는 권한은 게이트웨이 프로세스 실행 권한과 분리하고, 변경 이력을 남깁니다. 관리 요청에 운영체제 명령어, 임의 실행 경로, 임의 환경변수를 그대로 전달하는 인터페이스는 만들지 않습니다.

## 인증과 사용량 제한은 구분한다

API key는 식별·사용량 집계에 도움이 될 수 있지만, 그 자체를 강한 인증·인가 체계로 간주하지 마세요. AWS API Gateway 문서도 API key와 usage plan을 단독으로 API 접근 통제에 사용하지 말라고 권고합니다. 환경에 맞는 IAM 인증, OAuth/JWT authorizer, 사용자 identity 기반 정책 등을 검토합니다.

Rate limit과 동시성 제한도 역할이 다릅니다. 제한을 넘는 요청을 줄일 수 있지만, 누가 어떤 도구를 호출해도 되는지 결정하지는 않습니다. 제어가 꼭 필요한 정책은 게이트웨이뿐 아니라 upstream 서비스에서도 검증합니다.

## 게이트웨이에서 주의할 신뢰 경계

- **대상 주소:** 사용자가 임의의 upstream URL을 지정할 수 없게 하고, 허용된 host·scheme·포트와 egress 정책을 적용합니다.
- **자격 증명:** 서버별 비밀값을 최소 권한으로 주입하고 로그·오류 응답·관리 화면에서 감춥니다.
- **도구 목록:** 활성 서버와 사용자 권한에 맞는 도구만 노출하고, 변경 전후의 도구 목록을 검토합니다.
- **부작용이 있는 도구:** 쓰기·삭제·배포 작업은 최소 권한, 사용자 확인, 별도 감사 기록을 고려합니다.
- **로그:** 도구 입력·출력 전체에는 개인 정보나 secret이 포함될 수 있습니다. 기본적으로 본문 대신 요청 종류, 대상 서버, 지연 시간, 오류 코드 등만 기록합니다.
- **관리 endpoint:** 공개 MCP 경로와 별도의 네트워크·인증 정책을 둡니다.

## MCP 버전에 따라 전송 동작이 달라진다

MCP 2026-07-28은 최신 프로토콜에서 연결 단위 세션과 초기화 handshake를 제거하고, 각 요청이 프로토콜 metadata를 전달하도록 변경했습니다. 이전 프로토콜 버전을 쓰는 클라이언트와 서버도 있을 수 있으므로, 게이트웨이가 지원하는 버전과 변환 범위를 명확히 해야 합니다.

특히 게이트웨이가 다음을 처리하는지 실제 조합으로 확인합니다.

- 대상 클라이언트가 사용하는 MCP 버전과 버전 선택 흐름
- 요청별 metadata와 HTTP header 처리
- JSON 응답과 요청 범위 SSE 전달
- 취소·timeout·재시도 처리
- 사용 중인 server-to-client 기능과 호환성 제한

제품 문서에 “MCP 지원”이라고 적혀 있어도 모든 protocol revision과 기능을 지원한다는 뜻은 아닙니다. 게이트웨이·클라이언트·서버의 버전을 고정해 기능을 테스트하세요.

## 배포 전 점검

1. 로컬 전용 서비스는 loopback 또는 제한된 사설 인터페이스에만 바인딩합니다.
2. 원격 endpoint는 TLS, Origin 검증, 인증과 인가를 구성합니다.
3. 관리면은 별도 접근 정책으로 보호합니다.
4. 필요한 서버와 도구만 등록하고, 쓰기 기능은 별도 검토합니다.
5. 로그에 payload와 자격 증명이 남지 않는지 검사합니다.
6. gateway 장애가 전체 도구 호출을 막는 경우와 우회 경로를 정의합니다.
7. 제한·timeout·재시도 설정을 부하와 upstream 한도에 맞춰 측정합니다.

## 참고 자료

- [MCP 2026-07-28: Transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)
- [MCP 2026-07-28: Streamable HTTP security and compatibility](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [Amazon API Gateway usage plans and API keys](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-api-usage-plans.html)
- [Agentgateway documentation](https://agentgateway.dev/docs/standalone/latest/)


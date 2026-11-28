---
title: "MCP 전송 방식 이해하기: Streamable HTTP와 애플리케이션 상태"
published: 2026-11-27
description: "stdio와 Streamable HTTP의 차이, MCP 2026-07-28의 세션리스 전송 방식, FastMCP에서 애플리케이션 상태를 유지하는 방법을 정리합니다."
tags: ["MCP", "FastMCP", "HTTP"]
category: "Software Architecture"
draft: false
lang: "ko"
---

MCP 서버를 원격으로 배포할 때는 HTTP 연결만 열면 끝나는 것이 아닙니다. 어떤 프로토콜 버전을 사용하는지, 요청과 응답을 어떻게 전달하는지, 여러 서버 인스턴스에서 상태를 어떻게 공유하는지를 함께 설계해야 합니다.

특히 MCP 최신 사양인 **2026-07-28**은 이전 Streamable HTTP의 연결 단위 세션과 GET 이벤트 스트림을 제거했습니다. 이전 글이나 예제에서 흔히 보이는 `Mcp-Session-Id`, `GET /mcp`, `initialize` handshake가 모든 최신 연결에 적용된다고 가정하면 안 됩니다.

## 먼저 구분할 용어

- **전송(transport)**은 JSON-RPC 메시지를 프로세스나 네트워크를 통해 주고받는 방법입니다.
- **프로토콜 버전(protocol version)**은 메시지의 기능과 형식을 정합니다.
- **애플리케이션 상태(application state)**는 장바구니, 대화 진행 상황, 작업 정보처럼 도구가 여러 호출에 걸쳐 기억해야 하는 데이터입니다.

전송이 세션리스(stateless)라는 말은 요청 처리에 연결 단위 프로토콜 세션을 요구하지 않는다는 뜻입니다. 애플리케이션이 상태를 전혀 가질 수 없다는 뜻은 아닙니다.

## MCP가 제공하는 전송

현재 사양은 표준 전송으로 `stdio`와 `Streamable HTTP`를 정의합니다. 예전 HTTP+SSE 전송은 호환성 목적으로 남아 있을 수 있지만, 새 구현에서 선택할 표준 방식은 아닙니다.

| 전송 | 연결 방식 | 주된 사용처 |
|---|---|---|
| `stdio` | 호스트가 MCP 서버 프로세스를 실행하고 stdin/stdout으로 JSON-RPC 메시지를 교환 | 로컬 도구, 데스크톱 앱, 개발 환경 |
| `Streamable HTTP` | 원격 MCP endpoint에 HTTP 요청을 보내고 JSON 응답 또는 요청 범위 SSE 응답을 받음 | 원격 서비스, 중앙 배포, 여러 클라이언트 |
| HTTP+SSE (이전 방식) | SSE GET 채널과 별도 POST 메시지 endpoint 사용 | 이전 프로토콜 버전과의 호환 |

`stdio`는 서버와 클라이언트가 같은 호스트에서 실행되는 간단한 구성에 적합합니다. 서버가 원격 서비스로 배포되거나 여러 클라이언트가 연결해야 한다면 HTTP 전송을 선택할 수 있습니다.

## Streamable HTTP의 요청 흐름

Streamable HTTP는 하나의 MCP endpoint를 사용합니다. 클라이언트는 JSON-RPC 메시지를 POST로 보내고, 서버는 요청마다 JSON 객체 또는 해당 요청에 연결된 SSE stream으로 응답할 수 있습니다.

```text
클라이언트
    │
    ├── POST /mcp ── JSON-RPC 요청 ──> 서버
    │                                   │
    │<── application/json 응답 ─────────┤
    │                 또는              │
    │<── text/event-stream ──────────────┘
    │    진행 이벤트 + 최종 응답
```

요청 범위 SSE는 그 요청의 진행 알림 등을 전달한 뒤 결과를 반환하는 데 사용합니다. 과거처럼 일반적인 서버 요청을 독립된 장기 GET stream으로 보내는 구조와는 다릅니다.

클라이언트는 POST 요청의 `Accept` 헤더에 `application/json`과 `text/event-stream`을 모두 지원한다고 표시해야 합니다. 요청에는 프로토콜 버전 및 MCP 메시지에 필요한 메타데이터도 포함됩니다. 최신 사양에서는 `MCP-Protocol-Version`, `Mcp-Method`와 필요한 경우 `Mcp-Name` 등 표준 HTTP 헤더도 사용합니다.

클라이언트가 보낸 notification을 서버가 받아들이면 응답은 `202 Accepted`와 빈 본문입니다. 요청 처리 중 연결을 닫는 것은 해당 요청의 취소 신호입니다.

## 2026-07-28 사양에서 달라진 점

2026-07-28 개정은 Streamable HTTP의 연결 모델을 크게 단순화했습니다.

| 이전 Streamable HTTP 버전 | 2026-07-28 |
|---|---|
| 초기화 handshake와 연결 단위 세션 사용 | 초기화 handshake와 프로토콜 세션 제거 |
| `Mcp-Session-Id`로 세션을 이어감 | 각 요청이 필요한 프로토콜 메타데이터를 전달 |
| 서버 알림용 GET SSE endpoint 허용 | 일반 GET stream 제거 |
| 서버가 SSE 연결을 통해 변경 알림 전달 | 알림 구독은 `subscriptions/listen` POST 요청의 응답 stream 사용 |
| 서버가 일부 MCP 요청을 클라이언트에 전송 | 필요한 입력은 Multi Round-Trip Requests 방식으로 요청·재요청 |

따라서 이전 가이드의 "`initialize`에서 세션 ID를 받은 뒤 모든 요청에 넣는다" 또는 "`GET /mcp`를 열어 서버 알림을 기다린다"는 설명은 **이전 버전에 한정**됩니다. 프로토콜 버전과 SDK 버전을 밝히지 않고 이런 동작을 일반 규칙처럼 적용하면 호환성 문제가 생길 수 있습니다.

이전 버전과의 호환성도 고려해야 합니다. 실제 서비스는 클라이언트와 서버가 공통으로 지원하는 버전을 선택하거나 호환되는 연결 방식을 제공할 수 있습니다. FastMCP 4 문서는 하나의 서버가 최신 세션리스 프로토콜과 이전 handshake 기반 프로토콜을 협상해 지원한다고 설명합니다. 사용 중인 SDK의 버전 협상 기능과 배포 구성을 확인하세요.

## 전송이 세션리스여도 애플리케이션 상태는 유지할 수 있다

프로토콜 세션이 없더라도 여러 도구 호출을 하나의 작업으로 연결해야 하는 경우가 있습니다. 예를 들어 장바구니에 물건을 담은 후 결제하거나, 여러 단계의 작업을 이어서 처리할 수 있습니다.

이 상태는 연결의 메모리에만 의존하기보다 애플리케이션 계층에서 관리해야 합니다.

1. 서버가 상태를 저장하고 식별자를 발급합니다.
2. 클라이언트는 다음 호출에 해당 식별자를 일반 인자로 전달합니다.
3. 서버는 저장소에서 상태를 조회하고 사용자 권한을 확인합니다.
4. 여러 인스턴스가 요청을 처리한다면 공유 저장소를 사용합니다.
5. 상태 만료와 폐기 정책을 정합니다.

FastMCP 4는 인증된 사용자별 상태를 위한 `UserSession`, 여러 독립 상태를 식별하는 `SessionId`와 저장소 provider를 제공합니다. 기본 메모리 저장소는 프로세스에 국한되므로 인스턴스 간 상태 공유나 재시작 이후 보존이 필요하다면 영속·공유 저장소를 설정해야 합니다.

```python
from fastmcp import FastMCP
from fastmcp.server.sessions import SessionId, SessionProvider
from fastmcp.server.dependencies import get_session

mcp = FastMCP("shopping-assistant")
mcp.add_provider(SessionProvider())


@mcp.tool
async def add_item(item: str, session_id: SessionId) -> str:
    session = await get_session(session_id)
    items = await session.get("items", default=[])
    items.append(item)
    await session.set("items", items)
    return f"장바구니에 {len(items)}개 항목이 있습니다."
```

이 예시는 상태의 흐름을 보여주는 용도입니다. 실제 서비스에서는 인증, 사용자와 세션의 소유권, 입력 검증, 저장소의 영속성·만료, 동시 요청 처리를 함께 설계해야 합니다. 인증되지 않은 상태 식별자는 그 값을 가진 사람이 접근할 수 있는 bearer handle처럼 동작할 수 있으므로 다중 사용자 경계로 사용하지 마세요.

## 프록시와 로드밸런서에서 확인할 것

세션리스 프로토콜에서는 HTTP 연결 affinity에 대한 의존을 줄이고 요청을 여러 서버 인스턴스에 분산할 수 있습니다. 다만 공유 상태가 필요한 애플리케이션은 모든 인스턴스가 같은 저장소와 설정을 사용해야 합니다.

- **SSE buffering:** 응답을 버퍼링하는 프록시는 이벤트 전달을 늦출 수 있습니다. SSE 응답을 프록시가 버퍼링하지 않도록 설정하고, 유휴 연결 제한과 keep-alive 동작을 확인합니다.
- **요청 취소:** 클라이언트가 stream을 닫았을 때 서버 작업도 적절히 취소되는지 확인합니다.
- **요청 헤더:** MCP 표준 헤더를 중간 프록시가 누락하거나 잘못 변경하지 않는지 확인합니다.
- **버전 호환성:** 구버전 클라이언트와 최신 클라이언트가 함께 연결될 때 버전 협상 및 fallback이 의도대로 동작해야 합니다.
- **상태 저장:** 여러 worker 또는 replica가 동일한 작업 상태를 조회할 수 있는지 확인합니다.
- **오류와 timeout:** upstream 장애, 느린 tool, SSE 연결 종료를 구분해 관찰할 수 있도록 로그와 trace를 구성합니다.

HTTP 상태 코드만 확인하는 health endpoint와 MCP tool 호출은 목적이 다릅니다. 서비스 health check를 별도 경로로 제공하더라도 MCP endpoint의 인증과 요청 검증을 생략하지 마세요.

## 보안 기본 사항

원격 MCP endpoint를 배포할 때는 전송 설정과 함께 보안을 검토해야 합니다.

- 로컬 전용 서버라면 외부 인터페이스 전체가 아니라 loopback 주소에 바인딩합니다.
- Streamable HTTP 서버는 `Origin`을 검증해 DNS rebinding 공격을 방어해야 합니다.
- 원격 접속에는 적절한 인증과 권한 확인을 적용합니다. CORS 설정은 인증을 대체하지 않습니다.
- 역방향 프록시를 사용한다면 신뢰할 proxy와 외부 Host/Origin 검증 책임을 명확히 합니다.
- 세션 식별자와 작업 상태에 사용자 소유권 및 만료 정책을 적용합니다.
- 로그에 인증 헤더, 개인 정보, 도구 인자를 불필요하게 남기지 않습니다.

특히 `0.0.0.0`은 서버를 모든 네트워크 인터페이스에 노출할 수 있는 설정입니다. 개발용 명령을 그대로 운영에 복사하기 전에 방화벽, 인증, TLS, Host/Origin 보호가 준비되어 있는지 확인하세요.

## 운영 전 체크리스트

- MCP 사양 버전과 FastMCP/클라이언트 SDK 버전을 기록했는가?
- 대상 프로토콜이 세션리스 방식인지 이전 handshake 기반인지 확인했는가?
- 여러 replica가 필요한 상태를 공유하는가?
- SSE 응답이 프록시를 지나 지연 없이 전달되는가?
- Origin, 인증, 권한 부여가 실제 공개 endpoint에 적용되는가?
- 취소·timeout·재시도와 작업 상태 만료 정책을 테스트했는가?
- 구버전 클라이언트가 있다면 호환 경로를 확인했는가?

## 참고 자료

- [MCP 2026-07-28: Transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)
- [MCP 2026-07-28: Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 2026-07-28: Changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [FastMCP 4: What's New](https://gofastmcp.com/docs/getting-started/whats-new)
- [FastMCP: Session State](https://gofastmcp.com/docs/servers/sessions)
- [FastMCP: HTTP Deployment](https://gofastmcp.com/docs/deployment/http)


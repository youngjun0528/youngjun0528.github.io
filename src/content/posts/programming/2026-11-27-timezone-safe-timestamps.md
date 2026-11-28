---
title: "로그와 API의 타임스탬프를 시간대 안전하게 다루기"
published: 2026-11-27
description: "UTC 저장, 명시적인 시간대 변환, epoch 단위와 DST 경계를 구분해 관측 데이터의 시간을 올바르게 표시하는 방법입니다."
tags: ["Python", "DateTime", "Observability"]
category: "Programming"
draft: false
lang: "ko"
---

로그와 메트릭을 조회할 때 시간대가 다르면 같은 사건이 서로 다른 시각으로 보일 수 있습니다. 특히 API 응답의 timestamp를 재귀적으로 찾아 변환하는 middleware를 만들면 숫자 단위나 일반 숫자 값을 잘못 바꾸는 문제도 생깁니다.

핵심 원칙은 간단합니다. **시각(instant), 시간대(time zone), 표시 형식(display format)을 분리하고, 데이터의 의미를 추측하지 않는 것**입니다.

## 시각과 시간대는 다른 정보다

`2026-11-27T09:30:00Z`는 UTC offset이 명시된 시각입니다. 같은 instant를 `Asia/Seoul` 시간대로 표시하면 지역 시각과 offset이 달라지지만, 가리키는 순간은 같습니다.

저장소와 시스템 간 API에서는 UTC instant를 보존하는 것이 일반적인 선택입니다. 화면에서 사용자의 지역 시간대로 표현할 수 있지만, 로그나 영속 데이터 자체를 사용자의 현재 시간대에 맞춰 덮어쓰지 않습니다.

## 시간대가 포함된 문자열을 명시적으로 변환하기

Python의 `zoneinfo`는 IANA 시간대 데이터베이스를 사용하는 `ZoneInfo`를 제공합니다.

```python
from datetime import datetime
from zoneinfo import ZoneInfo

timestamp = datetime.fromisoformat("2026-11-27T09:30:00+00:00")
display_time = timestamp.astimezone(ZoneInfo("Asia/Seoul"))

print(display_time.isoformat())
```

입력에 offset이 없는 naive datetime은 어느 지역의 시각인지 알 수 없습니다. API 계약에서 naive 값을 허용하지 않거나, 서비스가 적용할 기본 시간대를 명확하게 정의하세요. 이미 UTC라고 가정해 `replace(tzinfo=...)`로 의미를 덧씌우기보다, 입력 규칙을 검증하는 것이 중요합니다.

## Epoch 단위는 필드 계약으로 결정한다

숫자 `1730000000`은 초 단위 epoch일 수도 있고, 애플리케이션의 식별자나 개수일 수도 있습니다. 값의 크기만 보고 초·밀리초·나노초를 추측하면 일반 숫자를 timestamp로 오인할 수 있습니다.

필드 스키마가 밀리초 단위를 명시한다면 변환을 그 필드에서만 수행합니다.

```python
from datetime import datetime, timezone

def from_epoch_milliseconds(value: int) -> datetime:
    return datetime.fromtimestamp(value / 1_000, tz=timezone.utc)
```

초·밀리초·나노초 값은 서로 다른 계약입니다. 외부 API가 어떤 단위를 반환하는지 공식 문서나 타입 스키마에서 확인하고, 입력값 범위와 정수 여부를 검증합니다.

## 응답 전체를 추측해서 고치지 않는다

응답 JSON을 재귀 탐색하면서 key 이름에 `time`, `date`, `ts`가 들어간 값은 전부 변환하는 방식은 간단해 보이지만, 임의의 필드 이름과 숫자 데이터에 오탐을 만들 수 있습니다.

더 안전한 설계는 다음과 같습니다.

1. upstream별 응답 스키마를 정의합니다.
2. 변환 대상 필드와 단위를 목록으로 관리합니다.
3. 문자열 형식과 offset을 검증합니다.
4. 원본 값 또는 원본 응답을 필요에 따라 보존합니다.
5. 변환할 수 없는 값은 원인과 함께 기록하고 임의의 기본 시간대로 바꾸지 않습니다.

클라이언트와 계약된 JSON 타입이 epoch 숫자라면 표시 목적의 ISO 문자열로 무단 변경하지 마세요. 변환 결과를 추가 필드로 제공하거나 API 버전을 구분할 수 있습니다.

## DST와 시간대 데이터 업데이트

고정 offset `+09:00`과 IANA 시간대 `Asia/Seoul`은 같은 개념이 아닙니다. 계절에 따라 offset이 변하는 지역에서는 과거·미래 규칙이 달라질 수 있으므로, 지역 시간대 식별자를 이용해야 합니다.

일광 절약 시간 변경 시 어떤 지역 시각은 존재하지 않거나 두 번 나타날 수 있습니다. `zoneinfo`는 이러한 모호한 시각을 다루는 `fold` 속성도 지원합니다. 달력 일정처럼 사용자의 지역 시각 자체가 중요하다면, 입력 시각과 시간대, 모호한 시간 처리 정책을 별도로 저장해야 합니다.

실행 환경의 시간대 데이터가 오래되면 변환 결과도 오래될 수 있습니다. Python 공식 문서에 따르면 `zoneinfo`는 시스템 시간대 데이터나 `tzdata` 패키지를 사용하므로, 컨테이너·서버의 데이터 업데이트 방식을 확인하세요.

## 점검 목록

- API 입력에 offset 또는 IANA 시간대가 명시되어 있는가?
- epoch 단위가 필드 계약에 정의되어 있는가?
- 숫자 magnitude나 key 이름만으로 timestamp를 추측하지 않는가?
- UTC 저장값과 사용자 표시값을 구분하는가?
- 시간대 변환 실패를 조용히 무시하거나 현재 시각으로 대체하지 않는가?
- DST 전환, 잘못된 문자열, 경계값을 테스트하는가?

## 참고 자료

- [Python `zoneinfo` documentation](https://docs.python.org/3/library/zoneinfo.html)
- [Python `datetime` documentation](https://docs.python.org/3/library/datetime.html)
- [RFC 3339: Date and Time on the Internet](https://www.rfc-editor.org/rfc/rfc3339)


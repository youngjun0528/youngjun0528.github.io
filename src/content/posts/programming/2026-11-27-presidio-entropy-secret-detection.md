---
title: "Presidio와 엔트로피로 비밀정보 후보 탐지하기"
published: 2026-11-27
description: "Presidio의 사용자 정의 recognizer에 패턴·문맥·Shannon 엔트로피를 조합할 때의 역할과 한계를 설명합니다."
tags: ["Python", "Security", "Presidio"]
category: "Programming"
draft: false
lang: "ko"
---

로그나 문서에는 이메일·전화번호 같은 개인정보뿐 아니라 API token, 내부 식별자, 비밀번호처럼 다양한 민감정보가 포함될 수 있습니다. Microsoft Presidio는 텍스트에서 개인정보(PII)를 찾고 익명화하는 프레임워크이며, 정규식과 사용자 정의 recognizer를 추가해 탐지 범위를 확장할 수 있습니다.

이 글에서는 Presidio가 엔트로피로 비밀정보를 기본 탐지한다고 가정하지 않습니다. **엔트로피는 사용자 정의 분석 흐름에 추가할 수 있는 보조 신호**입니다. 패턴이나 문맥 등 다른 근거와 함께 써야 하고, 임계값 하나만으로 값을 안전하다고 판단해서는 안 됩니다.

## Presidio가 제공하는 것과 제공하지 않는 것

Presidio Analyzer는 여러 recognizer의 결과를 조합합니다. 사전 정의된 recognizer에는 정규식, deny-list, NLP 기반 탐지와 문맥 처리 등이 사용됩니다. `PatternRecognizer`로 추가 엔티티의 패턴과 문맥을 정의할 수도 있습니다.

Presidio가 API secret이나 사내 token 형식을 자동으로 모두 아는 것은 아닙니다. 서비스별 token 형식은 직접 recognizer를 추가하거나 별도의 분석 단계로 다뤄야 합니다. 마스킹은 Analyzer의 탐지 결과를 Presidio Anonymizer에 전달해 수행할 수 있습니다.

중요한 점은 **Presidio 기본 점수가 엔트로피로 계산된다고 설명하면 안 된다는 것**입니다. 엔트로피를 활용하려면 사용자 정의 코드에서 계산하고, 그 값을 어떻게 사용할지 명시적으로 설계해야 합니다.

## Shannon entropy란?

문자열의 각 문자 출현 비율을 이용해 분포의 불확실성을 계산할 수 있습니다.

\[
H(X) = -\sum_i p_i \log_2(p_i)
\]

여기서 `p_i`는 문자열에서 문자 `i`가 나타나는 비율입니다. 결과 단위는 비트/문자입니다. 같은 문자가 반복되면 값이 작아지고, 다양한 문자가 비슷한 횟수로 나타나면 값이 커지는 경향이 있습니다.

```python
from collections import Counter
from math import log2


def shannon_entropy(value: str) -> float:
    if not value:
        return 0.0

    counts = Counter(value)
    length = len(value)
    return -sum(
        (count / length) * log2(count / length)
        for count in counts.values()
    )
```

이 계산은 해당 문자열에서 관찰된 문자 분포의 요약값입니다. 비밀정보인지, 암호학적으로 무작위인지, 공격자가 예측할 수 없는지를 직접 증명하지는 않습니다.

## 엔트로피만으로 판단하면 안 되는 이유

1. **문자열이 짧으면 추정치가 불안정합니다.** 짧은 값은 문자 분포가 우연히 다양하거나 반복될 수 있습니다.
2. **정상 데이터도 값이 높을 수 있습니다.** 난수 ID, 해시, 압축 데이터, 다국어 텍스트 등이 비밀정보처럼 보일 수 있습니다.
3. **비밀값도 값이 낮을 수 있습니다.** 약한 비밀번호나 반복 패턴이 있는 token은 낮은 엔트로피를 가질 수 있습니다.
4. **접두사와 구분자가 계산을 바꿉니다.** `DEMO_` 같은 고정 접두사, 하이픈, JSON 구두점을 포함할지에 따라 결과가 달라집니다.
5. **임계값은 형식과 데이터에 따라 달라집니다.** 서로 다른 길이·문자 집합에 같은 숫자를 적용할 수 없습니다.

따라서 “엔트로피가 특정 값보다 높으면 API key” 같은 규칙을 보편적인 보안 기준으로 제시하지 않습니다. 임계값을 사용한다면 탐지하려는 token 형식과 평가 데이터에 맞춰 검증해야 합니다.

## Presidio에 사용자 정의 패턴 추가

아래 예제는 실서비스 자격 증명이 아닌 `DEMO_` 접두사의 비작동 샘플 형식을 탐지합니다. 실제 서비스에 적용할 때는 본인이 발급·관리하는 token 형식에 맞춰 패턴을 정하고, 예제 값을 실제 키로 바꾸지 마세요.

```python
from presidio_analyzer import (
    AnalyzerEngine,
    Pattern,
    PatternRecognizer,
)

demo_token_recognizer = PatternRecognizer(
    supported_entity="CUSTOM_TOKEN",
    name="DemoTokenRecognizer",
    patterns=[
        Pattern(
            name="demo token format",
            regex=r"\bDEMO_[A-Za-z0-9]{20,}\b",
            score=0.4,
        )
    ],
    context=["token", "authorization"],
)

analyzer = AnalyzerEngine()
analyzer.registry.add_recognizer(demo_token_recognizer)

text = "Authorization token: DEMO_AbC123xYz890LmN456pQr"
results = analyzer.analyze(
    text=text,
    entities=["CUSTOM_TOKEN"],
    language="en",
)

for result in results:
    candidate = text[result.start:result.end]
    print(
        result.entity_type,
        result.score,
        f"entropy={shannon_entropy(candidate):.2f}",
    )
```

이 패턴은 예제 형식만 찾아냅니다. 문맥은 주변에 `token`이나 `authorization` 같은 표현이 있는지 분석 결과를 보정하는 데 도움이 됩니다. Presidio가 가진 recognizer와 문맥 처리의 세부 동작은 사용 중인 Presidio 버전과 설정을 확인하세요.

## 엔트로피를 어디에 적용할까?

엔트로피는 패턴 recognizer가 찾은 후보를 검토하거나 정책별로 분류할 때 사용할 수 있습니다.

```python
for result in results:
    candidate = text[result.start:result.end]
    entropy = shannon_entropy(candidate)

    # 진단·검토용 지표로 기록합니다.
    # 임계값만으로 후보를 안전하다고 판정하거나 버리지 않습니다.
    print({
        "entity": result.entity_type,
        "presidio_score": result.score,
        "entropy_bits_per_char": round(entropy, 2),
    })
```

예를 들어 로그 파이프라인에서 높은 엔트로피 후보를 추가 검토 대상으로 보내거나, 정규식·문맥과 결합해 내부 분석 점수를 만들 수 있습니다. 다만 엔트로피로 Presidio `score`를 임의로 0.99로 올려도 그 값이 통계적으로 보정된 확률이 되는 것은 아닙니다.

민감정보 유출 방지가 목적이라면 엔트로피가 낮다는 이유만으로 정규식에 맞은 후보를 마스킹 대상에서 제외하지 않는 편이 안전할 수 있습니다. 반대로 모든 고엔트로피 문자열을 자동 마스킹하면 정상 데이터가 과도하게 가려질 수 있습니다. 실제 정책은 로그 처리 목적, 오탐 비용, 미탐 비용에 맞춰 정하고 테스트 데이터로 평가해야 합니다.

## 탐지와 마스킹은 분리해서 평가하기

운영에 적용하기 전에는 탐지기와 마스킹 정책을 따로 검증합니다.

- **정밀도(precision):** 탐지된 값 중 실제로 마스킹해야 하는 비율
- **재현율(recall):** 마스킹해야 하는 값 중 탐지된 비율
- **오탐 사례:** 정상 ID, hash, 난수 데이터, 테스트 fixture
- **미탐 사례:** 짧거나 약한 token, 새 형식, 예상과 다른 구분자
- **문맥 사례:** token처럼 보이는 값이 문서·코드 예제에 나타나는 경우
- **출력 검증:** 원문 전체와 예외·오류 로그에 민감값이 남지 않는지

테스트 fixture에는 실서비스에서 발급된 자격 증명을 사용하지 마세요. 비작동 예시를 만들고, 외부 시스템이 해당 값을 실제 credential로 받아들이지 않도록 형식을 명확히 구분하세요.

## 요약

- Presidio는 사용자 정의 recognizer와 문맥을 통해 새로운 민감정보 형식을 탐지할 수 있습니다.
- Shannon entropy는 문자 분포의 특성을 보여주는 보조 지표이며, 비밀정보 여부를 판정하는 보안 검증기가 아닙니다.
- 엔트로피는 Presidio의 기본 신뢰도 계산으로 간주하지 말고, 직접 추가하는 사용자 정의 분석 신호로 설명해야 합니다.
- 패턴·문맥·엔트로피를 결합하더라도 오탐과 미탐을 평가하고, 마스킹 정책을 따로 검증해야 합니다.
- 실제처럼 보이는 자격 증명은 게시글이나 테스트에 넣지 말고, 명확히 비작동인 샘플을 사용하세요.

## 참고 자료

- [Presidio Analyzer](https://presidio.dataprivacystack.org/analyzer/)
- [Adding custom recognizers](https://presidio.dataprivacystack.org/analyzer/adding_recognizers/)
- [Recognizer development best practices](https://presidio.dataprivacystack.org/analyzer/developing_recognizers/)
- [Presidio source repository](https://github.com/data-privacy-stack/presidio)
- [Shannon entropy](https://en.wikipedia.org/wiki/Entropy_(information_theory))


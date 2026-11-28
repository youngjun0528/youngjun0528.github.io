---
title: "다이어그램 변환기를 결정론적으로 설계하기"
published: 2026-11-27
description: "여러 다이어그램 포맷을 Mermaid로 바꾸는 파서를 공통 중간 표현과 테스트 가능한 변환 단계로 나누는 방법을 소개합니다."
tags: ["Python", "Mermaid", "Diagrams", "Parser"]
category: "Programming"
draft: false
lang: "ko"
---

다이어그램을 문서 저장소에서 검색·리뷰하기 어렵거나, 여러 작성 도구의 형식이 섞이면 한 가지 텍스트 기반 표현으로 변환하고 싶을 수 있습니다. 이때 LLM으로 그림을 다시 설명하게 하는 방법도 있지만, 입력 포맷이 구조화되어 있다면 파서와 규칙 기반 변환기로 재현 가능한 결과를 만들 수 있습니다.

이 글은 Gliffy, Draw.io, PlantUML 계열의 다이어그램을 Mermaid로 바꾸는 개인 프로젝트 아이디어를 일반화한 설계입니다. 특정 포맷의 모든 기능이 완벽하게 변환된다는 뜻은 아닙니다.

## 변환을 세 단계로 나눈다

```text
입력 포맷
   │
   ▼
포맷별 parser
   │
   ▼
공통 중간 표현(IR)
   │
   ▼
Mermaid renderer
   │
   ▼
변환 결과 + 경고
```

각 parser는 원본 포맷의 차이를 공통 모델로 변환합니다. 중간 표현에는 노드, 연결선, label, 관계 유형, 그룹 구조 등 필요한 의미를 담습니다. Renderer는 이 중간 표현만 읽어 Mermaid 구문을 생성합니다.

이 구조는 새 입력 포맷을 추가할 때 renderer를 다시 작성하지 않게 하고, 출력 포맷을 바꿀 때 parser를 재사용할 수 있도록 합니다.

## 문법 구조와 시각적 배치는 별개다

입력 문서의 노드와 연결은 구조적으로 파싱할 수 있어도, 원래 그림의 위치와 스타일을 Mermaid가 그대로 재현하지 못할 수 있습니다. Mermaid는 텍스트 정의를 렌더링하는 도구이므로 레이아웃과 일부 도형 표현은 대상 다이어그램 유형에 맞춰 달라질 수 있습니다.

변환 품질은 “파일이 변환됐는가?”만으로 평가하지 않습니다.

- 핵심 노드가 빠지거나 중복되지 않는가?
- 연결 방향과 라벨이 보존되는가?
- 상속·구현·집합 같은 관계가 대상 문법에 맞게 표현되는가?
- 그룹과 swimlane 등 중첩 구조를 처리할 수 있는가?
- 지원하지 않는 도형과 스타일을 사용자에게 알리는가?

지원하지 않는 요소를 조용히 버리기보다, 결과에 변환 경고를 남기거나 원본 노드 이름을 텍스트 형태로 표시하는 편이 안전합니다.

## 결정론적 변환의 장점과 한계

규칙 기반 변환기는 같은 입력에 대해 같은 출력을 만들 수 있고, 결과 차이를 코드 리뷰와 테스트로 추적할 수 있습니다. 외부 모델 호출이 필요 없으므로 네트워크 비용이나 입력 데이터 외부 전송을 피할 수 있는 장점도 있습니다.

반면 새로운 도형·스타일·압축 포맷이 추가되면 parser와 매핑 규칙을 직접 확장해야 합니다. LLM을 추가하더라도 지원되지 않는 입력을 완벽히 복구한다고 가정해서는 안 되며, 구조 파싱이 가능한 영역과 의미 해석이 필요한 영역을 구분하는 것이 좋습니다.

## 테스트 가능한 변환기를 만든다

작은 fixture를 입력 형식과 기능별로 준비합니다.

```text
fixtures/
  flow-basic.input
  flow-basic.expected.mmd
  class-relations.input
  class-relations.expected.mmd
  nested-group.input
  nested-group.expected.mmd
```

테스트에서는 생성 문자열의 단순 일치뿐 아니라 파싱된 노드·연결 수, 경고 목록, 출력 Mermaid 구문 유효성을 확인합니다. 순서가 의미 없는 노드는 출력 안정성을 위해 정렬 규칙을 정하고, 유효하지 않은 입력과 잘린 XML·JSON도 다룹니다.

인코딩·압축 해제는 입력 크기와 형식을 검증하고, 외부 URL에서 임의로 파일을 가져오지 않도록 합니다. 변환은 기본적으로 로컬 파일을 처리하고, 오류 메시지에 원본 전체 내용을 출력하지 않습니다.

## 지원 범위를 작게 공개한다

`모든 Draw.io 다이어그램 지원`처럼 검증하기 어려운 표현 대신, 현재 테스트한 다이어그램 유형과 제한을 명시합니다. 복잡한 UML 시퀀스, 사용자 정의 shape, SVG 아이콘, 중첩 그룹처럼 손실 가능성이 있는 경우를 예로 들 수 있습니다.

Mermaid 문법은 발전하므로 출력 대상 Mermaid 버전과 지원 diagram type을 함께 기록합니다. 프로젝트의 실제 변환 범위는 코드와 테스트 fixture를 기준으로 관리하고, 문서의 기능 표가 코드보다 앞서 가지 않게 합니다.

## 참고 자료

- [Mermaid documentation](https://mermaid.js.org/intro/)
- [Mermaid syntax reference](https://mermaid.js.org/intro/syntax-reference.html)
- [draw.io diagram source overview](https://www.drawio.com/doc/faq/diagram-source-edit)
- [Gliffy importer reference implementation](https://github.com/jgraph/draw.io/tree/dev/src/main/java/com/mxgraph/io/gliffy/importer)


---
title: "05. 도서관 대출 예제"
published: 2023-01-27
description: "도서관의 대출관리 예제"
tags: ["Data Modeling"]
image: "/images/data_modeling/data-modeling-05-01.jpg"
category: "Data Modeling"
draft: false
---

## 도서관의 대출관리 예제
- 도서관에는 각 서고/서가에 많은 책들이 있다
- 고객들은 인터넷을 통해서 로그인한 후 도서 목록을 조회할 수 있다
- 고객들은 원하는 책을 대출 받을 수 있다.
- 고객은 책이 있을 경우 대출 예약을 할 수 있으며 대출을 위해서는 직접 방문해서 책을 찾아서 대출을 해야 한다.

1. 명사 추출
	- 도서관, 서고, 서가, 책
	- 고객, 로그인, 도서목록, 조회, 대출, 대출예약
		
2. 테이블(마스터, 관계) 추출
	- 마스터테이블
		- 도서관, 서고, 서가, 책
	- 고객, 도서목록
	- 관계 테이블
		- 로그인, 조회, 대출, 대출예약

## ER Diagram 1
![data-modeling-05-01.jpg](/images/data_modeling/data-modeling-05-01.jpg)

## ER Diagram 2
![data-modeling-05-02.jpg](/images/data_modeling/data-modeling-05-02.jpg)

> __참고자료__
>
> [RDMS Modeling 기초](https://inf.run/XhFbZ)

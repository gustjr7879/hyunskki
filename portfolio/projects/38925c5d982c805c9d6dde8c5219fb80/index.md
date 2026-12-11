---
layout: "portfolio-entry"
title: "재무팀 Agent"
permalink: "/portfolio/projects/38925c5d982c805c9d6dde8c5219fb80/"
excerpt: "5개 사이트의 최신 자료를 M365에서 수집·저장하고, 파일별 요약과 시사점을 사내 메일로 전달하는 Agent를 개발했습니다."
year: ""
tags_text: ""
role: ""
kind: ""
parent_url: "/portfolio/projects/33625c5d982c806595c9e0ad316aba2c/"
parent_title: "신한 금융 지주 AX (M365)"
source_id: "38925c5d982c805c9d6dde8c5219fb80"
group_id: "shinhan"
category: "신한 금융권 AX"
cover_image: "/assets/notion/7e62aaacbe299e8f03ce.png"
featured: false
---
## 프로젝트 개요

신한금융지주 재무팀이 매일 수행하는 최신 동향 조사와 리포트 작성을 지원하는 Agent를 개발했습니다. 폐쇄망 환경에서 자료 반입을 신청하고 요약을 직접 작성해야 했던 업무를 개선하기 위해, 5개 사이트의 자료 수집과 파일별 요약·전달을 연결했습니다.

## 담당 업무

- M365에서 5개 사이트의 최신 자료를 수집하는 크롤링 기능 개발
- 수집한 파일을 SharePoint에 저장하는 흐름 구현
- 요청한 파일을 순차적으로 요약하고 시사점을 정리하는 기능 개발
- 사내 메신저 API 연계와 요약 결과의 사내 메일 전달 기능 개발

## 자료 수집에서 동향 공유까지

1. 사용자가 최신 자료 수집을 요청합니다.
2. M365에서 대상 사이트 5곳의 최신 파일을 수집합니다.
3. 수집한 자료를 SharePoint에 저장합니다.
4. 요약 요청에 따라 각 파일의 내용과 시사점을 순차적으로 정리합니다.
5. 정리한 내용을 사내 메일로 전달해 공유합니다.

## 구현 결과와 활용 목적

폐쇄망 업무 환경에서 M365를 통해 파일을 수집하도록 구성해 자료 반입 신청 절차를 간소화했습니다. 여러 자료를 하나로 묶어 요약하는 대신 파일별 내용을 구분해, 담당자가 각 자료의 핵심과 시사점을 파악할 수 있도록 개발했습니다.

자료를 직접 열어 읽고 별도의 요약을 작성하는 반복 작업을 줄이는 데 초점을 맞췄습니다.

## 관련 화면

![image.png](/hyunskki/assets/notion/7e62aaacbe299e8f03ce.png)

---
layout: "portfolio-entry"
title: "신한캐피탈 Vertical AI Agent"
permalink: "/portfolio/projects/3e425c5d982c809ba630d40b33d334d3/"
excerpt: "IM 업로드부터 실거래가·미분양·DART·뉴스 분석과 HTML 리포트 생성까지 자동화한 PF 심사 Agent를 단독 개발·적용했습니다."
year: "2026"
tags_text: ""
role: ""
kind: ""
parent_url: "/portfolio/projects/shinhan/"
parent_title: "신한 금융권 AX"
source_id: "3e425c5d982c809ba630d40b33d334d3"
group_id: "shinhan"
category: "신한 금융권 AX"
cover_image: "/assets/notion/40de622f1b4e055dc65f.png"
featured: true
---
## 프로젝트 개요

신한캐피탈의 부동산 PF(프로젝트 파이낸싱) 심사 업무를 지원하기 위해 Microsoft Copilot Studio 기반 Vertical AI Agent를 개발했습니다. 심사 중인 현장의 IM(투자설명서)을 업로드하면 시공사와 위치를 추출하고, 관련 데이터를 분석해 HTML 대시보드 리포트를 생성하도록 구성했습니다.

## 담당 업무

- 프로젝트 단독 기획·개발 및 실제 PF 심사 업무 적용
- 실거래가·미분양·시공사 뉴스·DART 5개년 공시자료의 수집 흐름 4종 구축
- IM 요약과 시공사·현장 위치 자동 추출 기능 개발
- 실거래가·미분양·DART 재무·뉴스 분석 Agent 4종 설계 및 개발
- 분석 결과를 종합하는 HTML 대시보드 리포트 생성 구현

## IM에서 심사 리포트까지

1. 심사역이 검토 중인 현장의 IM 자료를 업로드합니다.
2. LLM이 자료를 요약하고 시공사와 현장 위치를 추출합니다.
3. 현장 위치를 기준으로 실거래가와 미분양 데이터를 조회·분석합니다.
4. 시공사를 기준으로 최근 뉴스와 DART 5개년 공시자료를 수집합니다.
5. 재무제표·차입금·PF·수주현황을 분석하고, 뉴스의 최신 이슈와 리스크를 정리합니다.
6. 4개 분석 Agent의 결과를 하나의 HTML 대시보드 리포트로 통합합니다.

## 구현 결과와 활용 목적

데이터 수집 흐름 4종과 분석 Agent 4종을 하나의 파이프라인으로 연결해 **IM 업로드 → 자동 분석 → 대시보드 리포트 생성**을 자동화했습니다. 이후 분석 과정을 별도로 실행하지 않아도 자료 업로드에서 결과 확인까지 이어지도록 구성했습니다.

개인이 단독으로 기획·개발했으며, 생성한 대시보드 리포트를 실제 부동산 PF 심사 업무에 적용했습니다. 심사역의 반복적인 데이터 수집과 자료별 분석을 연결하고, 검토에 필요한 결과를 한 화면에서 살펴보도록 하는 데 초점을 맞췄습니다.

## 관련 화면

![image.png](/hyunskki/assets/notion/40de622f1b4e055dc65f.png)

![image.png](/hyunskki/assets/notion/5681a7e5b09c4afe0c46.png)

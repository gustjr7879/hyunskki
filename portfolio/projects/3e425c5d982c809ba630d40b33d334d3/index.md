---
layout: "portfolio-entry"
title: "신한캐피탈 Vertical AI Agent"
permalink: "/portfolio/projects/3e425c5d982c809ba630d40b33d334d3/"
excerpt: ""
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
**프로젝트 개요**

신한캐피탈 부동산 PF(프로젝트 파이낸싱) 심사역의 업무를 지원하기 위해 Microsoft Copilot Studio 기반으로 개발한 Vertical AI Agent 시스템. 

심사역이 검토 중인 현장의 IM(투자설명서) 자료를 업로드하면, 시공사와 현장 위치를 자동으로 인식하고 관련 데이터를 종합 분석하여 HTML 대시보드 리포트를 자동 생성해주는 것이 핵심

![image.png](/hyunskki/assets/notion/40de622f1b4e055dc65f.png)

![image.png](/hyunskki/assets/notion/5681a7e5b09c4afe0c46.png)

**주요 수행 업무**

1. 데이터 수집 흐름 4종 설계·구축 (Copilot Studio)
- 부동산 실거래가 수집 흐름
- 미분양 데이터 수집 흐름
- 시공사별 최근 뉴스 수집 흐름
- DART 5개년 공시자료(재무제표·차입금·PF·수주현황) 수집 프로그램
2. 분석 에이전트 파이프라인 설계·구축
- IM 자료 업로드 → LLM 기반 요약 및 시공사/현장 위치 자동 추출
- 추출된 현장 위치 기준 실거래가 분석 Agent, 미분양 분석 Agent 실행
- 추출된 시공사 기준 DART 재무 분석 Agent(개요·재무현황·PF현황 추출 및 인사이트 생성)
- 추출된 시공사 기준 뉴스 분석 Agent(최신 이슈 요약 및 리스크 인사이트 생성)

3. 결과 종합 및 산출물 설계: 4개 Agent의 분석 결과를 하나의 HTML 대시보드 리포트로 자동 통합·생성

**성과 및 기여**

- 4개 데이터 수집 흐름 자동화 완료로 심사역의 수작업 데이터 수집 부담 제거
- IM 자료 업로드만으로 시공사·현장 위치 자동 추출 → 이후 전 분석 과정 무인 자동화
- 실거래가·미분양·DART 재무·뉴스 4종 분석 Agent 개발 및 인사이트 자동 생성 체계 구축
- 분석 결과를 종합한 대시보드 리포트를 실제 심사 업무에 적용 (기여도 100%, 개인 단독 개발)

**관련 역량**

- **Low-code Agent 개발**: Microsoft Copilot Studio를 활용한 데이터 수집 흐름 및 AI Agent 설계
- **LLM 기반 정보 추출/요약**: 비정형 문서(IM)에서 핵심 개체(시공사, 위치) 자동 추출
- **다중 소스 데이터 통합 분석**: 실거래가, 공공 미분양 통계, DART 전자공시, 뉴스 등 이종 데이터 소스 연계
- **RAG/에이전틱 파이프라인 설계**: 순차·병렬 Agent 오케스트레이션 구조 설계
- **리포트 자동화**: 분석 결과를 사람이 바로 활용 가능한 HTML 대시보드로 자동 생성

**진행 결과 정리**

Copilot Studio 기반 데이터 수집 4종 + 분석 Agent 4종을 하나의 파이프라인으로 엮어, "IM 업로드 → 자동 분석 → 대시보드 리포트 생성"까지 전 과정을 자동화한 Vertical AI Agent를 개인이 단독으로 기획·개발하여 신한캐피탈 부동산 PF 심사 업무에 실제 적용한 프로젝트

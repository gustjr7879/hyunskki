---
layout: "portfolio-entry"
title: "주식분석에이전트"
permalink: "/portfolio/projects/3b225c5d982c8071978fd180613bd4d0/"
excerpt: "지정한 주식에 대해 daily브리핑, 급등락하는 주식에 대한 원인분석, 그리고 왜 오르고 내렸는지 거시/미시 경제적 분석을 통해 답을 해주는 에이전트"
year: "2026"
tags_text: ""
role: ""
kind: ""
parent_url: "/portfolio/projects/personal/"
parent_title: "개인 프로젝트"
source_id: "3b225c5d982c8071978fd180613bd4d0"
group_id: "personal"
category: "개인 프로젝트"
cover_image: "/assets/notion/f3ce4d40c2bc34614db4.png"
featured: true
---
![image.png](/hyunskki/assets/notion/f3ce4d40c2bc34614db4.png)

## 1. 프로젝트 개요

| 항목 | 내용 |
| --- | --- |
| 프로젝트명 | Stock Analysis Harness |
| 프로젝트 유형 | Telegram 기반 주식 분석·시장 모니터링 자동화 하네스 |
| 핵심 목적 | 자연어 투자 요청을 반복 가능한 데이터 수집·분석·검증·브리핑 파이프라인으로 전환 |
| 실행 인터페이스 | Telegram 자연어 요청, Ad-hoc 실행, Hourly Cron Job |
| 주요 분석 대상 | 삼성전자, Micron, Hims & Hers, RAM DRAM ETF 및 반도체·AI·메모리 섹터 |
| 분석 범위 | 차트, 급등락 원인, 기업 실적, 수요처 CAPEX, 경쟁사, 거시경제, 지정학, 옵션, 시나리오 |
| 결과 채널 | 사용자용 Telegram 브리핑, Markdown·JSON·PNG Artifact |
| 설계 원칙 | Evidence-first, Deterministic calculation, Human approval, No-trading side effect |

### 시스템 목표

- 자연어 요청의 자동 유형 분류
- 최신 데이터 기준 시각·거래소 명시
- 정규장·프리마켓·애프터마켓 데이터 반영
- 1시간·일간 급등락 감지
- 가격 변동과 가능한 원인 자동 연결
- 기업·산업·거시·지정학 관점의 동시 분석
- 확인된 사실·해석·추정·미검증 정보 분리
- 분석 결과와 검토 결과의 재현 가능한 저장
- 매수·매도 주문 및 계좌 조작과 분석 시스템의 분리

---

## 2. 핵심 기능

| 기능 | 설명 |
| --- | --- |
| 자연어 분석 | Telegram 요청을 차트·종목 의견·급등락·야간 브리핑으로 자동 분류 |
| 시장 모니터링 | 관심종목의 1시간·일간 변동을 감지하고 조건 충족 시 알림 |
| 다면적 분석 | 가격·뉴스·실적·수요처 CAPEX·경쟁·거시경제·지정학을 연결 |
| 반도체 분석 | DRAM·HBM·NAND 수급과 삼성전자·SK hynix·Micron 경쟁 구도 분석 |
| 옵션·ETF 분석 | 풋·콜 비율, 미결제약정, 레버리지 ETF 위험 요인 분석 |
| 시나리오 제시 | 상승·기준·하락 조건과 확인 지표·무효화 조건 제공 |
| 자동 브리핑 | 검토된 결과를 한국어 Telegram 메시지와 Artifact로 저장 |

---

## 3. 처리 흐름

```
Telegram 요청
    ↓
요청 유형·종목·거래소 확인
    ↓
가격·뉴스·실적·산업 데이터 수집
    ↓
Python 기반 결정론적 계산 및 분석
    ↓
출처·기준 시각·데이터 상태 검토
    ↓
사용자용 Telegram 브리핑 및 Artifact 저장
```

---

## 4. 핵심 설계

- 차트 지표는 파이썬코드로 계산해 재현성을 확보
- 최신 데이터의 기준 시각·거래소·지연 여부를 명시
- 확인된 사실·해석·추정을 분리하고 근거 부족 시 `미검증`으로 표시
- 분석 실행 과정과 최종 결과를 특정 폴더에 보존
- 매수·매도 주문과 계좌 조작은 수행하지 않으며 외부 공개는 사람 승인을 거침

---

## 5. 기술 키워드

`Python` · `Telegram Automation` · `Cron Scheduling` · `Deterministic Analytics` · `Evidence Review` · `Market Data Pipeline` · `Options Analysis` · `Semiconductor Supply Chain` · `Scenario Analysis`

---

## 6. 포트폴리오 한 줄 요약

> Telegram 자연어 요청을 가격·뉴스·실적·수급·경쟁·거시경제 데이터로 확장하고, 결정론적 계산과 근거 검토를 거쳐 재현 가능한 사용자용 투자 브리핑으로 변환하는 주식 분석 하네스.
>

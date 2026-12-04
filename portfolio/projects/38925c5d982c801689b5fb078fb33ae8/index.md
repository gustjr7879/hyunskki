---
layout: "portfolio-entry"
title: "준법팀 Agent"
permalink: "/portfolio/projects/38925c5d982c801689b5fb078fb33ae8/"
excerpt: ""
year: ""
tags_text: ""
role: ""
kind: ""
parent_url: "/portfolio/projects/33625c5d982c806595c9e0ad316aba2c/"
parent_title: "신한 금융 지주 AX (M365)"
source_id: "38925c5d982c801689b5fb078fb33ae8"
group_id: "shinhan"
category: "신한 금융권 AX"
cover_image: "/assets/notion/1c2c85ae923f5ae2486b.png"
featured: false
---
![image.png](/hyunskki/assets/notion/1c2c85ae923f5ae2486b.png)

**프로젝트 개요**

신한금융지주 준법팀에서 각 그룹사 간 내부 거래 내역을 수집하여 정합성을 검토하는 작업이 존재함. 

기존에는 각 그룹사에서 전달한 파일들을 켜놓고 하나하나 매칭하는 수 밖에 없었고, 잘못 입력되거나 서로 맞지않는경우 연락을 통해 최종적으로 수정하기까지 2주가 넘는 시간이 소요됨.

이 시간을 조금이라도 단축시키고자, 그룹사간 내부 거래 내역을 보고 자동으로 누락사항, 오기입 사항을 찾아서 어디에 어느 문제점이 발견되었는지 리포팅해주는 AX 전환 진행

**주요 수행 업무**

이를 위해, 엑셀 스크립트를 개발하여 엑셀 데이터를 불러오고, 비교 기준 그룹사와 비교 대상 그룹사간의 거래 내역을 매칭시킴

매칭되어 A회사에는 데이터가 있고, B회사에는 데이터가 없는경우 탐지 및 오기입 사항 또한 탐지

이를 통해 최종적으로 A, B회사간에 거래내역 중 발생한 문제점을 담당자 메일로 발송 진행

**성과 및 기여**

기존에 검사하는데 걸린 시간 대비 2개 회사 비교 시 2분밖에 소요되지 않음

탐지 정확도의 경우 테스트 데이터셋에서 약 98% 달성

---
layout: "portfolio-entry"
title: "내부회계팀 Agent"
permalink: "/portfolio/projects/38925c5d982c8096bc7de42bca3f829e/"
excerpt: ""
year: ""
tags_text: ""
role: ""
kind: ""
parent_url: "/portfolio/projects/33625c5d982c806595c9e0ad316aba2c/"
parent_title: "신한 금융 지주 AX (M365)"
source_id: "38925c5d982c8096bc7de42bca3f829e"
group_id: "shinhan"
category: "신한 금융권 AX"
cover_image: "/assets/notion/7d8b5b62fa8072065f45.png"
featured: false
---
![image.png](/hyunskki/assets/notion/7d8b5b62fa8072065f45.png)

**프로젝트 개요**

신한금융지주 내부회계팀에서 금융감독원 혹은 다른 금융관련 사건 사고 최신 데이터가 생성될때 기존의 내부 통제 데이터를 통해 추가로 통제가 들어가야할지, 이미 조치하고 있는지 검토해야함

하지만 내부 통제 데이터가 너무나도 방대하고 이를 검색하는데도 불필요한 시간이 많이 소요되어 AX 요청

**주요 수행 업무**

이를 위해, 엑셀 스크립트를 통해 기존의 내부통제 데이터를 추출하여 

내부통제 식별번호 - 내용 - 관련 부서 - 발생일 을 markdown으로 저장

이를 기반으로 사용자가 새로 발생된 사건을 입력 시 기존에 내부통제가 잘 이루어지고 있었으니 신규로 개설할 필요가 없다 혹은 이런 부분이 보완되어야한다 혹은 아예 없는 내용이기 때문에 새롭게 내부 통제가 만들어져야한다 를 생성해주는 agent 개발 

**성과 및 기여**

그룹사 전체 총 3200개에 해당하는 내부 통제를 데이터화 진행

이 데이터를 기반으로 질문 입력 시 판단을 5초 이내로 진행하여 검색 소요 시간이 매우 단축 (90% 이상)

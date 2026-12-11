# 로고·글꼴 출처

로고를 임의로 그리거나 색을 바꾸지 않고 외부 원본 이미지 주소로 연결했습니다. 관리 화면 → 소개·프로필 → 경력·로고 / 프로젝트 분류에서 주소를 바꾸거나 직접 이미지 파일을 업로드할 수 있습니다. 다운로드가 아닌 외부 이미지 연결이며, 현재 환경의 외부 소켓 접근 제한으로 로컬 복사는 하지 않았습니다.

| 회사 | 출처 | 현재 이미지 주소 |
| --- | --- | --- |
| HDC LABS | [공식 CI 안내](https://www.hdc-labs.com/company/identity/), [THE 42LABS의 2025 브로슈어 작업](https://www.behance.net/gallery/240180209/HDC-Labs-Corporate-Brochure-2025) | https://mir-s3-cdn-cf.behance.net/project_modules/1400/9ba146240180209.69392553b6a89.png |
| 신한DS | [공식 CI·시그니처](https://www.shinhands.co.kr/about/intro) | https://www.shinhands.co.kr/assets/images/about/ci_signature1.png |
| 우리투자증권 | [공식 모바일 페이지](https://m.wooriib.com/cuctNotice.do?bId=1130&boardId=1&method=noticeDetailView&pageNo=1) | https://m.wooriib.com/img/img_logo02.png |

HDC LABS 이미지는 공식 CI 페이지의 ZIP을 내려받은 파일이 아니라 브로슈어 제작자가 공개한 이미지입니다. 검색 결과에서 해당 이미지를 확인했으나 HDC·신한 원본 이미지의 직접 재조회에는 도구 접근 오류가 있었습니다. 외부 이미지의 실제 브라우저 로딩·표시 여부는 육안 검증하지 못했습니다. 이미지가 로드되지 않더라도 회사명·경력은 읽을 수 있도록 처리합니다.

글꼴은 [Pretendard 공식 저장소](https://github.com/orioncactus/pretendard)에 안내된 v1.3.9 동적 서브셋 CDN을 사용합니다. 외부 글꼴이 로드되지 않으면 운영체제의 기본 고딕 글꼴로 표시합니다. 블로그 원문·첨부 이미지·코드에는 변경이 없습니다.

## 표시 크기와 여백 처리 (2026-12-11)

경력과 프로젝트 분류의 기본 로고 영역은 156 × 40px이며, 이미지는 144 × 32px 안에서 원래 비율을 유지합니다. 사용자 요청으로 우리투자증권은 두 위치 모두 로고 영역을 208 × 56px, 이미지를 208 × 48px로 확대했습니다. 경력 목록의 로고 열도 208px로 넓혀 텍스트와 겹치지 않도록 했습니다. 좁은 화면에서는 부모 영역 너비 안에 맞춥니다. 흰색·투명 테두리 여백을 검사해 실제 로고 영역을 잘라낸 뒤 표시합니다. 관리자에서 업로드한 로고는 이 처리를 적용한 PNG로 저장합니다. 본문·대표 이미지는 자르지 않습니다.

기존 외부 이미지의 여백 처리는 이미지 서버가 CORS를 허용할 때 적용됩니다. 허용하지 않으면 원본을 같은 표시 영역 안에 배치합니다. 이번 환경에서는 직접 다운로드가 WinError 10013으로 차단되었고 브라우저 호스트도 사용할 수 없어, 세 회사 로고의 실제 화면상 크기와 CORS 동작은 확인하지 못했습니다.

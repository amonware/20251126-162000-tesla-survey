# 테슬라는 똥차인가? 설문조사

테슬라에 대한 솔직한 의견을 투표하는 설문조사 페이지

## 기능
- 투표 (똥차 맞음 / 아니야 좋은차 / 글쎄...)
- 이유 작성 (선택사항)
- 실시간 결과 차트
- 최근 의견 목록

## 기술 스택
- Node.js + Express
- MariaDB
- Docker Compose

## API
- POST /api/vote - 투표
- GET /api/results - 결과 조회
- GET /api/opinions - 의견 목록

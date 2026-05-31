# 📑 [Project Proposal] 성공회북 (SungkonghoeBook)
> **성공회대학교 학생들을 위한 전공 서적 특화 중고 거래 및 대여 플랫폼**

---

## 1. 프로젝트 개요 (Introduction)

### 1.1 배경 및 문제 정의 (Problem Statement)
*   **고가의 전공 서적 부담:** 매 학기 학생들은 전공 서적 구매에 큰 비용을 지출하지만, 한 학기 사용 후 방치되는 경우가 많습니다.
*   **기존 플랫폼의 한계:** '에브리타임' 등 범용 커뮤니티 장터는 전공 서적 검색(학과, 교수님, 판본 등)이 어렵고, 대여 시스템이 부재하여 일시적인 도서 수요에 대응하기 어렵습니다.

### 1.2 프로젝트 목표 (Project Goals)
*   **Vertical Service:** 성공회대학교 커리큘럼에 최적화된 전공 도서 데이터베이스 구축.
*   **Sharing Economy:** 단순 판매를 넘어선 '대여 시스템' 도입으로 학생들의 경제적 부담 경감 및 자원 선순환 도모.
*   **Trust-based Trading:** 학내 구성원 인증 및 상태 체크리스트를 통한 신뢰 기반의 직거래 환경 조성.

---

## 2. 서비스 핵심 가치 및 차별점 (Core Values & Differentiation)

### 2.1 에브리타임 대비 차별성
1.  **전공 특화 인덱싱:** 학과 > 학년 > 과목 > 교수님별 분류 체계를 통해 원하는 교재를 단 3번의 클릭으로 탐색 가능.
2.  **도서 상태 표준화:** 주관적인 설명 대신 '필기 흔적(상/중/하)', '이름 기입 여부', '파손 상태' 등 정형화된 체크리스트 제공.
3.  **순환형 대여 모델:** 한 학기만 사용하는 책을 위해 보증금 기반의 안전 대여 프로세스 지원.

---

## 3. 주요 기능 (Key Features)

### ✅ 도서 관리 및 스마트 탐색
*   **학과별 큐레이션:** 사용자의 학과 설정에 따른 맞춤형 추천 도서 노출.
*   **ISBN 바코드 연동:** Multer를 활용한 이미지 업로드 및 공공 데이터 API 연동을 통한 자동 도서 정보 입력(확장 예정).

### ✅ 대여 및 거래 시스템
*   **Flexible Rental:** 학기 단위(장기) 및 시험 기간(단기) 대여 옵션 분리.
*   **Transaction Tracking:** '예약중 - 거래중 - 완료'의 단계별 상태 관리를 통한 실시간 매물 현황 파악.

### ✅ 실시간 소통 및 신뢰 시스템
*   **In-app Chat:** Socket.io 기반의 실시간 1:1 채팅으로 개인정보 노출 없는 안전 거래.
*   **Manner Score:** 거래 리뷰 및 평점을 기반으로 한 신뢰 지수 관리.

---

## 4. 기술 스택 및 아키텍처 (Tech Stack)

### 💻 Backend
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Real-time:** Socket.io
*   **Database:** MongoDB (NoSQL의 유연한 스키마를 활용한 도서 데이터 관리)
*   **Auth:** JSON Web Token (JWT) & Nodemailer (학교 메일 인증)

### 🎨 Frontend
*   **View Engine:** EJS (Server-side Rendering)
*   **Style:** Vanilla CSS (Custom UI/UX 구현)

---

## 5. API 엔드포인트 설계 (API Design)

| 구분 | 메서드 | 엔드포인트 | 상세 기능 |
| :--- | :---: | :--- | :--- |
| **도서** | `POST` | `/api/books` | 매물 등록 (체크리스트 포함) |
| | `GET` | `/api/books` | 학과/교수님 필터 기반 목록 조회 |
| **대여** | `POST` | `/api/rentals` | 대여 요청 및 보증금 설정 |
| **채팅** | `POST` | `/api/chats` | 채팅방 생성 및 메시지 전송 |
| **사용자** | `POST` | `/api/users/auth` | 학교 메일 기반 학생 인증 |

---

## 6. 기대 효과 (Expected Impact)
1.  **경제적 가치:** 학생들의 전공 서적 구매 비용 평균 30~50% 절감 효과.
2.  **데이터 자산화:** 성공회대학교 강의별 사용 교재 데이터를 축적하여 선후배 간 학습 정보의 가교 역할 수행.
3.  **지속 가능성:** 학내 자원 재사용률을 높여 탄소 중립 및 ESG 가치 실현.

---

## 7. 프로젝트 실행 가이드 (Getting Started)
```bash
# Repository Clone
git clone [repository-url]

# Dependency Install
npm install

# Environment Variables Setup
# (.env 파일에 DB_URL, JWT_SECRET, EMAIL_USER 등을 설정해야 합니다.)

# Server Run
npm start
```

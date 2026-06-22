# 교육용 포켓몬 게임 — 상세 설계서

> 교사가 제시한 교육활동으로 학생이 포인트를 얻고, 그 포인트로 상점에서 몬스터볼·아이템을 사서
> 야생 포켓몬을 만나 배틀·포획하며, 주 1회 배틀 이벤트를 즐기는 웹 기반 학급 게임.

---

## 1. 목표와 범위

### 1.1 교육적 목표
- 교사가 설계한 학습/생활 활동에 대한 **즉각적·시각적 보상 체계** 제공
- 포인트 경제(획득 → 소비 → 수집)를 통한 **자기주도적 동기 부여**
- 포켓몬 수집/배틀이라는 친숙한 메타포로 **참여도 향상**

### 1.2 핵심 기능 범위 (MVP → 확장)
| 단계 | 기능 |
|------|------|
| **MVP** | 로그인(교사/학생), 교사의 포인트 지급, 상점(몬스터볼 구매), 야생 조우, 포획, 도감 |
| **2차** | 배틀 로직, 아이템(상처약·경험치사탕 등), 일일 조우 횟수 제한 |
| **3차** | 주간 배틀 토너먼트, 랭킹, 알림 |

---

## 2. 사용자 역할 (Role)

### 2.1 교사 (Teacher / Admin)
- 학급(반) 생성 및 학생 계정 관리
- 학생에게 포인트 지급 (개별/일괄)
- 활동 항목(보상 사유) 정의 및 지급 이력 조회
- **상점 관리**: 판매 아이템 추가/수정/삭제, 가격·효과 설정, 노출 여부(enable) 토글
- 야생 조우/배틀 규칙(일일 횟수, 포획 확률 등) 설정
- 주간 배틀 이벤트 개최

### 2.2 학생 (Student)
- 보유 포인트 확인
- 상점에서 몬스터볼·아이템 구매
- 야생 포켓몬 조우 → 배틀/포획
- 내 포켓몬(도감/박스) 관리
- 주간 배틀 참가

---

## 3. 게임 시스템 규칙

### 3.1 포인트
- 교사만 지급/차감 가능 (학생은 소비만)
- 모든 변동은 **거래 이력(ledger)** 으로 기록 → 투명성 확보
- 지급 시 사유(활동명) 태그 부착

### 3.2 상점
| 아이템 | 효과 | 예시 가격 |
|--------|------|-----------|
| 몬스터볼 | 포획 시도 (기본 포획률) | 10 P |
| 슈퍼볼 | 포획률 ×1.5 | 25 P |
| 하이퍼볼 | 포획률 ×2 | 50 P |
| 상처약 | 배틀 중 HP 회복 | 15 P |
| 경험치 사탕 | 보유 포켓몬 레벨업 | 30 P |

> 가격/효과는 교사가 설정 화면에서 조정 가능하도록 설계.

### 3.3 야생 조우
- **하루 3~4회 제한** (교사 설정값). 자정 기준 리셋.
- 조우 시 PokeAPI에서 **랜덤 포켓몬** 호출 (등장 풀은 1세대 등 범위 제한 가능)
- 희귀도(종족값 합 기준) 가중치로 등장 확률 조정 → 강한 포켓몬은 드물게

### 3.4 포획
```
포획 성공 확률 = base_catch_rate × ball_multiplier × hp_factor
- base_catch_rate : 포켓몬별(종족값 높을수록 낮음)
- ball_multiplier : 볼 종류
- hp_factor       : 배틀로 HP를 깎을수록 ↑ (배틀 연계 시)
```
- 실패 시 볼 소모, 일정 확률로 포켓몬 도주

### 3.5 배틀 (정식 규칙 반영)
실제 포켓몬 게임의 배틀 규칙을 PokeAPI 데이터로 그대로 구현한다.

**(1) 능력치** — PokeAPI `/pokemon/{id}`의 종족값(HP·공격·방어·특수공격·특수방어·스피드)을
레벨과 함께 실능력치로 환산.
```
HP      = floor(0.01 × (2×base) × level) + level + 10
기타스탯 = floor(0.01 × (2×base) × level) + 5
```

**(2) 기술** — `/pokemon/{id}`의 `moves`에서 학습 가능 기술을 가져와 최대 4개 보유.
각 기술은 `/move/{id}`에서:
- `power`(위력), `accuracy`(명중률), `pp`(사용 횟수)
- `type`(기술 속성), `damage_class`(물리/특수/변화)

**(3) 데미지 공식** (정식 공식 단순화)
```
base = ((2×level/5 + 2) × power × A/D) / 50 + 2
damage = base × STAB × type_effectiveness × random(0.85~1.0)
- A/D : 물리면 공격/방어, 특수면 특수공격/특수방어 (damage_class로 결정)
- STAB: 기술 타입 == 포켓몬 타입이면 ×1.5
- type_effectiveness : 타입 상성 배율
```

**(4) 타입 상성** — `/type/{id}`의 `damage_relations` 사용.
- `double_damage_to` ×2, `half_damage_to` ×0.5, `no_damage_to` ×0
- 2타입 포켓몬은 두 배율을 곱셈 (예: ×2 × ×0.5 = ×1)
- 전체 18타입 상성표를 서버에 캐싱하여 매 배틀 참조

**(5) 턴 진행** — 스피드가 높은 쪽이 선공. 명중률 판정 → 데미지 적용 → HP 0이면 종료.

- 야생 배틀: HP를 깎을수록 포획률 ↑ (`hp_factor`)
- 주간 배틀: 학생 vs 학생 (또는 vs 교사봇) 토너먼트

---

## 4. 기술 스택

| 영역 | 선택 | 비고 |
|------|------|------|
| 프론트엔드 | React + Vite + TypeScript | 웹 앱 |
| 스타일 | Tailwind CSS | 빠른 UI 구성 |
| 백엔드 | Node.js + Express (또는 Fastify) | REST API |
| DB | PostgreSQL (또는 SQLite로 시작) | 서버+DB 방침 |
| ORM | Prisma | 스키마 관리·마이그레이션 |
| 인증 | JWT 기반 세션 | 교사/학생 역할 구분 |
| 외부 API | PokeAPI | **서버에서 호출 후 캐싱** |

> **중요:** PokeAPI는 클라이언트가 직접 부르지 않고, **백엔드에서 호출 + 캐싱**한다.
> 이유: ① 과도한 외부 요청 방지(가이드라인 준수) ② 응답 속도 ③ 게임 규칙 서버 검증.

---

## 5. 데이터 모델 (초안)

```
Teacher
  id, name, email, password_hash, created_at

Classroom
  id, teacher_id(FK), name, settings_json   // 일일 조우 횟수 등

Student
  id, classroom_id(FK), name, login_code, points, created_at

PointLedger              // 포인트 거래 이력
  id, student_id(FK), delta, reason, created_by, created_at

ShopItem
  id, classroom_id(FK), type, name, price, effect_json, enabled

Inventory                // 학생 보유 아이템
  id, student_id(FK), item_id(FK), quantity

PokemonCache             // PokeAPI 포켓몬 응답 캐시
  pokedex_id(PK), name, types_json, base_stats_json,
  learnable_moves_json, sprite_url, fetched_at

MoveCache                // PokeAPI 기술 응답 캐시
  move_id(PK), name, type, power, accuracy, pp, damage_class, fetched_at

TypeChart                // 타입 상성표 캐시 (18타입)
  attacking_type, defending_type, multiplier   // 0 / 0.5 / 1 / 2

OwnedPokemon             // 학생이 포획한 포켓몬
  id, student_id(FK), pokedex_id(FK), nickname, level, exp,
  current_hp, moveset_json, caught_at          // 보유 기술 최대 4개

EncounterLog             // 일일 조우 횟수 추적
  id, student_id(FK), date, count

BattleRecord
  id, type(wild/weekly), attacker_id, defender_id, result, log_json, created_at
```

---

## 6. 주요 API 엔드포인트 (초안)

### 인증
- `POST /auth/login` — 교사/학생 로그인

### 교사
- `POST /classrooms` — 반 생성
- `POST /students` — 학생 등록
- `POST /points/grant` — 포인트 지급 (개별/일괄)
- `GET  /points/history` — 지급 이력
- `PUT  /classrooms/:id/settings` — 게임 규칙 설정
- `POST /shop/items` / `PUT /shop/items/:id` / `DELETE /shop/items/:id` — 상점 아이템 관리

### 학생
- `GET  /me` — 내 정보(포인트, 인벤토리)
- `GET  /shop` / `POST /shop/buy` — 상점 조회/구매
- `POST /encounter` — 야생 조우 시작 (횟수 검증)
- `POST /encounter/:id/catch` — 포획 시도
- `POST /encounter/:id/battle` — 배틀 진행
- `GET  /pokedex` / `GET /box` — 도감/보유 포켓몬

### 주간 배틀
- `POST /tournament` — 토너먼트 생성(궐사)
- `POST /tournament/:id/battle` — 대결 진행

---

## 7. 화면 구성 (초안)

### 학생용
1. **대시보드** — 포인트, 오늘 남은 조우 횟수, 내 대표 포켓몬
2. **상점** — 아이템 목록, 구매
3. **모험(조우)** — "풀숲 탐색" 버튼 → 포켓몬 등장 연출 → 배틀/포획 선택
4. **내 포켓몬(박스)** — 보유 포켓몬, 도감 완성도
5. **배틀 아레나** — 주간 배틀 참가

### 교사용
1. **학급 대시보드** — 학생 목록, 포인트 현황
2. **포인트 지급** — 학생 선택 + 사유 + 점수 (일괄 지급 지원)
3. **상점 관리** — 판매 아이템 추가/수정/삭제, 가격·효과·노출 설정
4. **설정** — 조우 횟수, 포획률, 등장 포켓몬 범위
5. **이벤트 관리** — 주간 배틀 개최

---

## 8. 라이선스 / 주의사항
- **PokeAPI**: 무료·무인증이나 [Fair Use Policy](https://pokeapi.co/docs/v2) 준수 → **캐싱 필수**
- **포켓몬 IP**: 닌텐도/게임프리크 소유. 본 프로젝트는 **비상업적 교실 내 교육용**으로 한정.
  공개 배포·상업화 시 저작권 문제 발생 가능 → 교내/학급 한정 사용 권장.

---

## 9. 개발 로드맵

| 스프린트 | 산출물 |
|----------|--------|
| **S1** | 프로젝트 셋업(프론트/백/DB), 인증, 교사·학생 계정 |
| **S2** | 포인트 지급/이력, 상점 구매 |
| **S3** | PokeAPI 캐싱, 야생 조우, 포획 |
| **S4** | 배틀 로직, 도감/박스 |
| **S5** | 일일 제한, 교사 설정 화면 |
| **S6** | 주간 배틀 토너먼트, 랭킹 |

---

## 10. 다음 결정이 필요한 사항
1. 학생 로그인 방식 — 간편 코드(반 코드+번호) vs 개별 계정?
2. 등장 포켓몬 범위 — 1세대(151마리)로 한정 vs 전체?
3. DB — 초기엔 SQLite(간편)로 시작 후 PostgreSQL 전환 vs 처음부터 PostgreSQL?
4. 배포 환경 — 교내 서버 / 클라우드(예: Render, Railway) / 로컈?

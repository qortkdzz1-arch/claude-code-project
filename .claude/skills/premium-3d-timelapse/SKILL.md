---
name: premium-3d-timelapse
description: 잡학연구소 쇼츠의 "고퀄 3D 타임랩스" 기준. 사용자가 "타임랩스 식으로" 영상을 만들어 달라고 할 때(장소·도시가 시대에 따라 바뀌는 영상), 또는 "그 여의도 영상처럼"이라고 할 때 사용. 2026-12-29 분석한 여의도 100년 AI 타임랩스 쇼츠에서 뽑은 화면·카메라·움직임·색·소리 규칙과, remotion_iflab/src/kit/realism.tsx 사용법.
---

# 고퀄 3D 타임랩스 스킬

기준 영상: "여의도 100년 타임랩스" 쇼츠(23초, AI로 만든 실사풍 영상, 화면 녹화본 분석).
iflab-shorts 스킬(대본·자막·아웃트로)과 함께 쓴다. 이 스킬은 **화면 품질** 담당이다.

## 1. 기준 영상이 고퀄로 보이는 이유 (분석 결과)
| 요소 | 기준 영상 | 우리가 따라 할 것 |
|---|---|---|
| 구도 | 높은 드론 시점, **강을 따라 지평선 쪽으로** 바라봄. 섬이 화면 아래 가운데서 시작해 멀리 뻗음. 위쪽 10~15%에 산과 하늘 | 대상(섬·거리·단지)을 화면 아래 중앙에 두고, 강·도로가 소실점으로 빨려 들어가게 |
| 카메라 | **완전 고정**, 23초 동안 아주 느린 전진만. 컷 0번 | 시대가 바뀌어도 카메라는 그대로. 변화만 보이게 |
| 변화 방식 | 컷 대신 **제자리에서 서서히 자람**: 흙 매립과 트럭 → 골조와 크레인 → 완성 건물 → 고층 | 건물은 반드시 3단계(부지 → 크레인과 비계 → 외벽)로 솟게 |
| 잔움직임 | 트럭, 배, 차가 쉬지 않고 움직임 | 장면마다 움직이는 작은 것 10개 이상(차, 배, 사람, 연기) |
| 공기 | 먼 곳일수록 뿌옇고 푸른 회색(대기원근), 산은 흐릿 | 안개를 넓게(시작 30~40, 끝 150~230), 지평선 산맥 |
| 색 | 채도 낮고 살짝 따뜻함, 대비는 부드러움. 옛날일수록 바랜 색 | FilmGrade로 채도 0.6~0.8, 옛 시대일수록 세피아 |
| 글자 | 연도 하나만, 작고 얇은 흰 글씨, 아래 가운데, 부드러운 그림자, 바뀔 때 페이드 | 큰 연도 카운터 대신 YearTag. 키워드는 꼭 필요할 때만 |
| 소리 | 내레이션 없이 음악만. 가장 큰 변화(1975→1985, 약 10.5초)에서 음악이 커짐 | 내레이션은 유지하되 반전·큰 변화 순간에 BGM을 키우고 1~2초는 말 없이 그림만 |
| 길이 | 23초, 시대 3~4개 | 시대 4~5개, 본문 20~30초 |

## 2. 규칙 (매 영상 체크)
1. **드론 구도**: 카메라 높이 12~15, 바라보는 점은 10~25 앞쪽 지면, 시야각 40~45. 지평선이 화면 위 10~20% 안에 보여야 한다. 대상의 긴 방향을 카메라 시선과 같게 둔다.
2. **카메라 고정**: 장면 사이 카메라 점프 금지. 전체 길이 동안 2~3m만 전진. 반전 때만 짧게 흔들기(최대 1번).
3. **3단계 성장**: Construction 컴포넌트(c 값 0→0.25 부지, 0.25→0.85 크레인과 비계, 0.85→1 외벽). 건물마다 시작을 엇갈리게(앞쪽부터 뒤로).
4. **잔움직임**: Traffic(도로 위 차, 공사 때는 트럭), Boats(강), 사람. `on` 값으로 시대에 맞게 켜고 끈다.
5. **땅과 물 질감**: 평평한 단색 금지. useGroundTexture(밭은 furrows=true, 흙, 도시)와 Water(물결이 움직임).
6. **배경**: Sky(그라데이션 돔) + Mountains(지평선 능선) + 넓은 fog. 먼 강변은 시대가 바뀌어도 시골 그대로 두면 변화가 더 돋보인다.
7. **색 보정**: 3D 캔버스를 FilmGrade로 감싼다. `warm`은 옛 시대 0.9 → 현재 0.15로 서서히.
8. **글자 최소화**: YearTag(작은 연도). 자막은 iflab-shorts 규칙대로 쓰되 크기를 줄이고(72px 안팎) 하단에 둔다. 키워드 칩은 장면당 1개까지.
9. **소리**: 가장 큰 변화 순간에 BGM을 +4~6dB 키우고, 그 순간 내레이션은 잠깐 쉰다.
10. **사실 확인**: 연도와 건물은 검색으로 확인하고, 화면 하단에 "지도는 단순화한 그림"을 적는다. 실제 건물의 상표·로고는 쓰지 않는다.

## 3. 키트 사용법 (`remotion_iflab/src/kit/realism.tsx`)
```tsx
import { Boats, Construction, FilmGrade, Mountains, Sky, Traffic, useGroundTexture, useWaterTex, Water, YearTag } from "../kit/realism";
// 캔버스 안
<fog attach="fog" args={["#d9dcd6", 40, 230]} />
<Sky top="#a9c6dc" horizon="#e6e4dc" radius={160} />
<Mountains radius={120} height={8} color="#5f6f5c" />
<Water p={[0, 0.02, -60]} size={[26, 160]} frame={frame} tex={useWaterTex()} />
<Construction p={[x, 0, z]} w={1.2} d={0.7} h={2.6} c={progress} facade={tex} crane={i % 5 === 0} />
<Traffic path={[[x, 0.04, 7], [x, 0.04, -25]]} count={10} on={cityOn} />
<Boats from={[-7.5, 0, 20]} to={[-7.5, 0, -80]} count={6} />
// 캔버스 밖
<FilmGrade warm={warm}><ThreeCanvas ...>...</ThreeCanvas></FilmGrade>
<YearTag text="1976" opacity={fadeIn} />
```
- 예제 전체: `src/kit/ProDemo.tsx` (컴포지션 `ProDemo`, 8초, 1960 → 2017 섬 개발). 새 장소 영상은 이 파일을 복사해서 섬 모양, 건물 배치, 시대 구간(t 값)만 바꾸면 된다.
- 렌더링: `npx remotion render ProDemo out/x.mp4 --gl=swangle` (이 클라우드에는 GPU가 없어서 swangle 필수). 1초에 약 10~15초 걸린다.
- 모든 움직임은 `useCurrentFrame()`으로만 만든다(remotion-best-practices 3d 규칙).

## 3-1. Pro 레이어 (2026-12-29 추가, 무료로 한 단계 더 사실적으로) — `src/kit/pro.tsx`
새 영상은 기본으로 이 레이어까지 쓴다. 렌더링은 약 3배 느려진다(1080x1920 한 프레임 약 7초, 4코어 동시 렌더링으로 8초 영상 약 10분).
- `HDREnvironment file="kit/quarry_01_1k.hdr"`: 실제 하늘 사진(HDR)으로 조명. 유리와 물이 하늘을 반사한다. 배경으로는 쓰지 않는다(사진 속 풍경이 장면과 안 맞음). 불러온 뒤 invalidate로 다시 그려야 첫 프레임이 검게 안 나온다(코드에 반영됨).
- `ProWater`: 사진 물결 노멀맵(`kit/waternormals.jpg`)이 프레임마다 흐르고 하늘을 반사.
- `useGrass()`: 사진 잔디 질감(`kit/grasslight-big.jpg`). 먼 들판에 색을 살짝 입혀서 쓴다.
- `useFacade(층수)` + `ProBuilding`: 외벽 색과 거칠기 맵(창문은 매끈해서 반사, 벽은 무광), 발코니 띠, 얼룩. 옥상에 물탱크, 계단실, 실외기.
- `ProTree`: 줄기와 잎 덩어리 3개, 색 차이. 거리 가로수로도 쓴다.
- `useSoftPatch()`: 가장자리가 부드러운 모래톱·진흙(딱딱한 타원 금지).
- `Clouds`: 높은 곳의 구름층이 천천히 흐름.
- `ProPost`: 접지 그림자(N8AO), 반짝임(Bloom), 미니어처 같은 위아래 흐림(TiltShift2), 영화 톤(ACES), 비네트. `<ThreeCanvas flat gl={{ antialias: false }}>`와 함께 쓴다(톤 매핑은 한 번만).
- 자산 출처: three.js 예제(MIT), HDR은 Poly Haven(CC0). GitHub raw에서 받을 수 있다.
- 비교 영상: `benchmark/realism_before_after.mp4` (왼쪽 기본 키트, 오른쪽 Pro 레이어).

## 4. 한계와 진짜 실사로 가는 길
- three.js 로우폴리로는 구도, 움직임, 색, 성장 방식까지는 기준 영상에 가깝게 만들 수 있지만 **실사 질감은 못 낸다.** 기준 영상은 AI 영상 생성으로 만든 것이다.
- 실사가 꼭 필요하면 사용자가 AI 영상 도구(이 환경에서는 접속과 키가 없어 직접 실행 불가)로 시대별 장면을 만든다:
  1. 같은 구도로 시대별 정지 이미지 3~5장 생성. 프롬프트 틀: `aerial drone photo, looking along the Han River toward distant mountains, [장소] island in the lower center, [연도]s, [그 시대 모습: landfill with dump trucks / 5-storey apartment blocks / glass towers], hazy, muted film colors, photorealistic, 9:16`
  2. 이미지를 차례로 이어 주는 영상 생성(image-to-video, 시작·끝 프레임 지정). 카메라 움직임은 "static camera, slow push-in".
  3. 받은 영상을 Remotion에 넣고 YearTag, 자막, 내레이션, 아웃트로(iflab-shorts)를 얹는다. AI 공개는 "예".
- AI 영상을 쓰지 않을 때도 위 2번 규칙을 지키면 기존 로우폴리보다 확실히 고급스럽게 보인다.

## 5. 납품 전 체크리스트
- [ ] 첫 프레임부터 무언가 움직이는가 (배, 차, 공사)
- [ ] 지평선과 산이 보이고, 대상이 소실점 쪽으로 뻗는가
- [ ] 카메라가 장면 사이에 튀지 않는가
- [ ] 모든 건물이 부지 → 크레인과 비계 → 외벽 순서로 자라는가
- [ ] 땅과 물에 질감이 있는가 (단색 평면 0개)
- [ ] FilmGrade, YearTag를 썼고 글자가 화면을 덮지 않는가
- [ ] 가장 큰 변화 순간에 음악이 커지는가
- [ ] Pro 레이어(HDR 조명, 사진 물결, PBR 외벽, ProPost)를 썼는가
- [ ] 장면별 프레임을 뽑아 확인했는가

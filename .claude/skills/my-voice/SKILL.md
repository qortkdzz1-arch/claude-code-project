---
name: my-voice
description: 채널 주인(사용자) 본인 목소리로 영상 내레이션 만들기. 목소리 샘플 저장·복제(zero-shot voice cloning)·쇼츠/롱폼 파이프라인 연결. "내 목소리로", "내 목소리 저장", "내 목소리 나레이션" 요청이나, 영상 내레이션을 만들 때 voice/me/reference.wav가 있으면 사용.
---

# 내 목소리 내레이션

사용자가 허락함: 영상 내레이션을 사용자 본인 목소리(복제)로 만들어도 된다. edge-tts(InJoon/SunHi) 대신 쓸 수 있는 선택지다.

## 0. 목소리 샘플 (한 번만)
- 파일: `voice/me/reference.wav` — 본인이 **10~20초** 또박또박 읽은 녹음. 조용한 방, 배경음·음악 없음, 한 사람만.
  - 대본 예: "안녕하세요, 만약연구소입니다. 오늘은 우리가 매일 보지만 한 번도 궁금해하지 않았던 질문을 하나 가져왔어요. 끝까지 보시면 생각이 조금 달라질 거예요."
  - 휴대폰 녹음(m4a 등)을 받으면 변환: `ffmpeg -i in.m4a -ac 1 -ar 24000 -af "silenceremove=start_periods=1:start_threshold=-45dB,loudnorm" voice/me/reference.wav`
- **절대 git에 올리지 않는다.** 이 저장소는 공개라서, 올리면 누구나 사용자 목소리를 복제할 수 있다. `voice/`는 `.gitignore`에 있다.
- 클라우드 세션은 끝나면 파일이 사라진다. 원본은 사용자의 구글 드라이브 등 비공개 장소에 두고, 새 세션에서 다시 받아 `voice/me/`에 넣는다 (구글 드라이브 커넥터가 있으면 그걸로 내려받는다).

## 1. 준비 (세션마다)
- 허용 주소에 `huggingface.co`가 필요하다 (모델 가중치 다운로드). 막혀 있으면 환경 설정에 추가를 요청한다.
- 설치: `pip install chatterbox-tts faster-whisper --extra-index-url https://download.pytorch.org/whl/cpu`
  - 엔진: Chatterbox Multilingual (MIT 라이선스, 한국어 지원, 수익 창출 채널에 써도 됨). XTTS·Fish Speech 류는 비상업 라이선스라 쓰지 않는다.
- 시험: `python3 tools/myvoice_tts.py "테스트 문장입니다." /tmp/t.wav` → 사용자에게 들려주고 닮았는지 확인받는다.

## 2. 내레이션 만들기
- 함수: `tools/myvoice_tts.py`의 `synth(text, out_wav)` → `[[start, end, word], ...]`. edge-tts의 WordBoundary 자리를 그대로 대신한다 (자막 타이밍은 faster-whisper로 잡아 대본 단어에 맞춤).
- Remotion 쇼츠: `python3 scripts/prep_short.py <script.json> public/<name> me` — 세 번째 인자 `me`가 내 목소리.
- CPU에서 문장 하나에 수십 초 걸린다. 장면별로 캐시되니(`tts_cache.json`) 바뀐 문장만 다시 만든다.
- 느낌 조절: `MYVOICE_EXAGGERATION`(감정, 기본 0.5, 훅은 0.6~0.7), `MYVOICE_CFG`(낮추면 차분·느림, 수면 영상은 0.3).

## 3. 품질 확인
- 만든 뒤 꼭 들어본다(또는 faster-whisper로 받아적어 대본과 비교). 단어 빠짐·반복·이상한 숨소리가 있으면 그 문장만 다시 만든다(매번 결과가 조금씩 다름).
- 숫자·영어는 한글로 풀어 쓴 대본이 더 잘 읽힌다 ("12척" → "열두 척").

## 4. 지킬 것
- 사용자 본인 목소리만 복제한다. 다른 사람(유명인 포함) 목소리 샘플로는 만들지 않는다.
- 유튜브 업로드 때 AI 공개는 "예" (합성 음성).

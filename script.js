/**
 * ================================================
 * Alien Detective — 우주 픽셀 게임 감성 인터랙티브
 * -----------------------------------------------
 * 화면 흐름:
 * 1) 로딩(타이핑) 화면: 3개의 문장으로 타이핑 시퀀스 연출
 * 2) 용의자 목록 화면: 카드 클릭 시 팝업(이미지/링크)
 * 3) 팝업 YES → 결과 화면(타이핑 메시지 표시)
 * - 범인('달렉 섹') : 승리 연출(YOU WIN) 후 초기화
 * - 범인 아님      : 메시지 유지 후 초기화
 * 4) 초기화: 결과 → 로딩(타이핑) 화면으로 자동 복귀
 *
 * 주의: 기능 변경 없이 주석만 추가 (학습/발표용)
 * ================================================
 */

document.addEventListener("DOMContentLoaded", function () {
  // -------------------------------
  // [1] 주요 DOM 요소 캐싱
  // -------------------------------
  const caption = document.getElementById("caption"); // 로딩 화면의 타이핑 텍스트 영역
  const loadingContainer = document.querySelector(".loading_container"); // 로딩(타이핑) 화면 컨테이너
  const suspectsContainer = document.querySelector(".suspect_container"); // 용의자 목록 화면 컨테이너
  const resultContainer = document.querySelector(".result_container"); // 결과 화면 컨테이너
  const suspectPopup = document.querySelector(".popup"); // 용의자 선택 팝업
  const suspects = document.querySelectorAll(".suspect_card"); // 용의자 카드 리스트 (반복 바인딩 대상)
  const skipButton = document.getElementById("skipButton"); // 건너뛰기 버튼 요소

  // -------------------------------
  // [2] 캐릭터별 공식 정보 링크 맵
  // -------------------------------
  const characterLinks = {
    요다: "https://www.starwars.com/",
    "달렉 섹": "https://tardis.fandom.com/wiki/Dalek_Sec",
    멘티스: "https://www.marvel.com/characters/mantis",
    베놈: "https://en.wikipedia.org/wiki/Venom_(character)",
    미니언즈: "https://www.illumination.com/movie/minions/",
    제노모프: "https://en.wikipedia.org/wiki/Alien_(franchise)",
    "우는 천사": "https://www.doctorwho.tv/characters/weeping-angels",
    그루트: "https://www.marvel.com/characters/groot",
  };

  // =======================================================
  // [Z] 전역 타이머 관리 (오류 해결 핵심)
  // =======================================================
  let timeoutIDs = []; // 모든 setTimeout ID를 저장할 배열

  /**
   * 모든 활성화된 타이머를 취소하고 배열을 비웁니다.
   */
  const clearAllTimeouts = () => {
    timeoutIDs.forEach((id) => clearTimeout(id));
    timeoutIDs = [];
  };

  // =======================================================
  // [A] 로딩 화면 — 자동 타이핑 시퀀스
  // =======================================================

  /**
   * [수정] 타이핑 시퀀스를 중단하고 용의자 화면으로 즉시 전환
   * - clearAllTimeouts를 호출하여 모든 타이머 중단
   */
  const skipToSuspects = () => {
    clearAllTimeouts(); // 모든 타이머 중단

    // 화면 전환
    loadingContainer.hidden = true; // 로딩(타이핑) 숨김
    suspectsContainer.hidden = false; // 용의자 목록 표시

    // 로딩 텍스트 초기화 (다음 시작을 위해)
    if (caption) {
      caption.textContent = "";
      caption.style.textAlign = "left";
    }
  };

  function startTypingSequence() {
    clearAllTimeouts(); // 시작 전, 혹시 남아있을 수 있는 이전 타이머 정리
    if (!caption) return;

    // (1) 출력할 문장 정의
    const firstMessage = "수신되었습니다.";
    const secondMessage =
      "'인류를 말살시키기 위해' ㅁㅁㅁ이 지구로 가고 있습니다";
    const finalMessage = "범인을 밝혀 인류를 구해주세요!!";

    // (2) 문장을 문자 단위로 분해 (한글 포함 안전)
    const firstChars = Array.from(firstMessage);
    const secondChars = Array.from(secondMessage);
    const finalChars = Array.from(finalMessage);

    // (3) 타이핑 진행 상태값
    let index = 0;
    let isTyping = true;
    let sequenceState = 0;

    // (4) 타이밍 설정 (🔧 필요 시 여기만 수정)
    const typingSpeed = 50;
    const eraseSpeed = 50;
    const delayBeforeSwitch = 1000;

    // 초기화
    caption.textContent = "";
    caption.style.textAlign = "left";

    // 재시작 시, 결과 화면에서 추가되었던 스타일 제거
    if (skipButton) {
      skipButton.style.display = "block";
    }

    // (5) 시퀀스 루프: 상태(sequenceState)에 따라 분기
    function loop() {
      const scheduleNext = (delay) => {
        const id = setTimeout(loop, delay);
        timeoutIDs.push(id); // 타이머 ID 저장
      };

      // --- [0] 첫 문장 타이핑 ---
      if (sequenceState === 0) {
        caption.style.textAlign = "left";
        if (index < firstChars.length) {
          caption.textContent = firstChars.slice(0, index + 1).join("");
          index++;
          scheduleNext(typingSpeed);
        } else {
          // 타이핑 완료 → 잠시 대기 후 지우기 단계로
          const id = setTimeout(() => {
            isTyping = false;
            sequenceState = 1;
            loop();
          }, delayBeforeSwitch);
          timeoutIDs.push(id);
        }

        // --- [1] 첫 문장 지우기 ---
      } else if (sequenceState === 1) {
        if (!isTyping) {
          if (index > 0) {
            caption.textContent = firstChars.slice(0, index - 1).join("");
            index--;
            scheduleNext(eraseSpeed);
          } else {
            // 모두 지운 뒤 → 가운데 정렬 + 다음 문장 타이핑
            const id = setTimeout(() => {
              caption.style.textAlign = "center";
              isTyping = true;
              sequenceState = 2;
              index = 0;
              loop();
            }, delayBeforeSwitch);
            timeoutIDs.push(id);
          }
        }

        // --- [2] 두 번째(경고) 문장 타이핑 ---
      } else if (sequenceState === 2) {
        if (isTyping) {
          if (index < secondChars.length) {
            caption.textContent = secondChars.slice(0, index + 1).join("");
            index++;
            scheduleNext(typingSpeed);
          } else {
            // 타이핑 완료 → 지우기 단계로
            const id = setTimeout(() => {
              isTyping = false;
              sequenceState = 3;
              loop();
            }, delayBeforeSwitch);
            timeoutIDs.push(id);
          }
        }

        // --- [3] 두 번째 문장 지우기 ---
      } else if (sequenceState === 3) {
        if (!isTyping) {
          if (index > 0) {
            caption.textContent = secondChars.slice(0, index - 1).join("");
            index--;
            scheduleNext(eraseSpeed);
          } else {
            // 모두 지운 뒤 → 마지막 문장 타이핑
            const id = setTimeout(() => {
              isTyping = true;
              sequenceState = 4;
              index = 0;
              loop();
            }, delayBeforeSwitch);
            timeoutIDs.push(id);
          }
        }

        // --- [4] 마지막 문장 타이핑 → 용의자 화면 전환 ---
      } else if (sequenceState === 4) {
        if (isTyping) {
          if (index < finalChars.length) {
            caption.textContent = finalChars.slice(0, index + 1).join("");
            index++;
            scheduleNext(typingSpeed);
          } else {
            // 최종 문장 출력 후 1.5초 대기 → 용의자 화면
            const id = setTimeout(() => {
              skipToSuspects();
            }, 1500);
            timeoutIDs.push(id);
          }
        }
      }
    }

    loop(); // 시퀀스 시작
  }

  // 페이지 진입 시 1회 실행
  startTypingSequence();

  // 건너뛰기 버튼 클릭 이벤트 바인딩
  if (skipButton) {
    skipButton.addEventListener("click", skipToSuspects);
  }

  // =======================================================
  // [B] 팝업 열기/닫기 + 용의자 선택 시 팝업 내용 반영
  // =======================================================
  const openPopup = () => suspectPopup.classList.add("open"); // CSS로 표시
  const closePopup = () => suspectPopup.classList.remove("open"); // CSS로 숨김

  /**
   * 용의자 카드 클릭 시 실행
   */
  const suspectSelect = (e) => {
    const popupImg = suspectPopup.querySelector(".suspect_modal_img img");
    const infoLink = suspectPopup.querySelector("a");
    const selectedName =
      e.currentTarget.querySelector(".suspect_img").dataset.suspectName;

    // 팝업 이미지/링크 세팅
    popupImg.src = e.currentTarget.querySelector(".suspect_img img").src;
    infoLink.href = characterLinks[selectedName] || "#";

    openPopup();
  };

  // =======================================================
  // [C] 결과 화면 텍스트 타이핑 유틸리티
  // =======================================================
  function typing(index = 0, text, callback) {
    const msgEl = resultContainer.querySelector(".result_message");
    if (index < text.length) {
      msgEl.textContent += text[index];
      index++;
      // [수정] 타이머 ID 저장
      const id = setTimeout(() => typing(index, text, callback), 100);
      timeoutIDs.push(id);
    } else if (callback) {
      callback();
    }
  }

  // =======================================================
  // [D] 팝업 YES → 결과 화면으로 전환 + 연출
  //  - 초기화 시 clearAllTimeouts 호출 추가
  // =======================================================
  const suspectResult = () => {
    closePopup(); // 팝업 닫기
    suspectsContainer.hidden = true; // 용의자 목록 숨김
    resultContainer.hidden = false; // 결과 화면 표시

    // 로딩 화면의 스킵 버튼 숨김 (결과 화면에서 보이지 않도록)
    if (skipButton) {
      skipButton.style.display = "none";
    }

    // 선택된 카드의 정보 참조
    const selectedEl = suspectsContainer.querySelector(
      ".selected .suspect_img"
    );
    const selectedName = selectedEl.dataset.suspectName;

    const resultMsgEl = resultContainer.querySelector(".result_message");
    const resultImg = resultContainer.querySelector(".result_suspect img");

    // 결과 화면에 선택한 캐릭터 이미지 반영
    resultImg.src = selectedEl.querySelector("img").src;

    // 결과 메시지 초기화 + 커서 깜빡임
    resultMsgEl.classList.add("typing-cursor");
    resultMsgEl.textContent = "";

    // 이전의 모든 타이머를 일단 취소하고 결과 타이핑 시작
    clearAllTimeouts();

    // --- [D-1] 범인: 달렉 섹 ---
    if (selectedName === "달렉 섹") {
      const winText = `‘${selectedName}’ 님은 범인이 맞았습니다!!`;

      typing(0, winText, () => {
        // 문구 출력 후 3초 유지
        const id1 = setTimeout(() => {
          // 메시지 1초 페이드아웃
          resultMsgEl.style.transition = "opacity 1s ease";
          resultMsgEl.style.opacity = "0";

          // 2초 후 "YOU WIN" 표시(페이드인)
          const id2 = setTimeout(() => {
            resultMsgEl.classList.remove("typing-cursor");
            resultMsgEl.textContent = "YOU WIN";
            resultMsgEl.style.color = "#ffea00";
            resultMsgEl.style.fontSize = "64px";
            resultMsgEl.style.fontWeight = "700";
            resultMsgEl.style.opacity = "0";
            resultMsgEl.style.transition = "opacity 1s ease";

            // 살짝 지연 후 서서히 등장
            const id3 = setTimeout(() => {
              resultMsgEl.style.opacity = "1";
            }, 100);
            timeoutIDs.push(id3);

            // YOU WIN 3초 노출 후 초기화
            const id4 = setTimeout(() => {
              clearAllTimeouts(); // [수정] 최종 초기화 전 타이머 정리

              // 결과 숨기고 로딩(타이핑) 복귀
              resultContainer.hidden = true;
              loadingContainer.hidden = false;

              // 결과 메시지 리셋
              resultMsgEl.textContent = "";
              resultMsgEl.removeAttribute("style");

              // 타이핑 시퀀스 재시작
              startTypingSequence();
            }, 3000);
            timeoutIDs.push(id4);
          }, 2000);
          timeoutIDs.push(id2);
        }, 3000);
        timeoutIDs.push(id1);
      });

      // --- [D-2] 범인 아님 ---
    } else {
      const loseText = `‘${selectedName}’ 님은 범인이 아니었습니다`;

      typing(0, loseText, () => {
        // 문구 출력 후 5초 유지
        const id = setTimeout(() => {
          clearAllTimeouts(); // [수정] 최종 초기화 전 타이머 정리

          // 결과 → 로딩(타이핑)으로 복귀
          resultContainer.hidden = true;
          loadingContainer.hidden = false;

          // 결과 메시지 리셋
          resultMsgEl.textContent = "";
          resultMsgEl.removeAttribute("style");

          // 타이핑 시퀀스 재시작
          startTypingSequence();
        }, 5000);
        timeoutIDs.push(id);
      });
    }
  };

  // =======================================================
  // [E] 용의자 카드 클릭 이벤트 바인딩
  // =======================================================
  suspects.forEach((el) => {
    el.addEventListener("click", function (e) {
      // 기존 선택 해제
      suspects.forEach((s) => s.classList.remove("selected"));
      // 현재 카드 선택
      el.classList.add("selected");
      // 팝업 내용 갱신 + 열기
      suspectSelect(e);
    });
  });

  // =======================================================
  // [F] 팝업 버튼(YES/NO) 이벤트
  // =======================================================
  suspectPopup.querySelectorAll("button").forEach((btn) => {
    // hover 스타일 처리(UX)
    btn.addEventListener("mouseover", () => {
      suspectPopup
        .querySelectorAll("button")
        .forEach((el) => el.classList.remove("hover"));
      btn.classList.add("hover");
    });

    // 클릭 분기
    btn.addEventListener("click", (e) => {
      if (e.target.id === "submit") {
        suspectResult(); // YES → 결과 화면
      } else if (e.target.id === "cancel") {
        closePopup(); // NO  → 팝업 닫기
      }
    });
  });

  // =======================================================
  // [G] 팝업 바깥 클릭 시 팝업 닫기 (안전 UX)
  // =======================================================
  document.addEventListener("click", function (e) {
    const clickInsidePopup = e.target.closest(".suspect_popup");
    const clickOnCard = e.target.closest(".suspect_card");
    if (!clickInsidePopup && !clickOnCard) {
      suspectPopup.classList.remove("open");
    }
  });
});

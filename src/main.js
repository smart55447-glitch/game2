
//html가 다 그려지고 나서 실행되어라 이벤트 이름
// 굳이 지금은 안써도 됨
// 해드나 바디 위에 스크립트를 적었을 시 오류 방지
//타입 모듈 사용 중이고 있으면 더 안전함
document.addEventListener("DOMContentLoaded", function () {

    let score = 0// 현재 시점의 점수 저장
    let level = 1// 현재 난이도 단계 저장 
    let gameOver = false// 게임이 끝났는지 아닌지 점수가 계속 올라가거나 하트가 계속 날아가는 버그를 막기 버튼 입력 막기
    // 아이돌 매니저의 보고있음 상태를 저장
    let isIdolLooking = false//아이돌을 보고 있는가 아닌가를 저장
    // 왜 false로 처음을 두냐면 처음 시작을 트루로 하면 처음부터 트루여서 게임 이 너무 쉽게 끝나 버릴 수도
    let isManagerLooking = false//현재 매니저가 보고 있는지 아닌지를 저장

    //난이도 관련해서ㅠ
    let idolSpeed = 1500//밀리초 저장
    let managerSpeed = 1800
    let idolInterval// 타이머 아이드를 저장하기 위한 변수 
    let managerInterval

    // div 에서 가져오기
    const idolImg = document.getElementById("idolImg")
    const managerImg = document.getElementById("managerImg")
    const scoreEl = document.getElementById("score")
    const levelEl = document.getElementById("level")
    const heartBtn = document.getElementById("heartBtn")
    const restartBtn = document.getElementById("restartBtn")
    const messageEl = document.getElementById("message")


    // 하트 날리기
    function spawnHeart() {
        const heart = document.createElement("div")// 요소 생성시켜주기
        heart.className = "flying-heart"// css 불러오기
        heart.textContent = "💖"

        const a = heartBtn.getBoundingClientRect()//하트 보내기 버튼이 요소가 화면에서 어디에 있는지 위치와 크기를 알려줌
        heart.style.left = a.left + a.width / 2 + "px" // 하보버 기준으로 정중앙 문자열로 변경
        heart.style.top = a.top + "px"// 동일

        document.body.appendChild(heart)//보이게 만들어 줌
        setTimeout(function () {
            heart.remove()
        }, 2000)// 2초뒤 사라짐
    }
    // 시선 전환 아이돌
    function startIdolLook() {
        if (idolInterval) clearInterval(idolInterval);// 이미 돌고 있던 시선 타이머가 있으면 멈춰라 
        idolInterval = setInterval(function () {//아이돌스피드(xx초) 마다  아래 괄호를 반복해라 = 아이돌 인터벌이 되
            isIdolLooking = Math.random() < 0.5// 절반의 확률로 참 거짓을 결정
            idolImg.src = isIdolLooking ? "./src/img/idol1.jpg" : "./src/img/idol5.jpg";//조건 ? a:b >  조건이 참이면 a 거짓이면 b 아이돌이 루킹하면 a 돈루킹이면 b
        }, idolSpeed)
    }


    function startManagerLook() {
        if (managerInterval) clearInterval(managerInterval);
        managerInterval = setInterval(function () {
            isManagerLooking = Math.random() < 0.4;
            managerImg.src = isManagerLooking ? "./src/img/m2.jpg" : "./src/img/m3.jpg";
        }, managerSpeed);
    }

    function checkSuccess() {
        if (isManagerLooking) {
            messageEl.textContent = "💀 들켰다!";
            messageEl.className = "bad";//css 불러오기
            endGame(false);
        }
        else if (isIdolLooking) {
            score++;//score = score + 1
            scoreEl.textContent = score;
            messageEl.textContent = "💖 성공!";
            messageEl.className = "ok";


            // 5점 채우면 난이도를 올리고 점수를 리ㅔㅅㅅ하고 시선 속도를 빠르게 바꾸는 코드
            // 이거를 왜 아이돌이 보고 있을 때 함수에 넣어놔야했을까?
            // 안 넣으면 어케 될까?
            /*⚠️ 1. 아이돌이 안 볼 때도 레벨업 체크가 돌아감
            
            if (score >= 5)는 아이돌이 보고 있든 말든 무조건 실행돼.
            그래서 만약 점수가 5점이 됐던 순간 이후에는
            아이돌이 안 보고 있어도
            계속 아래 코드가 실행돼버려.
            
            → 즉, “하트를 눌렀는데 아이돌이 안 보고 있는데도 난이도 상승 메시지가 뜸.”
            
            게임 룰이 깨지는 거야.
            
            ⚠️ 2. 한 번만 레벨업해야 하는데 계속 반복됨
            
            점수가 5점 이상인 상태에서 계속 클릭하면
            if (score >= 5)가 매번 참이니까
            계속 레벨이 올라가버림.
            
            예를 들어 이런 상황:
            
            점수가 이미 5점 됨
            
            아이돌이 안 보고 있을 때 하트 눌러도
            score >= 5니까 또 레벨 올라감
            
            → 클릭 몇 번만 해도 레벨이 폭주함 (1, 2, 3, 4, 5...)
            
            ⚠️ 3. 메시지가 엉뚱하게 나옴
            
            원래는
            
            아이돌이 보고 있을 때 → 💖 성공! / ⚡ 난이도 상승!
            
            안 보고 있을 때 → 😶 반응 없음...
            
            근데 레벨업이 바깥에 있으면
            “😶 반응 없음...” 메시지가 떠야 하는 타이밍에도
            “⚡ 난이도 2 상승!” 같은 메시지가 덮어씌워져버려.
            그래서 화면에 엉뚱한 문구가 동시에 뜸.
            
            ⚠️ 4. 코드 순서 꼬임 (의도치 않은 중복 실행)
            
            레벨이 바뀌면
            startIdolLook()과 startManagerLook()을 다시 실행하지?
            이게 매 클릭마다 반복 실행돼서
            타이머 중복으로 인해 아이돌/매니저 이미지가 미친 듯이 깜빡이는 버그가 생김.
             */


            if (score >= 5) {
                level++;
                levelEl.textContent = level;//level = 숫자 자체 (데이터, 값) levelEl = 화면에 있는 글자 요소
                score = 0;// 점수를 다시 0으로 돌려라
                scoreEl.textContent = score;// 화면에 표시

                idolSpeed = Math.max(1500 - level * 200, 500);// 레벨이 올라갈 수록 아이돌이 시선을 바꾸는 속도를 더  빠르게 만들어라 / 최솟값을 500으로 제한 시킴
                managerSpeed = Math.max(1800 - level * 200, 600);
                startIdolLook();// 아이돌과 매니저의의 시선 바꾸는 타이머를 새 속도로 다시 시작해라
                startManagerLook();

                messageEl.textContent = "⚡ 난이도 " + level + " 상승!";

                if (level > 3) {
                    endGame(true);//레벨이 4가 되면 게임 끝 - 승리
                }
            }
        }
        else {
            messageEl.textContent = "😶 민망해라...";// 아이돌 루킹도 아니고 매니저 루킹도 아님
            messageEl.className = "";
        }
    }

    function endGame(isWin) {// is win 이겼는지 졌는지 구별하기 위한 매개 변수
        gameOver = true;
        heartBtn.disabled = true;//하트 버튼을 비활성화 시켜라
        restartBtn.style.display = "inline-block";// 다시 시작 버튼을 다시 화면에 보이게 해라
        messageEl.textContent = isWin ? "🎉 승리!" : "💀 패배..."; //iswin이 참이면 승리 거짓이면 패
    }
    // 게임을 처음 상태로 되돌리는 코드
    function restartGame() {
        score = 0;// 점수 0으로 초기화
        level = 1;// 레벨 1로 초기화
        gameOver = false;// 게임이 다시 진행중 true로 게임이 끝난걸 다시 열어줌
        idolSpeed = 1500;// 시선 바꾸는 속도도 처음으로 되돌려줌
        managerSpeed = 1800;
        // 화면도 같이 리셋 
        scoreEl.textContent = score;//0으로 표시
        levelEl.textContent = level;//난이도 1 표시로 돌림
        messageEl.textContent = "";
        messageEl.className = "";// 메세지에 붙어있던 클래스 제거
        heartBtn.disabled = false;
        restartBtn.style.display = "none";// 다시 시작 버튼 숨김

        startIdolLook();//
        startManagerLook();
    }
    // 하트버튼 기능 
    heartBtn.addEventListener("click", function () {
        if (!gameOver) {
            checkSuccess();
            spawnHeart();
        }
    });
    //재시작 버튼 
    restartBtn.addEventListener("click", restartGame);

    startIdolLook();
    startManagerLook();
});
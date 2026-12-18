export default function Login() {
  return (
    <>
      <div>
        <h1>아이디</h1>
        <textarea name="id" id="userId" required>
          아이디를 입력하세요
        </textarea>
        <h1>비밀 번호</h1>
        <textarea name="pwd" id="password" required></textarea>
        <button>로그인</button>
      </div>
    </>
  );
}

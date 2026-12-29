// 이 파일을 Client Component("use client")에서 import 하면 빌드 오류를 내는 패키지
// → DB 접속 정보와 비밀번호가 브라우저로 보내지는 코드에 섞이는 걸 막아줌
import "server-only";

// pg(node-postgres) 라이브러리에서 Pool 을 가져옴
// Pool = DB 연결을 여러 개 만들어 두고 돌려 쓰는 연결 묶음
import { Pool } from "pg";

// Node.js 기본 내장 모듈 fs(file system, 파일 다루기)에서 readFileSync 를 가져옴
// readFileSync = 파일을 끝까지 다 읽은 뒤 그 내용을 돌려주는 함수 (인증서 파일 읽기용)
// node: = Node.js 에 원래 들어 있는 모듈이라는 표시
import { readFileSync } from "node:fs";

// .env.local 의 DATABASE_URL 값을 읽어옴
// Next.js 가 npm run dev 할 때 .env.local 내용을 process.env 에 넣어줌
// 값 예시 : postgresql://postgres.프로젝트ID:비밀번호@...pooler.supabase.com:5432/postgres
//          (사용자 이름, 비밀번호, 접속할 서버 주소, 포트, DB 이름이 한 줄에 들어 있음)
const connectionString = process.env.DATABASE_URL;

// CA(Certificate Authority, 인증 기관) 인증서 내용을 가져오는 함수
// - 배포(Vercel) : 인증서 파일이 GitHub 에 없으므로(.gitignore)
//                  환경 변수 DATABASE_CA 에 인증서 내용(글자)을 직접 넣어 둠
// - 내 컴퓨터   : 기존처럼 .env.local 의 DATABASE_CA_PATH("./certs/supabase-ca.crt") 파일을 읽음
function loadCa() {
  const ca = process.env.DATABASE_CA;
  if (ca) {
    // 환경 변수에 한 줄로 넣으면서 줄바꿈이 "\n" 글자로 바뀐 경우 실제 줄바꿈으로 되돌림
    return ca.replace(/\\n/g, "\n");
  }

  const caPath = process.env.DATABASE_CA_PATH;
  if (caPath) {
    // "utf-8" = 파일을 글자(문자열)로 읽기
    return readFileSync(caPath, "utf-8");
  }

  // 둘 다 없으면 무엇이 빠졌는지 바로 알 수 있게 오류를 냄
  throw new Error(
    "DB 인증서가 없습니다. 환경 변수 DATABASE_CA(인증서 내용) 또는 DATABASE_CA_PATH(파일 경로)를 설정하세요.",
  );
}

// 개발 중(next dev)에는 코드를 고칠 때마다 이 파일이 다시 실행돼서
// Pool 이 계속 새로 생기고, 이전 Pool 의 연결은 닫히지 않고 남음 → DB 연결 한도 초과
// 그래서 만든 Pool 을 globalThis(서버 전체에서 공유되는 객체)에 보관해 두고 재사용함
const globalForDb = globalThis as unknown as { pgPool?: Pool };

// Pool 객체를 만들고 pool 이라는 이름으로 내보냄 (export)
// 다른 파일에서 import { pool } from "@/lib/db" 로 가져다 씀
// 이미 만들어 둔 Pool 이 있으면 그걸 쓰고, 없을 때만 새로 만듦
export const pool = globalForDb.pgPool ?? createPool();
globalForDb.pgPool = pool;

function createPool() {
  const newPool = new Pool({
    // 어느 DB 에 어떤 계정으로 접속할지
    // connectionString: connectionString 의 줄임 (키 이름과 변수 이름이 같으면 한 번만 써도 됨)
    connectionString,

    // SSL(Secure Sockets Layer) = 서버와 주고받는 데이터를 암호화하는 방식
    ssl: {
      // 서버 인증서를 확인할 수 없으면 접속을 거부 (가짜 서버 차단)
      rejectUnauthorized: true,
      // 진짜 Supabase 서버인지 확인할 때 쓰는 인증서 내용 (위 loadCa 함수 참고)
      ca: loadCa(),
    },

    // 동시에 열어 둘 DB 연결의 최대 개수 (사용자 수 제한이 아님)
    // 같은 순간 6번째 쿼리가 오면 앞의 쿼리가 끝나서 연결이 빌 때까지 기다림
    // 배포(Vercel)에서는 서버 인스턴스가 여러 개 떠서 인스턴스마다 이 개수만큼 연결을 가짐
    max: 5,

    // 쿼리가 끝나고 5000ms(5초) 동안 안 쓰인 연결은 닫아서 DB 에 돌려줌
    // (기본값 10초보다 짧게 → 쉬고 있는 인스턴스가 연결을 오래 붙잡지 않게)
    idleTimeoutMillis: 5000,

    // 연결 5개가 전부 사용 중일 때 최대 10000ms(10초)까지 기다리고, 그래도 못 빌리면 오류
    // ms = millisecond(밀리초), 1000ms = 1초
    connectionTimeoutMillis: 10000,
  });

  // pool 에 "error" 이벤트가 생겼을 때 실행할 함수 등록 (이벤트 리스너)
  // 보관 중이던 연결이 네트워크 문제 등으로 끊기면 error 이벤트가 발생함
  // 이걸 등록하지 않으면 그 오류 때문에 서버 전체가 꺼질 수 있어서, 로그만 남기고 계속 동작하게 함
  newPool.on("error", (error) => console.error("DB pool 오류", error.message));

  return newPool;
}

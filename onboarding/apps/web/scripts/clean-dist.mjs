// 경로에 한글 등이 섞인 Windows 환경에서 Node의 동기 폴더 삭제(rmSync)가 비정상 종료해
// Vite가 기존 dist를 비우다 멈추는 경우가 있어, 빌드 전에 비동기 삭제로 먼저 지웁니다.
import { rm } from "node:fs/promises";

await rm(new URL("../dist", import.meta.url), { recursive: true, force: true });

// Đọc lịch sử công khai của bài tập và kiểm tra nội dung bằng bản clone hiện tại.
import { execFileSync } from "node:child_process";

const repository = "NgocMihMicamica/Ti-m-Goblin";
const baseline = "516fe0a2c761c18df3dc20b474e662ab931c53aa";
const apiRoot = "https://api.github.com";
const target = 10;

async function getJson(path) {
  const response = await fetch(apiRoot + path, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "Tiem-Goblin-muc19" },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(`GitHub trả HTTP ${response.status} khi đọc ${path}. Kiểm tra username, kết nối hoặc hạn mức API.`);
  }
  return response.json();
}

function git(...args) {
  return execFileSync("git", args, {
    encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

async function verify(minh, giang) {
  if (![minh, giang].every(name => /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name ?? "")) ||
      minh.toLowerCase() === giang.toLowerCase()) {
    throw new Error("Điền hai username GitHub khác nhau, theo thứ tự Minh rồi Giang.");
  }
  const [minhUser, giangUser, branch] = await Promise.all([
    getJson(`/users/${minh}`), getJson(`/users/${giang}`),
    getJson(`/repos/${repository}/branches/main`),
  ]);
  const accounts = [
    { member: "Minh", user: minhUser, work: [] },
    { member: "Giang", user: giangUser, work: [] },
  ];
  if (minhUser.id === giangUser.id) throw new Error("Hai username trỏ đến cùng một tài khoản.");
  const head = branch.commit.sha;
  let newCommits;
  try {
    if (git("rev-parse", "--is-shallow-repository") === "true") {
      throw new Error("Cần đầy đủ lịch sử.");
    }
    git("merge-base", "--is-ancestor", baseline, head);
    const history = git("rev-list", "--no-merges", baseline + ".." + head);
    newCommits = new Set(history.split(/\s+/).filter(Boolean));
  } catch {
    throw new Error("Cần bản clone đầy đủ của Ti-m-Goblin và mốc main mới nhất. Chạy git fetch origin main rồi thử lại. Với bản clone nông, chạy git fetch --unshallow origin.");
  }

  for (const account of accounts) {
    for (let page = 1; ; page++) {
      const params = new URLSearchParams({
        sha: head, author: account.user.login, per_page: "100", page: String(page),
      });
      const commits = await getJson(`/repos/${repository}/commits?${params}`);
      for (const item of commits) {
        if (item.author?.id !== account.user.id || !newCommits.has(item.sha)) continue;
        // So sánh cây để loại commit rỗng, kể cả khi tác giả đã nhập thông điệp.
        const changed = git("diff-tree", "--root", "--no-commit-id", "--name-only", "-r", item.sha);
        if (changed) account.work.push(item);
      }
      if (commits.length < 100) break;
    }
  }

  console.log(`main ${head} · Tính sau mốc đối chiếu ${baseline.slice(0, 7)}`);
  for (const { member, user, work } of accounts) {
    console.log(`\n${member} (@${user.login}) · ${work.length} commit · cần ít nhất ${target}`);
    for (const item of work.reverse()) {
      console.log(`  ${item.sha.slice(0, 8)}  ${item.commit.message.split("\n")[0]}  ${item.html_url}`);
    }
  }
  if (accounts.some(account => account.work.length < target)) {
    console.log("\nChưa đủ 10 commit cho từng tài khoản.");
    return 1;
  }
  console.log("\nĐủ số lượng. Đối chiếu nội dung các SHA với 20 công việc trong checklist.");
  return 0;
}

try {
  if (process.argv.length !== 4) throw new Error("Cách chạy: node scripts/kiem-tra-muc19.mjs TEN_GITHUB_MINH TEN_GITHUB_GIANG");
  process.exitCode = await verify(process.argv[2], process.argv[3]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}

import test from 'node:test';
import { execFileSync } from 'node:child_process';
test('public production URLs, XML, redirects, FAQ, navigation and assets', {timeout: 780000}, () => {
  execFileSync('python3', ['scripts/check-production-http.py'], {
    env: {PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'C.UTF-8'},
    stdio: 'inherit', timeout: 770000,
  });
});
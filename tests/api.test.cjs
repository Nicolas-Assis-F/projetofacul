// Testes unitários/HTTP que não dependem de banco de dados.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../dist/app').default;
const { slugify } = require('../dist/lib/slug');
const { signToken, verifyToken, createRecoveryToken, recoveryIsValid, recoveryLookupPrefix } = require('../dist/lib/auth');

const server = app.listen(0, '127.0.0.1');
after(() => new Promise(resolve => server.close(resolve)));
async function request(path, options = {}) {
  if (!server.listening) await new Promise(resolve => server.once('listening', resolve));
  return fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
}
const json = (method, body, headers = {}) => ({ method, headers: { 'Content-Type': 'application/json', ...headers }, body });

test('slugify remove acentos e caracteres especiais', () => {
  assert.equal(slugify('Café Especial do Cerrado 500g'), 'cafe-especial-do-cerrado-500g');
  assert.equal(slugify('  Ação & Reação!! '), 'acao-reacao');
  assert.equal(slugify('###'), 'produto');
});

test('JWT é assinado e validado; token adulterado é rejeitado', () => {
  const token = signToken({ sub: 7, name: 'Ana', email: 'ana@x.com' });
  assert.equal(verifyToken(token).sub, 7);
  assert.throws(() => verifyToken(token.slice(0, -2) + 'xx'));
});

test('token de recuperação guarda apenas hash com validade', () => {
  const { token, stored } = createRecoveryToken();
  assert.match(token, /^[a-f0-9]{48}$/);
  assert.ok(!stored.includes(token), 'o token puro não deve ser salvo');
  assert.ok(stored.startsWith(recoveryLookupPrefix(token)));
  assert.equal(recoveryIsValid(stored), true);
  assert.equal(recoveryIsValid(`${stored.split(':')[0]}:${Date.now() - 1}`), false);
  assert.equal(recoveryIsValid(null), false);
});

test('rotas de saúde, diretório e 404', async () => {
  assert.equal((await request('/health')).status, 200);
  assert.equal((await request('/api')).status, 200);
  assert.equal((await request('/ready')).status, 503);
  assert.equal((await request('/api/v1/unknown')).status, 404);
});

test('rotas protegidas exigem token válido', async () => {
  assert.equal((await request('/api/v1/users')).status, 401);
  assert.equal((await request('/api/v1/stats')).status, 401);
  assert.equal((await request('/api/v1/auth/me')).status, 401);
  assert.equal((await request('/api/v1/products', json('POST', '{}'))).status, 401);
  assert.equal((await request('/api/v1/products/1', { method: 'DELETE' })).status, 401);
  assert.equal((await request('/api/v1/users', { headers: { Authorization: 'Bearer invalido' } })).status, 401);
});

test('ids, paginação, busca e ordenação inválidos retornam 400', async () => {
  for (const path of [
    '/products/0', '/products/abc', '/products/2147483648', '/products?page=abc',
    '/products?limit=101', '/products?page=1&page=2', '/products?search=',
    `/products?search=${'a'.repeat(151)}`, '/products?search=a&search=b',
    '/products?sort=preco', '/products?categoryId=-1',
  ]) {
    assert.equal((await request('/api/v1' + path)).status, 400, path);
  }
});

test('corpos inválidos retornam erros por campo', async () => {
  for (const [path, body, expected] of [
    ['/auth/login', '{', 400],
    ['/auth/login', '{}', 422],
    ['/auth/register', '{"name":"A","email":"x","password":"1"}', 422],
    ['/auth/forgot-password', '{"email":"nao-e-email"}', 422],
    ['/auth/reset-password', '{"token":"abc","password":"123456"}', 422],
  ]) {
    assert.equal((await request('/api/v1' + path, json('POST', body))).status, expected, path);
  }
  const response = await request('/api/v1/auth/register', json('POST', '{"name":"A","email":"x","password":"1","extra":1}'));
  const data = await response.json();
  const fields = data.errors.map(e => e.field);
  for (const field of ['name', 'email', 'password']) assert.ok(fields.includes(field), field);
  assert.ok(data.errors.every(e => !/[A-Z][a-z]+ (must|should)/.test(e.message)), 'mensagens em português');
});

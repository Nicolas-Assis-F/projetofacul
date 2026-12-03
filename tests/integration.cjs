// Testes de integração: exigem um PostgreSQL de teste já migrado e com seed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AppDataSource: db } = require('../dist/config/database');
const app = require('../dist/app').default;

test('fluxo completo: autenticação, CRUD, filtros, slug e recuperação de senha', async () => {
  if (!process.env.DATABASE_URL || process.env.TEST_DATABASE !== 'true') {
    throw new Error('Defina TEST_DATABASE=true e DATABASE_URL apontando para um banco de teste migrado e com seed');
  }
  await db.initialize();
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const created = [];
  let token = '';
  async function request(path, method = 'GET', body, auth = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v1${path}`, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, data: response.status === 204 ? null : await response.json() };
  }
  try {
    const stamp = Date.now();
    const catalogs = await request('/catalogs');
    assert.equal(catalogs.status, 200);
    const situationId = catalogs.data.situations[0].id;
    const [category] = catalogs.data.productCategories;
    const [productSituation] = catalogs.data.productSituations;

    // Cadastro público + login
    const email = `TEST-${stamp}@example.com`;
    const registered = await request('/auth/register', 'POST', { name: ` Tester ${stamp} `, email, password: 'segredo1' });
    assert.equal(registered.status, 201);
    assert.equal(registered.data.user.email, email.toLowerCase());
    assert.equal(registered.data.user.name, `Tester ${stamp}`);
    assert.equal(registered.data.user.password, undefined, 'senha nunca é retornada');
    created.push(['/users', registered.data.user.id]);
    assert.equal((await request('/auth/register', 'POST', { name: 'Dup', email, password: 'segredo1' })).status, 409);
    assert.equal((await request('/auth/login', 'POST', { email, password: 'errada' })).status, 401);
    const login = await request('/auth/login', 'POST', { email, password: 'segredo1' });
    assert.equal(login.status, 200);
    token = login.data.token;
    assert.equal((await request('/auth/me')).data.id, registered.data.user.id);

    // CRUD de usuários (autenticado)
    const user = await request('/users', 'POST', { name: `Needle${stamp} User`, email: `u-${stamp}@example.com`, password: '123456', situationId });
    assert.equal(user.status, 201); created.push(['/users', user.data.id]);
    assert.equal(user.data.password, undefined);
    assert.equal(user.data.situation.id, situationId);
    assert.equal((await request('/users', 'POST', { name: 'X Y', email: `v-${stamp}@example.com`, password: '123456', situationId: 2147483647 })).status, 422);
    const found = await request(`/users?search=needle${stamp}`);
    assert.equal(found.data.total, 1);
    assert.equal((await request(`/users/${user.data.id}`, 'PUT', { name: 'Updated User' })).data.name, 'Updated User');
    assert.equal((await request(`/users/${registered.data.user.id}`, 'DELETE')).status, 409, 'não exclui a si mesmo');

    // Produtos: slug automático e único, preço decimal, descrição
    const body = { name: `Café Teste ${stamp}`, description: 'Descrição longa', price: 12.5, productCategoryId: category.id, productSituationId: productSituation.id };
    const p1 = await request('/products', 'POST', body);
    assert.equal(p1.status, 201); created.push(['/products', p1.data.id]);
    assert.equal(p1.data.slug, `cafe-teste-${stamp}`);
    assert.equal(p1.data.price, 12.5);
    assert.equal(p1.data.productCategory.id, category.id);
    const p2 = await request('/products', 'POST', body);
    assert.equal(p2.status, 201); created.push(['/products', p2.data.id]);
    assert.equal(p2.data.slug, `cafe-teste-${stamp}-2`);
    assert.equal((await request(`/products/${p2.data.id}`, 'PUT', { slug: p1.data.slug })).status, 409);
    assert.equal((await request('/products', 'POST', { ...body, price: 1.234 })).status, 422);
    assert.equal((await request('/products', 'POST', { ...body, price: -1 })).status, 422);

    const bySlug = await request(`/products/slug/${p1.data.slug}`, 'GET', undefined, false);
    assert.equal(bySlug.data.id, p1.data.id);
    const updated = await request(`/products/${p1.data.id}`, 'PUT', { price: 99.9 });
    assert.equal(updated.data.price, 99.9);
    assert.equal(updated.data.description, 'Descrição longa', 'atualização parcial preserva descrição');
    assert.equal(updated.data.slug, p1.data.slug, 'slug não muda sem ser enviado');

    const filtered = await request(`/products?search=cafe teste ${stamp}&categoryId=${category.id}&sort=price_asc`, 'GET', undefined, false);
    assert.equal(filtered.data.total, 2);
    assert.ok(filtered.data.data[0].price <= filtered.data.data[1].price);
    const page = await request('/products?page=1&limit=1', 'GET', undefined, false);
    assert.equal(page.data.limit, 1); assert.equal(page.data.data.length, 1);

    const stats = await request('/stats');
    assert.equal(stats.status, 200);
    assert.ok(stats.data.products >= 2);

    // Recuperação de senha
    const forgot = await request('/auth/forgot-password', 'POST', { email: `u-${stamp}@example.com` }, false);
    assert.equal(forgot.status, 200);
    assert.match(forgot.data.resetToken, /^[a-f0-9]{48}$/);
    assert.equal((await request('/auth/forgot-password', 'POST', { email: 'ninguem@example.com' }, false)).data.resetToken, undefined);
    const reset = await request('/auth/reset-password', 'POST', { token: forgot.data.resetToken, password: 'novaSenha' }, false);
    assert.equal(reset.status, 200);
    assert.equal((await request('/auth/reset-password', 'POST', { token: forgot.data.resetToken, password: 'outra1' }, false)).status, 400, 'token é de uso único');
    assert.equal((await request('/auth/login', 'POST', { email: `u-${stamp}@example.com`, password: 'novaSenha' }, false)).status, 200);

    // Exclusões e 404
    for (const [path, id] of created.filter(([, id]) => id !== registered.data.user.id)) {
      assert.equal((await request(`${path}/${id}`, 'DELETE')).status, 204);
      assert.equal((await request(`${path}/${id}`)).status, 404);
      assert.equal((await request(`${path}/${id}`, 'PUT', { name: 'Missing' })).status, 404);
    }
  } finally {
    for (const [path, id] of created) await request(`${path}/${id}`, 'DELETE').catch(() => {});
    await db.query('DELETE FROM users WHERE email LIKE $1', [`test-%@example.com`]).catch(() => {});
    await new Promise(resolve => server.close(resolve));
    await db.destroy();
  }
});

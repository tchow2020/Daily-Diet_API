// import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
// import { execSync } from "child_process";
// import request from "supertest";
// import { app } from "../src/app";
// import { knex } from "../src/database";

// describe('Meal routes', () => {
//     beforeAll(async () => {
//         await app.ready()
//     })

//     afterAll(async () => {
//         await app.close()
//     })

//     it('soud be able to crate a new meal', async () => {
//         const createUser = await request(app.server)
//             .post('/users/create')
//             .send({
//                 name: 'Mark 1',
//                 email: 'ironMan@outlook.com'
//             })
//             .expect(201)

//         await request(app.server)
//             .post('/meals/create')
//             .set('Cookie', createUser.get('Set-Cookie') as string[])
//             .send({
//                 title: 'Morango',
//                 description: 'Delicious meal',
//                 date: '2025-9-10',
//                 is_on_diet: true
//             })
//             .expect(201)
//     })
// })
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { execSync } from "child_process";
import request from "supertest";
import { app } from "../src/app";
import { knex } from "../src/database";

describe('Meal routes', () => {
    beforeAll(async () => {
        await app.ready()
    })

    afterAll(async () => {
        await app.close()
    })

    it('shoud be able to crate a new meal', async () => {
        const createUser = await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .expect(201)

        await request(app.server)
            .post('/meals/create')
            .set('Cookie', createUser.get('Set-Cookie') as string[])
            .send({
                name: 'Morango',
                description: 'Delicious meal',
                date: '2025-9-10',
                is_on_diet: true
            })
            .expect(201)
    })

    it('shoud be able to get all meals by user', async () => {
        const createUser = await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .expect(201)

        const cookies = createUser.get('Set-Cookie') as string[]

        await request(app.server)
            .post('/meals/create')
            .set('Cookie', cookies)
            .send({
                name: 'Morango',
                description: 'Delicious meal',
                date: '2025-9-10',
                is_on_diet: true
            })
            .expect(201)

        await request(app.server)
            .post('/meals/create')
            .set('Cookie', cookies)
            .send({
                name: 'MacDonalds',
                description: 'Delicious meal',
                date: '2025-9-11',
                is_on_diet: true
            })
            .expect(201)

        const getAllMealsOfUser = await request(app.server)
            .get('/meals/getAll')
            .set('Cookie', cookies)
            .expect(200)

        expect(getAllMealsOfUser.body.length).toEqual(2)

        expect(getAllMealsOfUser.body[0].name).toEqual('Morango')
        expect(getAllMealsOfUser.body[1].name).toEqual('MacDonalds')
    })

    it('shoud be able to get a meal by id', async () => {
        const createUser = await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .expect(201)

        const cookies = createUser.get('Set-Cookie') as string[]

        await request(app.server)
            .post('/meals/create')
            .set('Cookie', cookies)
            .send({
                name: 'Morango',
                description: 'Delicious meal',
                date: '2025-9-10',
                is_on_diet: true
            })
            .expect(201)

        const meal = await knex('meals')
            .where('name', 'Morango')

        const getMealById = await request(app.server)
            .get(`/meals/get/${meal[0]?.id}`)
            .set('Cookie', cookies)
            .expect(200)

        expect(getMealById.body.length).toEqual(1)
        expect(getMealById.body[0].name).toEqual('Morango')
        expect(getMealById.body[0].description).toEqual('Delicious meal')
        expect(getMealById.body[0].is_on_diet).toEqual(1)
    })
})
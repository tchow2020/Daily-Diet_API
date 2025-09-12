import { afterAll, beforeAll, describe, expect, it } from "vitest";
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

    it('should be able to create a new meal', async () => {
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

    it('should be able to get all meals by user', async () => {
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

    it('should be able to get a meal by id', async () => {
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

    it('should be able to update a meal by id', async () => {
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
                name: 'Morando',
                description: 'Delicious meal',
                date: '2025-9-10',
                is_on_diet: true
            })
            .expect(201)

        const meal = await knex('meals')
            .where('name', 'Morando')
            .first()

        const updateUserMeal = await request(app.server)
            .put(`/meals/update/${meal?.id}`)
            .set('Cookie', cookies)
            .send({
                name: 'Macdonalds',
                description: 'Very delicious meal',
                is_on_diet: false
            })
            .expect(200)

        expect(updateUserMeal.body).toEqual(
            { Response: 'Meal updated successfully!' }
        )
    })

    it('should be able to delete a meal by id', async () => {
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
                name: 'Morando',
                description: 'Delicious meal',
                date: '2025-9-10',
                is_on_diet: true
            })
            .expect(201)

        const meal = await knex('meals')
            .where('name', 'Morando')
            .first()

        const deleteMeal = await request(app.server)
            .delete(`/meals/delete/${meal?.id}`)
            .set('Cookie', cookies)
            .expect(200)

        expect(deleteMeal.body).toEqual(
            expect.objectContaining({
                Response: 'Meal deleted successfully!'
            })
        )
    })

    it('should be able to get the meals metrics', async () => {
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
                name: 'Morando',
                description: 'Delicious meal',
                date: '2025-9-10',
                is_on_diet: true
            })
            .expect(201)

        await request(app.server)
            .post('/meals/create')
            .set('Cookie', cookies)
            .send({
                name: 'Maçã',
                description: 'Delicious meal',
                date: '2025-9-11',
                is_on_diet: true
            })
            .expect(201)

        await request(app.server)
            .post('/meals/create')
            .set('Cookie', cookies)
            .send({
                name: 'Macdonals',
                description: 'Delicious meal',
                date: '2025-9-13',
                is_on_diet: false
            })
            .expect(201)

        const metrics = await request(app.server)
            .get('/meals/metrics')
            .set('Cookie', cookies)
            .expect(200)

        expect(metrics.body).toEqual(
            expect.objectContaining({
                total_meals: 3,
                meals_on_diet: 2,
                meals_off_diet: 1,
                best_sequence: 2
            })
        )
    })
})
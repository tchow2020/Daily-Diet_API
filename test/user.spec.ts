import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { execSync } from "child_process";
import request from "supertest";
import { app } from "../src/app";
import { knex } from "../src/database";

describe('User routes', () => {
    beforeAll(async () => {
        await app.ready()
    })

    afterAll(async () => {
        await app.close()
    })

    it('shoud be able to create a new user', async () => {
        await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .expect(201)
    })

    it('shoud be able to get all users', async () => {
        const createUser = await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .expect(201)

        const cookies = createUser.get('Set-Cookie') as string[]

        const listAllUsers = await request(app.server)
            .get('/users/getAll')
            .set('Cookie', cookies)
            .expect(200)

        expect(listAllUsers.body).toEqual([
            expect.objectContaining({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
        ])
    })

    it('shoud be able to update a user by id', async () => {
        const createUser = await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .expect(201)

        const cookies = createUser.get('Set-Cookie') as string[]

        const user = await knex('users')
            .where('email', 'ironMan@outlook.com')

        const updateUser = await request(app.server)
            .put(`/users/update/${user[0]?.id}`)
            .set('Cookie', cookies)
            .send({
                name: 'Mark 2',
                email: 'ironMan2@outlook.com'
            })
            .expect(200)

        expect(updateUser.body).toEqual({
            Response: 'User updated!'
        })
    })

    it('shoud be able to delete a user by id', async () => {
        const createUser = await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .expect(201)

        const cookies = createUser.get('Set-Cookie') as string[]

        const user = await knex('users')
            .where('email', 'ironMan@outlook.com')

        const deleteUser = await request(app.server)
            .delete(`/users/delete/${user[0]?.id}`)
            .set('Cookie', cookies)
            .expect(200)

        expect(deleteUser.body).toEqual({
            Response: 'User deleted!'
        })
    })
})
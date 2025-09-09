import { randomUUID } from "crypto";
import type { FastifyInstance } from "fastify";
import { knex } from "../database";
import z, { email } from "zod";
import { create } from "domain";

export async function userRoutes(app: FastifyInstance) {
    app.post('/create', async (request, reply) => {

        const createUserSchema = z.object({
            name: z.string(),
            email: z.email()
        })

        const { name, email } = createUserSchema.parse(request.body)

        let sessionId = request.cookies.sessionId as string

        if (sessionId || !sessionId) {
            sessionId = randomUUID()

            reply.cookie('sessionId', sessionId, {
                path: '/',
                maxAge: 60 * 60 * 24 * 7 // 7 days
            })
        }

        await knex('users').insert({
            id: randomUUID(),
            name,
            email,
            session_id: sessionId,
            created_at: knex.fn.now(),
        })

        return reply.status(201).send()
    })

    app.get('/getAll', async (request, reply) => {
        const users = await knex('users')

        if (!users) {
            return reply.status(404).send('Not users in the table!')
        }

        return reply.status(200).send(users)
    })

    app.put('/update/:id', async (request, reply) => {

        const getUserIdSchema = z.object({
            id: z.uuid()
        })

        const { id } = getUserIdSchema.parse(request.params)

        const updateUserSchema = z.object({
            name: z.string().optional(),
            email: z.email().optional(),
            created_at: z.string().optional(),
        })

        const { name, email, created_at } = updateUserSchema.parse(request.body)

        const dataToUpdate: any = {};
        if (name !== undefined) dataToUpdate.name = name;
        if (email !== undefined) dataToUpdate.email = email;
        dataToUpdate.created_at = created_at;
        dataToUpdate.updated_at = knex.fn.now();

        await knex('users').where('id', id).update(dataToUpdate)

        return reply.status(200).send({
            Response: 'User updated!'
        })
    })

    app.delete('/delete/:id', async (request, reply) => {

        const getUserIdSchema = z.object({
            id: z.uuid()
        })

        const { id } = getUserIdSchema.parse(request.params)

        const userDeleted = await knex('users').where('id', id).delete()

        if (!userDeleted) {
            return reply.status(404).send({ Response: 'User not found or a problem occurred with the bank operation!' })
        }

        return reply.status(200).send({ Response: 'User deleted!' })
    })
}
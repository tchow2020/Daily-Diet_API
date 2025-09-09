import { FastifyInstance } from "fastify";
import z from "zod";
import { knex } from "../database";
import { checkSessionIdExists } from "../middlewares/checkSessionIdExists";
import { randomUUID } from "crypto";

export async function mealsRoutes(app: FastifyInstance) {
    app.post('/create', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const createMealSchema = z.object({
            name: z.string(),
            description: z.string(),
            dateTime: z.coerce.date(),
            is_on_diet: z.boolean()
        })

        const { name, description, dateTime, is_on_diet } = createMealSchema.parse(request.body)

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        if (!user) {
            return reply.status(404).send("User not found")
        }

        await knex('meals').insert({
            id: randomUUID(),
            name,
            user_id: user.id,
            description,
            date_time: dateTime,
            is_on_diet
        })

        return reply.status(201).send()
    })

    app.get('/getAll', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const meals = await knex('meals').where('user_id', user?.id)

        return reply.status(200).send(meals)
    })

    app.get('/get/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const mealIdSchema = z.object({
            id: z.uuid()
        })

        const { id } = mealIdSchema.parse(request.params)

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const meal = await knex('meals')
            .where('user_id', user?.id)
            .where('id', id)

        return reply.status(200).send(meal)
    })

    app.get('/metrics', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {
        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const registredMealsTotal = await knex('meals')
            .where('user_id', user?.id)
            .orderBy('date_time', 'asc')

        if (!registredMealsTotal) {
            return reply.status(404).send({ Response: 'No meals found for this user!' })
        }

        const mealsOnDiet = await knex('meals')
            .where('user_id', user?.id)
            .andWhere('is_on_diet', true)
            .count('id', { as: 'meals_on_diet' })

        const mealsOffDiet = await knex('meals')
            .where('user_id', user?.id)
            .andWhere('is_on_diet', false)
            .count('id', { as: 'meals_off_diet' })


        // const bestSequenceMealsOnDiet = await registredMealsTotal.reduce(
        //     (acc, meal) => {
        //         if (meal.is_on_diet) {
        //             acc.currentSequence += 1
        //         }
        //     })

        console.log()
    })

    app.put('/update/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const mealIdSchema = z.object({
            id: z.uuid()
        })

        const updateMealSchema = z.object({
            name: z.string().optional(),
            description: z.string().optional(),
            date_time: z.string().optional(),
            is_on_diet: z.boolean().optional()
        })

        const { id } = mealIdSchema.parse(request.params)

        if (!id) {
            return reply.status(400).send({ Response: 'Meal ID not provided!' })
        }

        const { name, description, date_time, is_on_diet } = updateMealSchema.parse(request.body)

        const dataToUpdate: any = {}
        if (name !== undefined) dataToUpdate.name = name
        if (description !== undefined) dataToUpdate.description = description
        if (date_time !== undefined) dataToUpdate.date_time = date_time
        if (is_on_diet !== undefined) dataToUpdate.is_on_diet = is_on_diet

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const verifyIfMealsAreTheUser = await knex('meals')
            .where('id', id)
            .where('user_id', user?.id)
            .first()

        if (!verifyIfMealsAreTheUser) {
            return reply.status(401).send()
        }

        await knex('meals').where('id', id).update(dataToUpdate)

        return reply.status(200).send()
    })

    app.delete('/delete/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const mealIdSchema = z.object({
            id: z.uuid()
        })

        const { id } = mealIdSchema.parse(request.params)

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const verifyIfMealsAreTheUser = await knex('meals')
            .where('id', id)
            .where('user_id', user?.id)
            .first()

        if (!verifyIfMealsAreTheUser) {
            return reply.status(401).send()
        }

        await knex('meals').where('id', id).delete()

        return reply.status(200).send({
            message: 'Meal deleted successfully'
        })

    })
}
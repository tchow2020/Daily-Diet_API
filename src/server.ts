import { app } from "./app";

app.listen({
    port: 6666
}).then(() => {
    console.log("HTTP SERVER IS RUNNING!")
})

const express = require("express")
const http = require("http")
const WebSocket = require("ws")
// const path = require('path');

const app = express()
const server = http.createServer(app)
const wss = new WebSocket.Server({ server })

app.set("view engine", "ejs")
app.set("views", "./views");

app.get("/", (req, res) => {
    res.render("index"
})

//store calculation
let history = []

wss.on("connection", (ws) => {
    console.log("Client connected")

    const userId = Math.floor(Math.random()*1000)
    console.log(`User ${userId} connected`)

    ws.send(JSON.stringify({ history }))

    ws.on("message", (message) => {
        const { num1, num2, operation } = JSON.parse(message)

        let result
        let symbol

        switch (operation) {
            case "add":
                result = num1 + num2;
                symbol = "+";
                break;
            case "sub":
                result = num1 - num2;
                symbol = "-";
                break;
            case "mul":
                result = num1 * num2;
                symbol = "×";
                break;
            case "div":
                result = num2 !== 0 ? num1 / num2 : "Cannot divide by zero";
                symbol = "÷";
                break;
        }

        const record = ` User ${userId}: ${num1} ${symbol} ${num2} = ${result}`

        console.log(record)

        history.push(record)

        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({ history }))
            }
        })
    })
    ws.on("close", () => {
        console.log("Client disconnected");
    });

})

server.listen(3000, () => {
    console.log("Server running → http://localhost:3000");

});

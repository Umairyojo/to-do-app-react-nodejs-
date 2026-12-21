require("dotenv").config()

let { MongoClient } = require("mongodb")

let client = new MongoClient(process.env.MONGO_URI)

async function connectDB() {

    await client.connect()

    console.log("MongoDB Connected")

    let db = client.db("todoDB")

    let collection = db.collection("tasks")

    return collection
}

module.exports = connectDB
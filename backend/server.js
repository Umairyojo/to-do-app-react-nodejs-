// ==========================================
// 1. MODULE IMPORTS
// ==========================================

let http = require("http")
let connectDB = require("./db")
let { ObjectId } = require("mongodb")

// Holds the MongoDB tasks collection
let collection


// ==========================================
// 2. DATABASE CRUD FUNCTIONS
// ==========================================

// Get all tasks
async function getAllTasks() {
    let tasks = await collection.find().toArray()
    return tasks
}

// Get a single task using its ID
async function getOneTask(id) {
    let task = await collection.findOne({
        _id: new ObjectId(id)
    })

    return task
}

// Insert a new task
async function postTask(data) {
    let result = await collection.insertOne(data)
    return result
}

// Update an existing task
async function updateTask(id, data) {
    let result = await collection.updateOne(
        { _id: new ObjectId(id) },
        { $set: data }
    )

    return result
}

// Delete a task using its ID
async function deleteTask(id) {
    let result = await collection.deleteOne({
        _id: new ObjectId(id)
    })

    return result
}


// ==========================================
// 3. TASK VALIDATION
// ==========================================

// Returns an error message if data is invalid
// Returns null if all validations pass

function validateTask(data) {

    // Check whether valid task data is received
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return "Invalid task data"
    }

    // Task name is mandatory
    if (typeof data.taskName !== "string" ||
        data.taskName.trim() === "") {
        return "Task name is required"
    }

    // Task name maximum length is 100
    if (data.taskName.length > 100) {
        return "Task name cannot exceed 100 characters"
    }

    // Description is optional
    if (data.taskDescription === undefined) {
        data.taskDescription = ""
    }

    // Description must be a string
    if (typeof data.taskDescription !== "string") {
        return "Invalid task description"
    }

    // Description maximum length is 250
    if (data.taskDescription.length > 250) {
        return "Description cannot exceed 250 characters"
    }

    // Default status is Pending
    if (data.taskStatus === undefined) {
        data.taskStatus = "Pending"
    }

    // Only these three statuses are allowed
    let statuses = ["Pending", "Active", "Completed"]

    if (!statuses.includes(data.taskStatus)) {
        return "Invalid task status"
    }

    // All validations passed
    return null
}


// ==========================================
// 4. READ REQUEST BODY
// ==========================================

// Collects incoming data chunks and converts
// the JSON string into a JavaScript object

function readBody(req) {

    return new Promise((resolve, reject) => {

        let body = ""

        // Receive data in chunks
        req.on("data", (chunk) => {
            body += chunk
        })

        // Execute when all data is received
        req.on("end", () => {
            try {
                resolve(JSON.parse(body))
            }
            catch (err) {
                reject(err)
            }
        })

        // Handle request errors
        req.on("error", reject)
    })
}


// ==========================================
// 5. CREATE HTTP SERVER
// ==========================================

let server = http.createServer(async (req, res) => {

    // Allow requests from React frontend
    res.setHeader(
        "Access-Control-Allow-Origin",
        "http://localhost:5173"
    )

    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
    )

    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization"
    )

    // All responses will be in JSON format
    res.setHeader("Content-Type", "application/json")


    // --------------------------------------
    // Handle CORS preflight request
    // --------------------------------------

    if (req.method === "OPTIONS") {
        res.writeHead(204)
        return res.end()
    }


    // --------------------------------------
    // Extract route and task ID
    // --------------------------------------

    // Example URL: /tasks/507f1f77bcf86cd799439011
    // parts[1] = tasks
    // parts[2] = task ID

    let parts = req.url.split("/")
    let id = parts[2]

    // Display incoming requests in terminal
    console.log(req.method, req.url)


    // --------------------------------------
    // Validate route
    // --------------------------------------

    if (parts[1] !== "tasks" || parts.length > 3) {
        res.writeHead(404)

        return res.end(JSON.stringify({
            msg: "Route not found"
        }))
    }


    // --------------------------------------
    // Validate MongoDB ObjectId
    // --------------------------------------

    if (id && !ObjectId.isValid(id)) {
        res.writeHead(400)

        return res.end(JSON.stringify({
            msg: "Invalid task ID"
        }))
    }


    // --------------------------------------
    // Handle HTTP methods
    // --------------------------------------

    try {

        switch (req.method) {


            // ==============================
            // GET - Retrieve tasks
            // ==============================

            case "GET": {

                // GET /tasks/:id
                // Retrieve a single task

                if (id) {

                    let task = await getOneTask(id)

                    // Check whether task exists
                    if (!task) {
                        res.writeHead(404)

                        return res.end(JSON.stringify({
                            msg: "Task not found"
                        }))
                    }

                    res.writeHead(200)
                    res.end(JSON.stringify(task))
                }

                // GET /tasks
                // Retrieve all tasks

                else {

                    let tasks = await getAllTasks()

                    res.writeHead(200)
                    res.end(JSON.stringify(tasks))
                }

            } break


            // ==============================
            // POST - Create a new task
            // ==============================

            case "POST": {

                // POST should not contain a task ID
                if (id) {
                    res.writeHead(405)

                    return res.end(JSON.stringify({
                        msg: "Method not allowed"
                    }))
                }

                // Read incoming JSON data
                let data = await readBody(req)

                // Validate received data
                let error = validateTask(data)

                if (error) {
                    res.writeHead(400)

                    return res.end(JSON.stringify({
                        msg: error
                    }))
                }

                // Prepare task with only required fields
                let task = {
                    taskName: data.taskName.trim(),
                    taskDescription: data.taskDescription,
                    taskStatus: data.taskStatus
                }

                // Insert task into MongoDB
                await postTask(task)

                res.writeHead(201)

                res.end(JSON.stringify({
                    msg: "Task created successfully"
                }))

            } break


            // ==============================
            // PUT - Update an existing task
            // ==============================

            case "PUT": {

                // Task ID is required for update
                if (!id) {
                    res.writeHead(400)

                    return res.end(JSON.stringify({
                        msg: "Task ID is required"
                    }))
                }

                // Read updated task data
                let data = await readBody(req)

                // Validate updated data
                let error = validateTask(data)

                if (error) {
                    res.writeHead(400)

                    return res.end(JSON.stringify({
                        msg: error
                    }))
                }

                // Prepare updated task
                let task = {
                    taskName: data.taskName.trim(),
                    taskDescription: data.taskDescription,
                    taskStatus: data.taskStatus
                }

                // Update task in MongoDB
                let result = await updateTask(id, task)

                // Check whether matching task exists
                if (result.matchedCount === 0) {
                    res.writeHead(404)

                    return res.end(JSON.stringify({
                        msg: "Task not found"
                    }))
                }

                res.writeHead(200)

                res.end(JSON.stringify({
                    msg: "Task updated successfully"
                }))

            } break


            // ==============================
            // DELETE - Delete a task
            // ==============================

            case "DELETE": {

                // Task ID is required for deletion
                if (!id) {
                    res.writeHead(400)

                    return res.end(JSON.stringify({
                        msg: "Task ID is required"
                    }))
                }

                // Delete task from MongoDB
                let result = await deleteTask(id)

                // Check whether any task was deleted
                if (result.deletedCount === 0) {
                    res.writeHead(404)

                    return res.end(JSON.stringify({
                        msg: "Task not found"
                    }))
                }

                res.writeHead(200)

                res.end(JSON.stringify({
                    msg: "Task deleted successfully"
                }))

            } break


            // ==============================
            // Unsupported HTTP methods
            // ==============================

            default: {

                res.writeHead(405)

                res.end(JSON.stringify({
                    msg: "Method not allowed"
                }))
            }
        }
    }


    // --------------------------------------
    // Handle unexpected errors
    // --------------------------------------

    catch (err) {

        console.log(err.message)

        // Handle invalid JSON received from client
        if (err instanceof SyntaxError) {
            res.writeHead(400)

            return res.end(JSON.stringify({
                msg: "Invalid JSON"
            }))
        }

        // Handle database or other server errors
        res.writeHead(500)

        res.end(JSON.stringify({
            msg: "Something went wrong"
        }))
    }
})


// ==========================================
// 6. CONNECT DATABASE AND START SERVER
// ==========================================

async function startServer() {

    // Connect to MongoDB before starting server
    collection = await connectDB()

    // Start HTTP server on port 3000
    server.listen(3000, () => {
        console.log("Server running at http://localhost:3000")
    })
}

// Execute startServer and handle connection errors
startServer().catch((err) => {
    console.log("Database connection failed:", err.message)
})
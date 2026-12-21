import React, { useState, useEffect } from "react"
import "./App.css"

function App() {

    // Backend API URL
    let API = "http://localhost:3000/tasks"

    // Store all tasks
    let [tasks, setTasks] = useState([])

    // Form input values
    let [taskName, setTaskName] = useState("")
    let [taskDescription, setTaskDescription] = useState("")
    let [taskStatus, setTaskStatus] = useState("Pending")

    // Store the ID of the task being edited
    let [editId, setEditId] = useState(null)

    // Store individual task details
    let [selectedTask, setSelectedTask] = useState(null)

    // Success or error message
    let [message, setMessage] = useState("")


    // ==========================================
    // GET ALL TASKS
    // ==========================================

    async function getTasks() {

        try {
            let response = await fetch(API)
            let data = await response.json()

            if (response.ok) {
                setTasks(data)
            }
            else {
                setMessage(data.msg)
            }
        }
        catch (err) {
            setMessage("Unable to fetch tasks")
        }
    }


    // Fetch tasks when the component loads
    useEffect(() => {
        getTasks()
    }, [])


    // ==========================================
    // GET ONE TASK
    // ==========================================

    async function viewTask(id) {

        try {
            let response = await fetch(`${API}/${id}`)
            let data = await response.json()

            if (response.ok) {
                setSelectedTask(data)
                setMessage("")
            }
            else {
                setMessage(data.msg)
            }
        }
        catch (err) {
            setMessage("Unable to fetch task")
        }
    }


    // ==========================================
    // CREATE TASK
    // ==========================================

    async function addTask() {

        let task = {
            taskName: taskName,
            taskDescription: taskDescription,
            taskStatus: taskStatus
        }

        try {
            let response = await fetch(API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(task)
            })

            let data = await response.json()

            setMessage(data.msg)

            if (response.ok) {
                clearForm()
                getTasks()
            }
        }
        catch (err) {
            setMessage("Unable to create task")
        }
    }


    // ==========================================
    // POPULATE FORM FOR EDITING
    // ==========================================

    function editTask(task) {

        setTaskName(task.taskName)
        setTaskDescription(task.taskDescription)
        setTaskStatus(task.taskStatus)

        setEditId(task._id)
        setMessage("")
    }


    // ==========================================
    // UPDATE TASK
    // ==========================================

    async function updateTask() {

        let task = {
            taskName: taskName,
            taskDescription: taskDescription,
            taskStatus: taskStatus
        }

        try {
            let response = await fetch(`${API}/${editId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(task)
            })

            let data = await response.json()

            setMessage(data.msg)

            if (response.ok) {

                // Refresh viewed task if it was updated
                if (selectedTask?._id === editId) {
                    setSelectedTask(null)
                }

                clearForm()
                getTasks()
            }
        }
        catch (err) {
            setMessage("Unable to update task")
        }
    }


    // ==========================================
    // DELETE TASK
    // ==========================================

    async function deleteTask(id) {

        // Ask for confirmation before deleting
        let confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        )

        if (!confirmDelete) {
            return
        }

        try {
            let response = await fetch(`${API}/${id}`, {
                method: "DELETE"
            })

            let data = await response.json()

            setMessage(data.msg)

            if (response.ok) {

                // Clear form if editing the deleted task
                if (editId === id) {
                    clearForm()
                }

                // Close details if viewing the deleted task
                if (selectedTask?._id === id) {
                    setSelectedTask(null)
                }

                getTasks()
            }
        }
        catch (err) {
            setMessage("Unable to delete task")
        }
    }


    // ==========================================
    // HANDLE FORM SUBMISSION
    // ==========================================

    function handleSubmit(e) {

        // Prevent page refresh
        e.preventDefault()

        if (taskName.trim() === "") {
            setMessage("Task name is required")
            return
        }

        // Decide whether to add or update
        if (editId) {
            updateTask()
        }
        else {
            addTask()
        }
    }


    // ==========================================
    // RESET FORM
    // ==========================================

    function clearForm() {

        setTaskName("")
        setTaskDescription("")
        setTaskStatus("Pending")
        setEditId(null)
    }


    // ==========================================
    // USER INTERFACE
    // ==========================================

    return (

        <div className="container">

            <h1>Todo Application</h1>

            <h2>{editId ? "Edit Task" : "Add Task"}</h2>

            {/* Task Form */}

            <form onSubmit={handleSubmit}>

                <label>Task Name</label>

                <input
                    type="text"
                    placeholder="Enter task name"
                    value={taskName}
                    maxLength={100}
                    required
                    onChange={(e) => setTaskName(e.target.value)}
                />

                <label>Task Description</label>

                <textarea
                    placeholder="Enter task description"
                    value={taskDescription}
                    maxLength={250}
                    onChange={(e) => setTaskDescription(e.target.value)}
                />

                <label>Task Status</label>

                <select
                    value={taskStatus}
                    onChange={(e) => setTaskStatus(e.target.value)}
                >
                    <option value="Pending">Pending</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                </select>

                <div>

                    <button type="submit">
                        {editId ? "Update Task" : "Add Task"}
                    </button>

                    {editId && (
                        <button
                            type="button"
                            onClick={clearForm}
                        >
                            Cancel
                        </button>
                    )}

                </div>

            </form>


            {/* Display response message */}

            {message && <p>{message}</p>}


            {/* Task List */}

            <h2>Task List</h2>

            <table>

                <thead>
                    <tr>
                        <th>Task Name</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {tasks.length === 0 && (
                        <tr>
                            <td colSpan="4">
                                No tasks available
                            </td>
                        </tr>
                    )}

                    {tasks.map((task) => (

                        <tr key={task._id}>

                            <td>{task.taskName}</td>

                            <td>{task.taskDescription}</td>

                            <td>{task.taskStatus}</td>

                            <td>

                                <button
                                    onClick={() => viewTask(task._id)}
                                >
                                    View
                                </button>

                                <button
                                    onClick={() => editTask(task)}
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => deleteTask(task._id)}
                                >
                                    Delete
                                </button>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>


            {/* Individual Task Details */}

            {selectedTask && (

                <div className="task-details">

                    <h2>Task Details</h2>

                    <p>
                        <strong>Name: </strong>
                        {selectedTask.taskName}
                    </p>

                    <p>
                        <strong>Description: </strong>
                        {selectedTask.taskDescription}
                    </p>

                    <p>
                        <strong>Status: </strong>
                        {selectedTask.taskStatus}
                    </p>

                    <button
                        onClick={() => setSelectedTask(null)}
                    >
                        Close
                    </button>

                </div>

            )}

        </div>
    )
}

export default App
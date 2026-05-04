import React from 'react'
import { useState } from 'react'
const Light = () => {
    const [mode, setMode] = useState("white")
    return (
        <div style={{ backgroundColor: mode === "white" ? "white" : "black", height: "100vh", color: mode == "white" ? "black" : "white" }}>
            <h1>Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque ducimus, maxime beatae dolor vel, minus voluptates error accusantium sunt a vitae animi sed quasi quo nisi autem quis consectetur possimus.</h1>
            <button onClick={() => setMode("white")}>Turn Light</button>
            <button onClick={() => setMode("black")}>Turn Dark</button>
        </div>
    )
}

export default Light
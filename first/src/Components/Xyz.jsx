import React from 'react'
import { useState } from 'react'

const Xyz = (b) => {
    const [mode, setMode] = useState("white");

    return (
        <div style={{backgroundColor:mode,height:'50vh'}}>
            <h2 style={{color:mode === "white" ? "black" : "white"}}>lorem      //usestate is the 1st hook
                
                klnhjvblb;bfbhf;gionubvnsjkdsljbvzxl;cb'
            </h2>
            <button onClick={() => setMode("black")}>Dark Mode</button>
            <button onClick={() => setMode("white")}>Light Mode</button>

        </div>
    )
}

export default Xyz
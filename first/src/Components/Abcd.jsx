import React from 'react'
import { useState } from 'react'
const Abcd = () => {
  const [color, setColor] = useState("red");
  return (
    <div style={{backgroundColor:color,height:'60vh'}}>
      <button onClick={() => setColor('green')}>green</button>
      <button onClick={() => setColor('yellow')}>yellow</button>
      <button onClick={() => setColor('blue')}>blue</button>
    </div>
  )
}

export default Abcd
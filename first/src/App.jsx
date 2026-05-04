import { useState } from 'react'
import './App.css'
import Abcd from "./Components/Abcd"
import Xyz from './Components/Xyz';
function App() {
  const a = "hello i am props data";
  const[number,setNumber] =useState(0);
  const increment =  () => {
    setNumber(number+1);
  }
  const decrement = () => {
    setNumber(number-1);     
  }
  return (
    <>
    <h1>{number}/</h1>
      <button onClick={increment}>incre</button>
      <button onClick={decrement}>decre</button>
      <h1>hello Simon</h1>
      <Abcd data = {a}/>
      <Xyz/>

    </>
  );
}
export default App;
// import React from 'react'
// import { useState } from 'react'

// const App = () => {
//   const [mode, setMode] = useState("white");

//   return (
//     <div style ={{backgroundColor: mode == "white" ? "white" : "black", height: "70vh" ,color: mode == "white" ? "black" : "white"}}>
//       <h1>Hello World</h1>
//       <button onClick={() => setMode("white")}>White</button>
//       <button onClick={() => setMode("black")}>Black</button>
//     </div>
//   )
// }
// import React from 'react'
// import { useEffect,useState } from 'react'
// const App = () => {
//   const [data, setdata] = useState([]);
//   const getData = async () => {
//     try {
//       const a = await fetch("https://dummyjson.com/products")
//       const b = await a.json();
//       console.log(b.products);
//       setdata(b.products);
//     } catch (error) {
//       console.log(error);
//     }
//   }
//   useEffect(() => {
//     getData();
//   }, []);
//   return (
//     <div>
//       <h1>Products</h1>
//       {data.map((item) => {
//         return (
//           <div key={item.id}>
//             <h2>{item.title}</h2>
//             <p>{item.description}</p>
//             <p>Price: ${item.price}</p>
//             <img src={item.thumbnail} alt={item.title} width="200" />
//           </div>
//         )
//       })}
//     </div>
//   )
// }
// export default App
// import React from 'react'
// // import Abcd from './Abcd';
// import { useEffect, useState } from 'react'
// const App = () => {
//   const [data, setdata] = useState([]);
//   const getData = async () => {
//     try {
//       const a = await fetch("https://dummyjson.com/recipes")
//       const b = await a.json();
//       console.log(b.recipes);
//       setdata(b.recipes);
//     } catch (error) {
//       console.log(error);
//     }
//   }

//   useEffect(() => {
//     getData();
//   }, []);

//   return (
//     <div>
//       {data.map((each) => {
//         return (
//           <div >
//             <h2>{each.name}</h2>
//             <img height={200} src={each.image} alt={each.name} width={200} />
//             <ul>
//               {each.ingredients.map((each) => (
//                 <li>{each}</li>

//               ))}
//             </ul>
//             <h3>Instructions:</h3>
//             <ol>
//               {each.instructions.map((each) => (
//                 <li>{each}</li>
//               ))}
//             </ol>
//           </div>
//         )
//       })}
//     </div>
//   );
// };
// export default App;
import {BrowserRouter, Routes, Route} from "react-router-dom"
import react from 'react'
import Home from "./Pages/Home"
import About from "./Pages/About"
import NotFound from "./Pages/NotFound" 

const App = () => {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route exact path="/home" element={<Home />} />
          <Route exact path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

      </BrowserRouter>
    </div>
  )
}

export default App
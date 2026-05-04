import React, { use } from 'react'
import { useState, useEffect } from 'react'
const Sub = () => {
    Const[data, setData] = useState([]);
    const getData = async () => {
        try {
            const a = await fetch("https://dummyjson.com/products");
            const b = await a.json();
            console.log(b.products);
            setData(b.products);
        } catch (error) {
            console.log(error);
        }
    }
    useEffect(() => {
        getData();
    }, []);
    return (
        <div>
            <div>{data.map((each) => (
                <div >
                    <img height={200} src={each.images[0]} />
                    <h3>{each.title}</h3>
                    <p>{each.description}</p>
                </div>
            ))}</div>
        </div>
    )
}

export default Sub
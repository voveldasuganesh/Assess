import React from 'react'
import Xyz from './Xyz'
const Props = ({ b }) => {
    return (
        <div>
            hello i am from abcd
            <h1>{b}</h1>
            <Xyz c={b} />
        </div>
    )
}

export default Props

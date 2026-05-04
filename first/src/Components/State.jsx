import React from "react";

const State = () => {
    let count = 0;

    console.log(count);
    count = count + 1;
    console.log(count);

    count = count + 1;
    console.log(count);

    return (
        <div>
            Check console output
        </div>
    );
};

export default State;
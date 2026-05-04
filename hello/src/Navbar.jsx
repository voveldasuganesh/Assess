import React from 'react'
import {link} from 'react-router-dom'

const Navbar = () => {
  return (
    <div>
        <button>
            <link to={"/home"}>Home</link>
        </button>
        <button>
            <link to={"/about"}>About</link>
        </button>
    </div>
  )
}

export default Navbar
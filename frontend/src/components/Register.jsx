import React, {useState} from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'


const Login = () => {
    const [Username, setUsername] = useState("");
    const [Password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleRegister = async ()=>{
        try{
            const res = await axios.post("https://qna-and-quizz-from-pdf.onrender.com/register", {
                username: Username,
                password: Password
            });
            localStorage.setItem('token', res.data.access_token);
            localStorage.setItem('username', res.data.username);
            navigate('/dashboard');
        } catch(err){
            console.log(err);
            alert(err.response.data.message);
        }
    }

  return (
    <>
        <div className="wrapper" class="flex flex-col items-center justify-center min-h-screen bg-gray-100">
        <div className="inputs" class="flex flex-col gap-4 justify-between bg-white p-6 rounded shadow-md min-h-[350px] min-w-[300px]">
            <h1 className="text-3xl font-bold mb-6 text-center">Register</h1>
            <input type="text" placeholder="Username" className="input-field" class="min-w-full bg-gray-100 p-2 rounded" onChange={(e) => {setUsername(e.target.value)}}/>
            <input type="password" placeholder="Password" className="input-field" class="min-w-full bg-gray-100 p-2 rounded" onChange={(e) => {setPassword(e.target.value)}}/>
            <button className="btn" class="cursor-pointer bg-blue-200 rounded p-1.5 text-2xl font-medium" onClick={handleRegister}>Register</button>
            <a class="text-sm text-blue-800 cursor-pointer" onClick={()=>{navigate('/')}}>Already have an account?</a>
        </div>
        </div>  
    </>
  )
}

export default Login
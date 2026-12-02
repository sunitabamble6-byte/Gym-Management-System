import { useContext, useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function TrainerProfile() {
    let { userData } = useContext(LoggedInUserContext)
    let [trainer, setTrainer] = useState(null)
    let [memberCount, setMemberCount] = useState(null)   // members assigned to this trainer
    let [file, setFile] = useState(null)
    let [preview, setPreview] = useState(null) 
    let { register, handleSubmit, reset, formState } = useForm()
    let errors = formState.errors
    

    useEffect(() => { getProfile(); getMemberCount() }, [])

    async function getProfile() {
        let response = await fetch("http://localhost:8080/api/v1/trainer/profile",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok) {
            setTrainer(responseObject.data)
            reset(responseObject.data)
        }
        else {
            setTrainer(false)
            toast.error(responseObject.message)
        }
    }

    async function getMemberCount() {
        let response = await fetch("http://localhost:8080/api/v1/trainer/members",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok) {
            setMemberCount(responseObject.data.length)
        }
    }
    function handleFile(e) {
    let f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))   // instant preview
}

async function uploadPhoto() {
    if (!file) return
    let formData = new FormData()
    formData.append("file", file)
    let response = await fetch("http://localhost:8080/api/v1/trainer/profile/photo",
        {
            method: "put",
            headers: { "Authorization": `Bearer ${userData.jwtToken}` },   // no Content-Type here
            body: formData
        })
    let responseObject = await response.json()
    if (response.ok) {
        setTrainer(prev => ({ ...prev, profileImage: responseObject.data }))
        setFile(null)
        setPreview(null)
        toast.success(responseObject.message)
    }
    else {
        toast.error(responseObject.message)
    }
}

    async function updateProfile(f) {
        let response = await fetch("http://localhost:8080/api/v1/trainer/profile",
            {
                method: "put",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${userData.jwtToken}` },
                body: JSON.stringify({
                    name: f.name, phone: f.phone || null, email: f.email,
                    age: f.age, experience: f.experience,   // empty number becomes null
                    specialization: f.specialization
                })
            })
        let responseObject = await response.json()
        if (response.ok) {
            toast.success(responseObject.message)
            setTrainer(responseObject.data)
            await uploadPhoto()
        }
        else {
            toast.error(responseObject.message)
        }
    }

    if (trainer === null) return <div className="container mt-4">Loading...</div>
    if (!trainer) return <div className="container mt-4">Profile not found.</div>

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">My Profile</h1>
            <div className="text-center mb-4">
                {(preview || trainer.profileImage) ? (
                   <img src={preview || `http://localhost:8080/uploads/${trainer.profileImage}`} alt="Profile"
                     className="rounded-circle border" width="130" height="130"
                     style={{ objectFit: "cover" }} />
                ) : (
                    <div className="rounded-circle bg-secondary text-white d-inline-flex align-items-center justify-content-center"
                         style={{ width: 130, height: 130, fontSize: 48 }}>
                        {trainer.name?.charAt(0).toUpperCase()}
                    </div>
                )}
                
                <input type="file" accept="image/*"
                    className="form-control mt-2 w-auto ms-auto me-auto"
                    onChange={handleFile} />
            </div>

            <form className="w-75 ms-auto me-auto" onSubmit={handleSubmit(updateProfile)}>
                <div className="row g-3">
                    <div className="col-md-6">
                        <label className="form-label">Name</label>
                        <input className="form-control" 
                        {...register("name", {
                            required: { value: true, message: "Name is required" },
                            minLength: { value: 2, message: "Min 2 characters" },
                            maxLength: { value: 30, message: "Max 30 characters" }
                        })} />
                        <div className="form-text text-danger">{errors.name?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Phone</label>
                        <input className="form-control"  
                        {...register("phone", {
                            pattern: { value: /^[0-9]{10}$/, message: "Phone must be 10 digits" }
                        })} />
                        <div className="form-text text-danger">{errors.phone?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Email</label>
                        <input className="form-control" 
                         {...register("email", {
                            required: { value: true, message: "Email is required" },
                            pattern: { value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, message: "Enter a valid email" }
                        })} />
                        <div className="form-text text-danger">{errors.email?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Age</label>
                        <input type="number" className="form-control" 
                        {...register("age", { valueAsNumber: true, min: { value: 18, message: "Age must be at least 18" } })} />
                        <div className="form-text text-danger">{errors.age?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Experience (years)</label>
                        <input type="number" className="form-control" 
                         {...register("experience", { valueAsNumber: true, min: { value: 0, message: "Cannot be negative" } })} />
                        <div className="form-text text-danger">{errors.experience?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Specialization</label>
                        <input className="form-control"  readOnly placeholder="e.g. Strength, Yoga, CrossFit" 
                        {...register("specialization")} />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Status</label>
                        <input className="form-control" value={trainer.status || "-"} disabled />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Salary</label>
                        <input type="number" className="form-control" value={trainer?.salary ?? ""} disabled />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Assigned Members</label>
                        <input className="form-control" value={memberCount === null ? "Loading..." : memberCount} disabled />
                    </div>
                </div>
                <button type="submit" className="btn btn-primary mt-4">Save changes</button>
            </form>
        </div>
    )
}


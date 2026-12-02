import { useContext, useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function MemberProfile() {
    let { userData } = useContext(LoggedInUserContext)
    let [member, setMember] = useState(null)
    let [membership, setMembership] = useState(null) // running membership (plan name + expiry date)
    let [file, setFile] = useState(null)
    let [preview, setPreview] = useState(null)
    let { register, handleSubmit, reset, formState } = useForm()
    let errors = formState.errors

    useEffect(() => { getProfile(); getMembership() }, [])

    async function getProfile() {
        let response = await fetch("http://localhost:8080/api/v1/member/profile",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok) {
            setMember(responseObject.data)
            reset(responseObject.data)
        }
        else {
            setMember(false)
            toast.error(responseObject.message)
        }
    }

    // running membership = ACTIVE and not expired, latest end date first
    async function getMembership() {
        let response = await fetch("http://localhost:8080/api/v1/member/membership",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok) {
            let today = new Date().toLocaleDateString("en-CA") // yyyy-mm-dd
            let running = responseObject.data
                .filter((m) => m.status == "ACTIVE" && m.endDate >= today)
                .sort((a, b) => (a.endDate < b.endDate ? 1 : -1))
            setMembership(running.length > 0 ? running[0] : false)
        }
        else {
            setMembership(false)
        }
    }

    function handleFile(e) {
    let f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
}

  async function uploadPhoto() {
    if (!file) return
    let formData = new FormData()
    formData.append("file", file)
    let response = await fetch("http://localhost:8080/api/v1/member/profile/photo",
        {
            method: "put",
            headers: { "Authorization": `Bearer ${userData.jwtToken}` },   // no Content-Type here
            body: formData
        })
    let responseObject = await response.json()
    if (response.ok) {
        setMember(prev => ({ ...prev, profileImage: responseObject.data }))
        setFile(null)
        setPreview(null)
        toast.success(responseObject.message)
    }
    else {
        toast.error(responseObject.message)
    }
}

    async function updateProfile(f) {
        let response = await fetch("http://localhost:8080/api/v1/member/profile",
            {
                method: "put",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${userData.jwtToken}` },
                body: JSON.stringify({
                    name: f.name, phone: f.phone, email: f.email, age: f.age, gender: f.gender || null,
                    address: f.address, weight: f.weight, height: f.height   // empty number becomes null
                })
            })
        let responseObject = await response.json()
        if (response.ok) {
            toast.success(responseObject.message)
            await uploadPhoto()
        }
        else {
            toast.error(responseObject.message)
        }
    }

    if (member === null) return <div className="container mt-4">Loading...</div>
    if (!member) return <div className="container mt-4">Profile not found.</div>

    return (
        <div className="container mt-2">
            <h1 className="text-center mb-2">My Profile</h1>
            <div className="text-center mb-3">
                {(preview || member.profileImage) ? (
                   <img src={preview || `http://localhost:8080/uploads/${member.profileImage}`} alt="Profile"
                     className="rounded-circle border" width="130" height="130"
                     style={{ objectFit: "cover" }} />
                ) : (
                    <div className="rounded-circle bg-secondary text-white d-inline-flex align-items-center justify-content-center"
                         style={{ width: 130, height: 130, fontSize: 48 }}>
                        {member.name?.charAt(0).toUpperCase()}
                    </div>
                )}
                
                <input type="file" accept="image/*"
                    className="form-control form-control-sm mt-2 w-auto ms-auto me-auto"
                    onChange={handleFile} />
            </div>
            
            <form className="w-75 ms-auto me-auto" onSubmit={handleSubmit(updateProfile)}>
                <div className="row g-2">
                    <div className="col-md-4">
                        <label className="form-label small mb-0">Name</label>
                        <input className="form-control form-control-sm"{...register("name", {
                            required: { value: true, message: "Name is required" },
                            minLength: { value: 2, message: "Min 2 characters" },
                            maxLength: { value: 30, message: "Max 30 characters" }
                        })} />
                        <div className="form-text text-danger">{errors.name?.message}</div>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small mb-0">Phone</label>
                        <input className="form-control form-control-sm"  {...register("phone", {
                            required: { value: true, message: "Phone is required" },
                            pattern: { value: /^[0-9]{10}$/, message: "Phone must be 10 digits" }
                        })} />
                        <div className="form-text text-danger">{errors.phone?.message}</div>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small mb-0">Age</label>
                        <input type="number" className="form-control form-control-sm" {...register("age", { valueAsNumber: true, min: { value: 1, message: "Must be positive" } })} />
                        <div className="form-text text-danger">{errors.age?.message}</div>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small mb-0">Gender</label>
                        <select className="form-select form-select-sm" {...register("gender")}>
                            <option value="">Select</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                     <div className="col-md-4">
                        <label className="form-label small mb-0">Weight (kg)</label>
                        <input type="number" className="form-control form-control-sm" value={member.weight ?? ""}  readOnly/>
                        <div className="form-text text-danger">{errors.weight?.message}</div>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small mb-0">Height (cm)</label>
                        <input type="number" step="any" className="form-control form-control-sm" value={member.height ?? ""}  readOnly/>
                        <div className="form-text text-danger">{errors.height?.message}</div>
                    </div> 
                    <div className="col-8">
                        <label className="form-label small mb-0">Address</label>
                        <input className="form-control form-control-sm" {...register("address")} />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small mb-0">Email</label>
                        <input className="form-control form-control-sm" {...register("email", {
                            required: { value: true, message: "Email is required" },
                            pattern: { value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, message: "Enter a valid email" }
                        })} />
                        <div className="form-text text-danger">{errors.email?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small mb-0">Joined</label>
                        <input className="form-control form-control-sm" value={member.joiningDate || "-"} disabled />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small mb-0">Status</label>
                        <input className="form-control form-control-sm" value={member.status || "-"} disabled />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small mb-0">Trainer</label>
                        <input className="form-control form-control-sm" value={member.trainer?.name || "Not assigned"} disabled />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small mb-0">Membership Plan</label>
                        <input className="form-control form-control-sm" value={membership === null ? "Loading..." : membership ? membership.plan?.planName : "No active plan"} disabled />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small mb-0">Membership Expiry Date</label>
                        <input className="form-control form-control-sm" value={membership ? membership.endDate : "-"} disabled />
                    </div>
                </div>
                <button type="submit" className="btn btn-primary mt-3">Save changes</button>
            </form>
        </div>
    )
}
import React, { useContext, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form';
import { LoggedInUserContext } from '../project_context/LoggedInUserContext';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function UpdateMember() {
    let { register, handleSubmit, formState } = useForm()
    let { userData } = useContext(LoggedInUserContext);
    let navigateTo = useNavigate()
    let urlParams = useParams()          
    let [member, setMember] = useState(null)
    let [trainers, setTrainers] = useState([])

    // get existing member details to display into form
    async function getMember() {
        let response = await fetch(`http://localhost:8080/api/v1/admin/members/${urlParams.id}`,
            {
                method: "get",
                headers: {
                    "Authorization": `Bearer ${userData.jwtToken}`
                }
            }
        )
        let responseObject = await response.json()
        console.log(responseObject);
        if (response.ok) {
            setMember(responseObject.data)
        } else {
            toast.error(responseObject.message)
        }
    }

    // all trainers for the "assign trainer" dropdown
    async function getTrainers() {
        let response = await fetch(`http://localhost:8080/api/v1/admin/trainers`,
            {
                method: "get",
                headers: {
                    "Authorization": `Bearer ${userData.jwtToken}`
                }
            }
        )
        let responseObject = await response.json()
        if (response.ok) {
            setTrainers(Array.isArray(responseObject.data) ? responseObject.data : [])
        } else {
            toast.error(responseObject.message)
        }
    }

    useEffect(() => { getMember(); getTrainers() }, [])

    // update existing member
    async function collectFormData(formData) {
        console.log("FORM DATA:", formData);

        // empty string -> null so Spring doesn't give 400
        let body = {
            name: formData.name,
            phone: formData.phone,
            email: formData.email,
            age: formData.age === "" ? null : Number(formData.age),
            gender: formData.gender === "" ? null : formData.gender,
            status: formData.status === "" ? null : formData.status,
            weight: formData.weight === "" ? null : Number(formData.weight),
            height: formData.height === "" ? null : Number(formData.height),
            address: formData.address,
            joiningDate: formData.joiningDate === "" ? null : formData.joiningDate,
            // empty -> no trainer
            trainer: formData.trainer === "" ? null : { id: Number(formData.trainer) }
        }

        let response = await fetch(`http://localhost:8080/api/v1/admin/members/${urlParams.id}`,
            {
                method: "put",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${userData.jwtToken}`
                },
                body: JSON.stringify(body)
            })
        let responseObject = await response.json()
        console.log(responseObject.data);
        if (response.ok) {
            toast.success(responseObject.message)
            navigateTo("/admin/manage-member")
        }
        else {
            toast.error(responseObject.message || "Can't update member")
        }
    }

    return (
        <div className='mt-4'>
            <h1 className='text-center mb-4'>Update Member</h1>
            {member && (
              <div className="text-center mb-4">
                 {member.profileImage ? (
                    <img src={`http://localhost:8080/uploads/${member.profileImage}`} alt={member.name}
                         className="rounded-circle border" width="110" height="110"
                         style={{ objectFit: "cover" }} />
                    ) : (
                       <div className="rounded-circle bg-secondary text-white d-inline-flex align-items-center justify-content-center"
                            style={{ width: 110, height: 110, fontSize: 40 }}>
                             {member.name?.charAt(0).toUpperCase()}
                       </div>
                    )}
                 </div>
        )}
            <div>
                {
                    member ? <form className='w-50 ms-auto me-auto' onSubmit={handleSubmit(collectFormData)}>

                        {/* name and phone */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <input type="text" className="form-control" placeholder='Name' defaultValue={member.name} disabled
                                    {...register("name",
                                        {
                                            required: { value: true, message: "Name is required" },
                                            minLength: { value: 3, message: "Min 3 characters" }
                                        })} />
                                <div className="form-text text-danger">{formState.errors?.name?.message}</div>
                            </div>
                            <div className='col-6'>
                                <input type="text" className="form-control" placeholder='Phone' defaultValue={member.phone} disabled
                                    {...register("phone",
                                        {
                                            required: { value: true, message: "Phone is required" },
                                            pattern: { value: /^[0-9]{10}$/, message: "Phone must be 10 digits" }
                                        })} />
                                <div className="form-text text-danger">{formState.errors?.phone?.message}</div>
                            </div>
                        </div>

                        {/* email and age */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <input type="email" className="form-control" placeholder='Email' defaultValue={member.email} disabled
                                    {...register("email")} />
                            </div>
                            <div className='col-6'>
                                <input type="number" className="form-control" placeholder='Age' defaultValue={member.age} disabled
                                    {...register("age",
                                        {
                                            required: { value: true, message: "Age is required" },
                                            min: { value: 10, message: "Min age is 10" },
                                            max: { value: 100, message: "Max age is 100" }
                                        })} />
                                <div className="form-text text-danger">{formState.errors?.age?.message}</div>
                            </div>
                        </div>

                        {/* gender and status */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <select className="form-select" defaultValue={member.gender ?? ""} disabled
                                    {...register("gender", { required: { value: true, message: "Gender is required" } })}>
                                    <option value="">Select Gender</option>
                                    <option value="MALE">Male</option>
                                    <option value="FEMALE">Female</option>
                                    <option value="OTHER">Other</option>
                                </select>
                                <div className="form-text text-danger">{formState.errors?.gender?.message}</div>
                            </div>
                            <div className='col-6'>
                                <select className="form-select" defaultValue={member.status ?? ""}
                                    {...register("status", { required: { value: true, message: "Status is required" } })}>
                                    <option value="">Select Status</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                                <div className="form-text text-danger">{formState.errors?.status?.message}</div>
                            </div>
                        </div>

                        {/* weight and height */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <input type="number" step="0.1" className="form-control" placeholder='Weight (kg)' defaultValue={member.weight}
                                    {...register("weight")} />
                            </div>
                            <div className='col-6'>
                                <input type="number" step="0.1" className="form-control" placeholder='Height (cm)' defaultValue={member.height}
                                    {...register("height")} />
                            </div>
                        </div>

                        {/* address */}
                        <div className="mb-3">
                            <input type="text" className="form-control" placeholder='Address' defaultValue={member.address} disabled
                                {...register("address")} />
                        </div>

                        {/* assign trainer */}
                        <div className="mb-3">
                            <select className="form-select" key={trainers.length} defaultValue={member.trainer?.id ?? ""}
                                {...register("trainer")}>
                                <option value="">No trainer assigned</option>
                                {
                                    trainers.map(t =>
                                        <option key={t.id} value={t.id}>{t.name} - {t.specialization}</option>
                                    )
                                }
                            </select>
                        </div>

                        {/* joining date */}
                        <div className="mb-3">
                            <input type="date" className="form-control"
                                defaultValue={member.joiningDate ? String(member.joiningDate).substring(0, 10) : ""}
                                {...register("joiningDate")} />
                        </div>

                        <button type="submit" className="btn btn-primary w-100">Update Member</button>
                    </form> : ""
                }
            </div>
        </div>
    )
}
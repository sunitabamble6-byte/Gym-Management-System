import React, { useContext, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form';
import { LoggedInUserContext } from '../project_context/LoggedInUserContext';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function UpdateTrainer() {
    let { register, handleSubmit, formState } = useForm()
    let { userData } = useContext(LoggedInUserContext);
    let navigateTo = useNavigate()
    let urlParams = useParams()          // { id: '304' }
    let [trainer, setTrainer] = useState(null)

    // get existing trainer details to display into form
    async function getTrainer() {
        let response = await fetch(`http://localhost:8080/api/v1/admin/trainers/${urlParams.id}`,
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        console.log(responseObject);
        if (response.ok) {
            setTrainer(responseObject.data)
        } else {
            toast.error(responseObject.message)
        }
    }

    useEffect(() => { getTrainer() }, [])

    // update existing trainer
    async function collectFormData(formData) {
        console.log("FORM DATA:", formData);

        // empty string -> null so Spring doesn't give 400
        let body = {
            name: formData.name,
            phone: formData.phone,
            email: formData.email,
            age: formData.age === "" ? null : Number(formData.age),
            experience: formData.experience === "" ? null : Number(formData.experience),
            specialization: formData.specialization === "" ? null : formData.specialization,
            salary: formData.salary === "" ? null : Number(formData.salary),
            status: formData.status === "" ? null : formData.status
        }

        let response = await fetch(`http://localhost:8080/api/v1/admin/trainers/${urlParams.id}`,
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
            navigateTo("/admin/manage-trainer")
        } else {
            toast.error(responseObject.message || "Can't update trainer")
        }
    }

    return (
        <div className='mt-4'>
            <h1 className='text-center mb-4'>Update Trainer</h1>
             {trainer && (
                <div className="text-center mb-4">
                    {trainer.profileImage ? (
                     <img src={`http://localhost:8080/uploads/${trainer.profileImage}`} alt={trainer.name}
                     className="rounded-circle border" width="110" height="110"
                     style={{ objectFit: "cover" }} />
                ) : (
                   <div className="rounded-circle bg-secondary text-white d-inline-flex align-items-center justify-content-center"
                    style={{ width: 110, height: 110, fontSize: 40 }}>
                    {trainer.name?.charAt(0).toUpperCase()}
                </div>
        )}
                </div>
        )}
            <div>
                {
                    trainer ? <form className='w-50 ms-auto me-auto' onSubmit={handleSubmit(collectFormData)}>

                        {/* name and phone */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <input type="text" className="form-control" placeholder='Trainer Name' defaultValue={trainer.name} disabled
                                    {...register("name", {
                                        required: { value: true, message: "Name is required" },
                                        minLength: { value: 3, message: "Min 3 characters" }
                                    })} />
                                <div className="form-text text-danger">{formState.errors?.name?.message}</div>
                            </div>
                            <div className='col-6'>
                                <input type="text" className="form-control" placeholder='Phone' defaultValue={trainer.phone} disabled
                                    {...register("phone", {
                                        required: { value: true, message: "Phone is required" },
                                        pattern: { value: /^[0-9]{10}$/, message: "Phone must be 10 digits" }
                                    })} />
                                <div className="form-text text-danger">{formState.errors?.phone?.message}</div>
                            </div>
                        </div>

                        {/* email and age */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <input type="email" className="form-control" placeholder='Email' defaultValue={trainer.email} disabled
                                    {...register("email")} />
                            </div>
                            <div className='col-6'>
                                <input type="number" className="form-control" placeholder='Age' defaultValue={trainer.age} disabled
                                    {...register("age", {
                                        required: { value: true, message: "Age is required" },
                                        min: { value: 18, message: "Min age is 18" },
                                        max: { value: 80, message: "Max age is 80" }
                                    })} />
                                <div className="form-text text-danger">{formState.errors?.age?.message}</div>
                            </div>
                        </div>

                        {/* experience and specialization */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <input type="number" className="form-control" placeholder='Experience (Years)' defaultValue={trainer.experience} disabled
                                    {...register("experience", {
                                        min: { value: 0, message: "Experience cannot be negative" }
                                    })} />
                                <div className="form-text text-danger">{formState.errors?.experience?.message}</div>
                            </div>
                            <div className='col-6'>
                                <input type="text" className="form-control" placeholder='Specialization' defaultValue={trainer.specialization} disabled
                                    {...register("specialization")} />
                            </div>
                        </div>

                        {/* salary and status */}
                        <div className="mb-3 row">
                            <div className='col-6'>
                                <input type="number" className="form-control" placeholder='Salary' defaultValue={trainer.salary}
                                    {...register("salary", {
                                        min: { value: 0, message: "Salary cannot be negative" }
                                    })} />
                                <div className="form-text text-danger">{formState.errors?.salary?.message}</div>
                            </div>
                            <div className='col-6'>
                                <select className="form-select" defaultValue={trainer.status ?? ""}
                                    {...register("status", { required: { value: true, message: "Status is required" } })}>
                                    <option value="">Select Status</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                                <div className="form-text text-danger">{formState.errors?.status?.message}</div>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary w-100">Update Trainer</button>
                    </form> : ""
                }
            </div>
        </div>
    )
}
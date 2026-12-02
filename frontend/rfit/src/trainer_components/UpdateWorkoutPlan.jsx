import { useContext, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function UpdateWorkoutPlan() {
    let { id } = useParams()
    let { register, handleSubmit, reset, getValues, formState } = useForm()
    let errors = formState.errors
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [workoutPlan, setWorkoutPlan] = useState(null)

    useEffect(() => { getWorkoutPlan() }, [])

    async function getWorkoutPlan()
    {
        let response = await fetch(`http://localhost:8080/api/v1/trainer/workout-plans/${id}`,
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setWorkoutPlan(responseObject.data)
            reset({ ...responseObject.data, goal: responseObject.data.goal ?? "", notes: responseObject.data.notes ?? "" })
        }
        else
        {
            setWorkoutPlan(false)
            toast.error(responseObject.message)
        }
    }

    async function collectFormData(formData)
    {
        let response = await fetch(`http://localhost:8080/api/v1/trainer/workout-plans/${id}`,
            {
                method: "put",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${userData.jwtToken}`
                },
                body: JSON.stringify({
                    planName: formData.planName,
                    goal: formData.goal || null,
                    exerciseName: formData.exerciseName,
                    dayOfWeek: formData.dayOfWeek,
                    sets: Number(formData.sets),
                    reps: Number(formData.reps),
                    startDate: formData.startDate,
                    endDate: formData.endDate,
                    notes: formData.notes || null
                })
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            navigateTo("/trainer/workout-plans")
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    if (workoutPlan === null) return <div className="container mt-4">Loading...</div>
    if (!workoutPlan) return <div className="container mt-4">Workout plan not found.</div>

    

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">Update Workout Plan</h1>
            <form className="w-75 ms-auto me-auto" onSubmit={handleSubmit(collectFormData)}>
                <div className="row g-3">
                    <div className="col-md-6">
                        <label className="form-label">Member</label>
                        <input className="form-control" value={workoutPlan.member?.name ?? ""} disabled />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Plan name</label>
                        <input className="form-control" {...register("planName", {
                            required: { value: true, message: "Plan name is required" }
                        })} />
                        <div className="form-text text-danger">{errors.planName?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Day</label>
                        <select className="form-select"
                            {...register("dayOfWeek", { required: { value: true, message: "Select a day" } })}>
                            <option value="">Select day</option>
                            <option value="MONDAY">Monday</option>
                            <option value="TUESDAY">Tuesday</option>
                            <option value="WEDNESDAY">Wednesday</option>
                            <option value="THURSDAY">Thursday</option>
                            <option value="FRIDAY">Friday</option>
                            <option value="SATURDAY">Saturday</option>
                            <option value="SUNDAY">Sunday</option>
                        </select>
                        <div className="form-text text-danger">{errors.dayOfWeek?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Exercise name</label>
                        <input className="form-control" {...register("exerciseName", {
                            required: { value: true, message: "Exercise name is required" }
                        })} />
                        <div className="form-text text-danger">{errors.exerciseName?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Sets</label>
                        <input type="number" className="form-control" {...register("sets", {
                            required: { value: true, message: "Sets is required" },
                            min: { value: 1, message: "Must be greater than 0" }
                        })} />
                        <div className="form-text text-danger">{errors.sets?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Reps</label>
                        <input type="number" className="form-control" {...register("reps", {
                            required: { value: true, message: "Reps is required" },
                            min: { value: 1, message: "Must be greater than 0" }
                        })} />
                        <div className="form-text text-danger">{errors.reps?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">Start date</label>
                        <input type="date" className="form-control" {...register("startDate", {
                            required: { value: true, message: "Start date is required" }
                        })} />
                        <div className="form-text text-danger">{errors.startDate?.message}</div>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label">End date</label>
                        <input type="date" className="form-control" {...register("endDate", {
                            required: { value: true, message: "End date is required" },
                            validate: (value) => value >= getValues("startDate") || "End date must be on or after start date"
                        })} />
                        <div className="form-text text-danger">{errors.endDate?.message}</div>
                    </div>
                    <div className="col-12">
                        <label className="form-label">Notes (optional)</label>
                        <textarea className="form-control" rows="2" maxLength="500" {...register("notes")} />
                    </div>
                </div>
                <button type="submit" className="btn btn-primary mt-4 me-2">Update</button>
                <button type="button" className="btn btn-secondary mt-4" onClick={() => navigateTo("/trainer/workout-plans")}>
                    Cancel
                </button>
            </form>
        </div>
    )
}
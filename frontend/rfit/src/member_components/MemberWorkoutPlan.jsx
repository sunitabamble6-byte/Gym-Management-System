import { useContext, useEffect, useState } from "react"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function MemberWorkoutPlan() {
  let { userData } = useContext(LoggedInUserContext)
    let [workoutPlans, setWorkoutPlans] = useState([])

    useEffect(() => { getMyWorkoutPlans() }, [])

    async function getMyWorkoutPlans()
    {
        let response = await fetch("http://localhost:8080/api/v1/member/workout-plans",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setWorkoutPlans(responseObject.data)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">My Workout Plans</h1>
            <div className="table-responsive">
                <table className="table table-bordered table-striped align-middle">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>Plan</th>
                            <th>Exercise</th>
                            <th>Day</th>
                            <th>Sets</th>
                            <th>Reps</th>
                            <th>Start date</th>
                            <th>End date</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            workoutPlans.length == 0 ?
                                <tr>
                                    <td colSpan="8" className="text-center">No workout plans assigned yet</td>
                                </tr>
                                :
                                workoutPlans.map((w) =>
                                    <tr key={w.id}>
                                        <td>{w.planName}</td>
                                        <td>{w.exerciseName}</td>
                                        <td>{w.dayOfWeek}</td>
                                        <td>{w.sets}</td>
                                        <td>{w.reps}</td>
                                        <td>{w.startDate}</td>
                                        <td>{w.endDate}</td>
                                        <td>{w.notes}</td>
                                    </tr>
                                )
                        }
                    </tbody>
                </table>
            </div>
        </div>
    )
}

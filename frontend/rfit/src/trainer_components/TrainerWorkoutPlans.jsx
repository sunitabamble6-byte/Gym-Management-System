import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"

export default function TrainerWorkoutPlans() {
    let { userData } = useContext(LoggedInUserContext)
    let navigateTo = useNavigate()

    let [workoutPlans, setWorkoutPlans] = useState([])
    let [allWorkoutPlans, setAllWorkoutPlans] = useState([]) // only for stat cards
    let [members, setMembers] = useState([])                 // for member filter

    //filter logic
    let [search, setSearch] = useState(null)
    let [memberId, setMemberId] = useState(null)
    let [day, setDay] = useState(null)
    let [sortDirection, setSortDirection] = useState(null) // asc / desc

    useEffect(() => { filterWorkoutPlans(search, memberId, day,  sortDirection) },
        [search, memberId, day, sortDirection])

    useEffect(() => { getAllWorkoutPlans(); getMyMembers() }, [])

    // all plans (for Total / Plans / Members cards)
    async function getAllWorkoutPlans()
    {
        let response = await fetch("http://localhost:8080/api/v1/trainer/workout-plans",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setAllWorkoutPlans(responseObject.data)
        }
    }

    async function getMyMembers()
    {
        let response = await fetch("http://localhost:8080/api/v1/trainer/members",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setMembers(responseObject.data)
        }
    }

    // filtered plans (for table)
    // async function filterWorkoutPlans(search, memberId, day, sortDirection)
    // {
    //     let BaseURL = "http://localhost:8080/api/v1/trainer/workout-plans"
    //     let urlParams = new URLSearchParams()

    //     if (search)
    //     {
    //         urlParams.append("search", search)
    //     }
    //     if (memberId && memberId != "all")
    //     {
    //         urlParams.append("memberId", memberId)
    //     }
    //     if (day && day != "all")
    //     {
    //         urlParams.append("day", day)
    //     }
        
    //     if (sortDirection && sortDirection != "all")
    //     {
    //         urlParams.append("sortDirection", sortDirection)
    //     }

    //     let response = await fetch(BaseURL + urlParams.toString(),
    //         {
    //             method: "get",
    //             headers: { "Authorization": `Bearer ${userData.jwtToken}` }
    //         })
    //     let responseObject = await response.json()
    //     if (response.ok)
    //     {
    //         setWorkoutPlans(responseObject.data)
    //     }
    //     else
    //     {
    //         toast.error(responseObject.message)
    //     }
    // }
    async function filterWorkoutPlans(search, memberId, day, sortDirection)
{
    let BaseURL = "http://localhost:8080/api/v1/trainer/workout-plans"
    let urlParams = new URLSearchParams()

    if (search)
    {
        urlParams.append("search", search)
    }
    if (memberId && memberId != "all")
    {
        urlParams.append("memberId", memberId)
    }
    if (day && day != "all")
    {
        urlParams.append("day", day)
    }
    if (sortDirection && sortDirection != "all")
    {
        urlParams.append("sortDirection", sortDirection)
    }

    let response = await fetch(BaseURL + "?" + urlParams.toString(),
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

    async function deleteWorkoutPlan(id)
    {
        if (!window.confirm("Delete this workout plan?"))
        {
            return
        }
        let response = await fetch(`http://localhost:8080/api/v1/trainer/workout-plans/${id}`,
            {
                method: "delete",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            toast.success(responseObject.message)
            getAllWorkoutPlans()
            filterWorkoutPlans(search, memberId, day, sortDirection)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    let totalCount = allWorkoutPlans.length
    let planCount = new Set(allWorkoutPlans.map((w) => `${w.memberId}-${w.planName}`)).size
    let memberCount = new Set(allWorkoutPlans.map((w) => w.memberId)).size

    function getMemberName(w)
   {
    if (w.memberName) return w.memberName
    if (w.member?.name) return w.member.name
    let m = members.find((m) => m.id == (w.memberId ?? w.member?.id))
    return m ? m.name : "-"
}

function clearFilters() {
    setSearch("")
    setMemberId("all")
    setDay("all")
    setSortDirection("all")
}

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">Workout Plans</h1>

            {/* workout plan stat cards */}
            <div className='row w-75 ms-auto me-auto mb-4 text-center'>
                <div className='col-4'>
                    <div className='card bg-primary text-light p-3'>
                        <h6>Total Exercises</h6>
                        <h3>{totalCount}</h3>
                    </div>
                </div>
                <div className='col-4'>
                    <div className='card bg-success text-light p-3'>
                        <h6>Plans</h6>
                        <h3>{planCount}</h3>
                    </div>
                </div>
                <div className='col-4'>
                    <div className='card bg-info p-3'>
                        <h6>Members covered</h6>
                        <h3>{memberCount}</h3>
                    </div>
                </div>
            </div>

            {/* search / filter / sort */}
            <div className="row g-2 mb-4">
                <div className="col-md-3">
                    <input type="text" className="form-control" placeholder="Search member or plan name"
                        onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setMemberId(e.target.value)}>
                        <option value="all">All members</option>
                        {
                            members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)
                        }
                    </select>
                </div>
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setDay(e.target.value)}>
                        <option value="all">All days</option>
                        <option value="MONDAY">Monday</option>
                        <option value="TUESDAY">Tuesday</option>
                        <option value="WEDNESDAY">Wednesday</option>
                        <option value="THURSDAY">Thursday</option>
                        <option value="FRIDAY">Friday</option>
                        <option value="SATURDAY">Saturday</option>
                        <option value="SUNDAY">Sunday</option>
                    </select>
                </div>
                
                <div className="col-md-2">
                    <select className="form-select" onChange={(e) => setSortDirection(e.target.value)}>
                        <option value="all">Sort by created</option>
                        <option value="desc">New to old</option>
                        <option value="asc">Old to new</option>
                    </select>
                </div>
                <div className="col-md-1 d-grid">
                    <button className="btn btn-outline-secondary" onClick={clearFilters}>
                       Clear
                    </button>
                </div>
                <div className="col-md-2 ">
                <button className="btn btn-primary" onClick={() => navigateTo("/trainer/add-workout-plan")}>
                    + Set workout plan
                </button>
            </div>
            </div>

            {/* table */}
            <div className="table-responsive">
                <table className="table table-bordered table-striped align-middle">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                            <th>Member</th>
                            <th>Plan</th>
                            <th>Exercise</th>
                            <th>Day</th>
                            <th>Sets</th>
                            <th>Reps</th>
                            <th>Start date</th>
                            <th>End date</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                        workoutPlans.length == 0 ?
                         <tr>
                            <td colSpan="9" className="text-center">No workout plans found</td>
                        </tr> : workoutPlans.map((w) =>
                        <tr key={w.id}>
                             <td>{getMemberName(w)}</td>
                             <td>{w.planName}</td>
                             <td>{w.exerciseName}</td>
                             <td>{w.dayOfWeek}</td>
                             <td>{w.sets}</td>
                             <td>{w.reps}</td>
                             <td>{w.startDate}</td>
                            <td>{w.endDate}</td>
                        <td>
                        <button className="btn btn-sm btn-warning me-2"
                            onClick={() => navigateTo(`/trainer/update-workout-plan/${w.id}`)}>Update</button>
                        <button className="btn btn-sm btn-danger"
                            onClick={() => deleteWorkoutPlan(w.id)}>Delete</button>
                    </td>
                </tr>
            )
    }
    </tbody>
                </table>
            </div>
        </div>
    )
}
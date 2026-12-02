import { useContext, useEffect, useState } from "react"
import { toast } from "react-toastify"
import { LoggedInUserContext } from "../project_context/LoggedInUserContext"


export default function MemberMembership() {
  let { userData } = useContext(LoggedInUserContext)
    let [memberships, setMemberships] = useState([])

    useEffect(() => { getMyMemberships() }, [])

    async function getMyMemberships()
    {
        let response = await fetch("http://localhost:8080/api/v1/member/my-membership",
            {
                method: "get",
                headers: { "Authorization": `Bearer ${userData.jwtToken}` }
            })
        let responseObject = await response.json()
        if (response.ok)
        {
            setMemberships(responseObject.data)
        }
        else
        {
            toast.error(responseObject.message)
        }
    }

    return (
        <div className="container mt-4">
            <h1 className="text-center mb-4">My Membership</h1>
            <div className="table-responsive">
                <table className="table table-bordered table-striped align-middle">
                    <thead className="table-dark" style={{ "--bs-table-bg": "#16244F" }}>
                        <tr>
                           <th>Plan</th>
                           <th>Duration (months)</th>
                           <th>Fees</th>
                           <th>Start date</th>
                           <th>End date</th>
                           <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            memberships.length == 0 ?
                                <tr>
                                    <td colSpan="6" className="text-center">No membership found</td>
                                </tr>
                                :
                                memberships.map((m) =>
                                    <tr key={m.id}>
                                        <td>{m.plan?.planName}</td>
                                        <td>{m.plan?.durationMonths}</td>
                                        <td>₹{m.plan?.fees}</td>
                                        <td>{m.startDate}</td>
                                        <td>{m.endDate}</td>
                                        <td>{m.status}</td>      
                                    </tr>
                                )
                        }
                    </tbody>
                </table>
            </div>
        </div>
    )
}

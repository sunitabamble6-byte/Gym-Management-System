import React from 'react'
import MemberNavbar from './MemberNavbar'
import { Outlet } from 'react-router-dom'

export default function MemberDashboard() {
  return (
    <div>
      <MemberNavbar/>
      <Outlet/>
    </div>
  )
}

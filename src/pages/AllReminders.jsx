import React, { useEffect, useState } from 'react'
import {
    Button,
    Dialog,
    DialogBody,
    DialogFooter,
    Typography,
} from "@material-tailwind/react";
import { BiPlus } from 'react-icons/bi';
import axios from 'axios';
import baseURL from '../api/baseURL';
import { SingleProject } from '../components/Home/SingleProject';

const AllReminders = () => {
    const [isLoading, setIsLoading] = useState(true)
    const [months, setMonths] = useState([])


    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true)
                const res = await baseURL.get('reminders/months')
                setMonths(res.data)
            } catch (err) {
                console.log(err)
            } finally {
                setIsLoading(false)
            }
        }
        fetchData()
    }, [])

    const addReminder = () => {

    }

    // Helper function to group projects by year
    const groupReminderByYear = (projects) => {
        return projects.reduce((acc, project) => {
            const year = new Date(project.createdAt).getFullYear(); // Extract year from createdAt
            if (!acc[year]) acc[year] = []; // Initialize an array for the year if not present
            acc[year].push(project); // Add the project to the corresponding year group
            return acc;
        }, {});
    };

    const reminderByYear = groupReminderByYear(months);
    return (
        <div className="mt-20 mr-1 mb-1 p-5 w-full h-[calc(100vh-5.75rem)] overflow-y-hidden">
            <div className="overflow-y-hidden">
                {/* Dashboard Content */}
                <div className="text-white">
                    <h1 className="text-2xl font-bold">Dashboard</h1>
                    <p>Welcome to your dashboard!</p>
                </div>
                <div className="mt-2 flex gap-2 h-8">
                    <Button
                        onClick={addReminder}
                        className="capitalize flex items-center gap-1 transition py-1 px-2 rounded outline-none"
                    >
                        <p className="hidden md:block">Add Project</p>
                        <BiPlus className="w-4 h-4" />
                    </Button>
                </div>
            </div>
            {/* Projects Table */}
            <div className="my-2 overflow-hidden  projectscl ">
                <div className="pb-3   gap-4">
                    {Object.keys(reminderByYear)
                        .sort((a, b) => b - a) // Sort years in descending order
                        .map((year) => (
                            <div key={year} className="relative ">
                                {/* Year Heading */}
                                <h2 className="text-2xl font-semibold my-4 z-50  text-white  ">
                                    {year}
                                </h2>
                                <hr className="absolute -z-10 w-full top-3.5 border-gray-300 border-[1px] mb-4 left-14" />
                                <div className="pb-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {reminderByYear[year].map((months) => (
                                        <SingleProject
                                            key={months._id}
                                            project={months}
                                            // projectUpdationHandler={projectUpdationHandler}
                                            navigatePath="/reminders"
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                </div>
            </div>


        </div>
    )
}

export default AllReminders

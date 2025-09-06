import DashboardHeader from "../components/DashboardHeader.tsx";
import StateCard from "../components/StateCard.tsx";
import EventsOverview from "../components/EventsOverview.tsx";
import UpcomingScheduleCard from "../components/UpcomingSheduleCard.tsx";
import PatientsOverview from "../components/PatientsOverview.tsx";
import {useEffect, useState} from "react";
import {type AppoinmentsStatistic, getAllStat} from "../service/appoinmentsStatService.tsx";

const Dashboard = () => {

    const [stat, setStat] = useState<AppoinmentsStatistic | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const response = await getAllStat();
                if (response.success) {
                    setStat(response.data); // Get the first (or only) stat object
                }
            } catch (error) {
                console.error("Failed to load appointments stats:", error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);



    return (
        <div className="flex flex-col space-y-2">
            {/* Header */}
            <DashboardHeader/>

            {/* Row 1: Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-1">
                <StateCard
                    icon="groups"
                    label="Total Appointments"
                    value={stat?.total || 0}
                    loading={loading}
                />
                <StateCard
                    icon="event"
                    label="Pending"
                    value={stat?.upcomingCount || 0}
                    loading={loading}
                />
                <StateCard
                    icon="event_available"
                    label="Completed"
                    value={stat?.completed || 0}
                    loading={loading}
                />
                <StateCard
                    icon="admin_meds"
                    label="Active Doctors"
                    value={stat?.activeDoctors || 0}
                    loading={loading}
                />
            </div>


            <div className="flex flex-col lg:flex-row gap-4 p-1">
                <div className="flex-1 lg:basis-3/4 flex flex-col border rounded-sm">
                    <EventsOverview/>
                </div>

                <div className=" bg-red-500 flex-1 lg:basis-1/4 flex flex-col overflow-y-auto  rounded-sm">
                    <UpcomingScheduleCard/>
                </div>
            </div>

            <div className="p-1 mt-[-20px]">
                <PatientsOverview/>
            </div>
        </div>
    );
};

export default Dashboard;

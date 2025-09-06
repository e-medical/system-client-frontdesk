import { useState, useEffect } from "react";
import { type Doctor, getAllDoctors } from "../service/doctorService.tsx";
import { getUpcomingAppointmentsData, type UpcomingAppointmentData } from "../service/getUpcomingAppointments.tsx";

// --- Child Component for displaying an active appointment ---
const ScheduleCard = ({ appointment }: { appointment: UpcomingAppointmentData }) => {
    const [isOpen, setIsOpen] = useState(true);
    const toggleDetails = () => setIsOpen(prev => !prev);
    const [action, setAction] = useState("");

    // Format the appointment duration
    const formatDuration = (time: string, duration: number) => {
        const startTime = time;
        const [hours, minutes] = time.split(':').map(Number);
        const endHours = Math.floor((hours * 60 + minutes + duration) / 60);
        const endMinutes = (hours * 60 + minutes + duration) % 60;
        const endTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
        return `${startTime} - ${endTime}`;
    };

    return (
        <div className="rounded-sm bg-white p-2 w-full ml-[-12px] mb-2 relative shadow-md border border-gray-100">
            <div className="flex items-center mb-4">
                <div className="flex-1 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    <span className="text-blue-500 text-[13px] font-medium">{appointment.appointmentTime}</span>
                    <span className="text-blue-500 text-[13px] font-medium">CN{appointment.channelNo.toString().padStart(3, '0')}</span>
                </div>
                <button
                    onClick={toggleDetails}
                    className="text-blue-500 transition-transform duration-300 ease-in-out"
                >
                    <span className="material-symbols-outlined text-[16px]">
                        {isOpen ? "expand_less" : "expand_more"}
                    </span>
                </button>
            </div>

            {isOpen && (
                <>
                    <div className="space-y-2 w-full text-gray-700">
                        <div className="flex">
                            <span className="w-auto text-[10px] font-medium mr-2">Patient Name</span>
                            <span className="text-[9px]">{appointment.patientName}</span>
                        </div>
                        <div className="flex">
                            <span className="w-auto text-[10px] font-medium mr-2">Time</span>
                            <span className="text-[9px]">{formatDuration(appointment.appointmentTime, appointment.duration)}</span>
                        </div>
                        <div className="flex">
                            <span className="w-auto font-medium text-[10px] mr-2">Doctor</span>
                            <span className="text-[9px]">Dr. {appointment.doctorName}</span>
                        </div>
                        <div className="flex">
                            <span className="w-auto font-medium text-[10px] mr-2">Doctor Category</span>
                            <span className="text-[9px]">{appointment.doctorSpecialty}</span>
                        </div>
                        <div className="flex">
                            <span className="w-auto font-medium text-[10px] mr-2">Status</span>
                            <span className="text-[9px]">{appointment.status}</span>
                        </div>
                        <div className="flex">
                            <span className="w-auto font-medium text-[10px] mr-2">Channel Fee</span>
                            <span className="text-[9px]">LKR {appointment.channelFee}</span>
                        </div>
                    </div>
                    <div className="flex justify-end mt-4 pt-2 border-t">
                        <select
                            value={action}
                            onChange={(e) => setAction(e.target.value)}
                            className="text-[11px] border border-secondary text-secondary rounded px-2 py-1"
                        >
                            <option value="">Select Action</option>
                            <option value="cancel">Cancel</option>
                            <option value="postpone">Postpone</option>
                        </select>
                    </div>
                </>
            )}
        </div>
    );
};

// --- Main Component ---
const UpcomingScheduleCard = () => {
    // State to hold the list of all doctors fetched from the API
    const [allDoctors, setAllDoctors] = useState<Doctor[]>([]);
    // State to hold the single doctor selected by the user
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    // State to hold upcoming appointments
    const [upcomingAppointments, setUpcomingAppointments] = useState<UpcomingAppointmentData[]>([]);
    // State for loading
    const [isLoadingAppointments, setIsLoadingAppointments] = useState(false);
    // State for selected date
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    // State for the search functionality
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<Doctor[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    // Effect to fetch all doctors when the component mounts
    useEffect(() => {
        getAllDoctors()
            .then((res) => setAllDoctors(res.data || []))
            .catch((err) => console.error("Failed to load doctors:", err));
    }, []);

    // Effect to fetch upcoming appointments when doctor or date changes
    useEffect(() => {
        if (selectedDoctor && selectedDate) {
            setIsLoadingAppointments(true);
            getUpcomingAppointmentsData({
                doctorId: selectedDoctor.propertyId,
                date: selectedDate
            })
                .then((appointments) => {
                    setUpcomingAppointments(appointments);
                })
                .catch((err) => {
                    console.error("Failed to load appointments:", err);
                    setUpcomingAppointments([]);
                })
                .finally(() => {
                    setIsLoadingAppointments(false);
                });
        } else {
            setUpcomingAppointments([]);
        }
    }, [selectedDoctor, selectedDate]);

    // This effect handles the search logic automatically when the user types.
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);

        // Debounce mechanism: Wait for 300ms after the user stops typing.
        const debounceTimer = setTimeout(() => {
            const filteredDoctors = allDoctors.filter(doc =>
                doc.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) &&
                doc.propertyId !== selectedDoctor?.propertyId // Exclude the currently selected doctor
            );
            setSearchResults(filteredDoctors);
            setIsSearching(false);
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [searchQuery, allDoctors, selectedDoctor]);

    // Function to handle selecting a doctor from the search results
    const handleSelectDoctor = (doctor: Doctor) => {
        setSelectedDoctor(doctor); // Set the selected doctor, replacing any previous one
        setSearchQuery(""); // Clear the search input
        setSearchResults([]); // Clear the search results
    };

    // Function to handle removing the selected doctor tag
    const handleRemoveDoctor = () => {
        setSelectedDoctor(null);
        setUpcomingAppointments([]);
    };

    // Function to group appointments by hour
    const groupAppointmentsByHour = (appointments: UpcomingAppointmentData[]) => {
        const grouped: { [key: string]: UpcomingAppointmentData[] } = {};

        appointments.forEach(appointment => {
            const hour = appointment.appointmentTime.split(':')[0] + ':00';
            if (!grouped[hour]) {
                grouped[hour] = [];
            }
            grouped[hour].push(appointment);
        });

        return grouped;
    };

    // Get grouped appointments
    const groupedAppointments = groupAppointmentsByHour(upcomingAppointments);
    const timeSlots = Object.keys(groupedAppointments).sort();

    return (
        <div className="p-4 w-full h-full bg-white rounded-sm border shadow-sm flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-start mb-4 flex-wrap">
                <h2 className="text-[20px] text-black font-semibold mb-2">Upcoming schedule</h2>
                <div className="flex gap-2">
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="border px-3 py-2 rounded-md text-[14px] text-gray-600"
                    />
                    <button className="flex items-center border px-3.5 py-2.5 rounded-md text-[14px] text-gray-600 hover:bg-gray-100">
                        <span className="material-symbols-outlined text-[16px] mr-1">calendar_month</span>
                        Daily
                        <span className="material-symbols-outlined font-thin text-[16px] ml-1">keyboard_arrow_down</span>
                    </button>
                </div>
            </div>

            {/* Doctor Search Section */}
            <div className="mb-4 p-3 border rounded-md bg-gray-50">
                <label htmlFor="doctor-search" className="block text-sm font-medium text-gray-700 mb-1">Search & Select a Doctor</label>
                <div className="relative">
                    <input
                        id="doctor-search"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Enter doctor's name to add..."
                        className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    {/* Search Results Dropdown */}
                    {(isSearching || searchResults.length > 0) && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                            {isSearching ? (
                                <p className="p-2 text-gray-500">Searching...</p>
                            ) : (
                                searchResults.map(doctor => (
                                    <div
                                        key={doctor.propertyId}
                                        onClick={() => handleSelectDoctor(doctor)}
                                        className="p-2 hover:bg-blue-100 cursor-pointer"
                                    >
                                        <p className="font-semibold">Dr. {doctor.doctorName}</p>
                                        <p className="text-xs text-gray-500">{doctor.specialization}</p>
                                        <p className="text-xs text-gray-500">{doctor.contactNumber}</p>
                                    </div>
                                ))
                            )}
                            {searchResults.length === 0 && !isSearching && (
                                <p className="p-2 text-gray-500">No results found.</p>
                            )}
                        </div>
                    )}
                </div>
                {/* Selected Doctor Tag */}
                <div className="mt-2 flex flex-wrap gap-2 min-h-[34px]">
                    {selectedDoctor && (
                        <div className="flex items-center bg-blue-100 text-blue-800 text-sm font-semibold px-2.5 py-1 rounded-full">
                            Dr. {selectedDoctor.doctorName} - {selectedDoctor.specialization}
                            <button onClick={handleRemoveDoctor} className="ml-2 text-blue-600 hover:text-blue-800">
                                <span className="material-symbols-outlined mt-1.5 text-[16px]">close</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Scrollable content with hidden scrollbar */}
            <div className="relative overflow-y-auto pr-1 flex-1 scrollbar-hide">
                <style>
                    {`
                      .scrollbar-hide::-webkit-scrollbar { display: none; }
                      .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                    `}
                </style>

                {!selectedDoctor ? (
                    <div className="flex items-center justify-center h-32 text-gray-500">
                        <p>Please select a doctor to view upcoming appointments</p>
                    </div>
                ) : isLoadingAppointments ? (
                    <div className="flex items-center justify-center h-32 text-gray-500">
                        <p>Loading appointments...</p>
                    </div>
                ) : upcomingAppointments.length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-gray-500">
                        <p>No upcoming appointments found for the selected date</p>
                    </div>
                ) : (
                    <>
                        <div className="absolute left-16 top-0 bottom-3 w-px bg-gray-200"></div>
                        {timeSlots.map((timeSlot, i) => (
                            <div key={i} className="mb-6 relative">
                                <div className="flex mb-4">
                                    <div className="text-gray-500 text-[12px] w-12 text-right mt-[-3px] mr-5">{timeSlot}</div>
                                    <div className="w-2 h-2 rounded-full bg-gray-300 absolute left-16 transform -translate-x-1"></div>
                                </div>
                                <div className="pl-16">
                                    {groupedAppointments[timeSlot].map((appointment) => (
                                        <div key={appointment._id} className="relative mb-3">
                                            <div className="absolute left-4 top-1.5 w-1 h-1 rounded-full bg-green-500"></div>
                                            <div className="ml-6">
                                                <ScheduleCard appointment={appointment} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
};

export default UpcomingScheduleCard;

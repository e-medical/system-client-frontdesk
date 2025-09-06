import React from 'react';

// The interface is updated to mark props as potentially optional.
// This more accurately reflects real-world API data which might have missing fields.
interface EventCardProps {
    date?: string | null;
    title?: string | null;
    department?: string | null;
    time?: string | null;
    description?: string | null;
}

const EventCard: React.FC<EventCardProps> = ({
                                                 date,
                                                 title,
                                                 department,
                                                 time,
                                                 description
                                             }) => {

    const displayDate = date || 'N/A';
    const displayTitle = title || 'No Title';
    const displayDepartment = department || 'N/A';
    const displayTime = time || 'N/A';
    const displayDescription = description || 'No description available.';

    return (
        <div className="bg-[#f1f9ff] rounded-sm p-3 w-full h-full flex flex-col">
            <h3 className="text-[14px] font-bold text-secondary mb-1">{displayTitle}</h3>
            <p className="text-[12px] text-gray-600"><strong>Date:</strong> {displayDate}</p>
            <p className="text-[12px] text-gray-600"><strong>Department:</strong> {displayDepartment}</p>
            <p className="text-[12px] text-gray-600"><strong>Time:</strong> {displayTime}</p>
            <p className="text-[12px] text-gray-600 mt-2 flex-grow"><strong>Description:</strong> {displayDescription}</p>
        </div>
    );
};

export default EventCard;

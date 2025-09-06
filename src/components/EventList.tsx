import { useState, useEffect } from 'react';
import { getAllEvents, type EventData} from '../service/EventService.tsx';
import EventCard from './EventCard';


const EventCardSkeleton = () => (
    <div className="bg-cyan-100 rounded-sm p-3 w-full h-full animate-pulse">
        <div className="h-4 bg-secondary/20 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-secondary/10 rounded w-1/2 mb-1"></div>
        <div className="h-3 bg-secondary/10  rounded w-1/2 mb-1"></div>
        <div className="h-3 bg-secondary/10  rounded w-1/2 mb-3"></div>
        <div className="h-8 bg-secondary/10  rounded w-full"></div>
    </div>
);

const EventList = () => {
    const [events, setEvents] = useState<EventData[]>([]);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const response = await getAllEvents();
                if (response.success) {
                    setLoading(false);
                    setEvents(response.data);
                }
            } catch (error) {
                console.error("Failed to load appointments:", error);
            }
        };
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <EventCardSkeleton key={i} />
                ))}
            </div>
        );
    }
    if (events.length === 0) {
        return (
            <div className="text-center py-10 px-4 bg-gray-50 border rounded-lg">
                <h3 className="text-xl font-bold text-gray-700">No Events Available</h3>
                <p className="text-gray-500 mt-2">Please check back later or adjust filters.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {events.map((event) => (
                <EventCard
                    key={event.id}
                    date={event.date}
                    title={event.title}
                    department={event.department}
                    time={event.time || event.startTime}
                    description={event.description}
                />
            ))}
        </div>
    );
};

export default EventList;

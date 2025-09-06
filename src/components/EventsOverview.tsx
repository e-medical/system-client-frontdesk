import EventList from './EventList';

const EventsOverview = () => {
    return (
        <div className="relative p-3 sm:p-4 md:p-6 xl:p-8 bg-white rounded-md shadow-sm w-full max-w-full">
            {/* Top-right button */}
            <div className="absolute top-2 right-2">
                <button className="flex items-center border px-3.5 py-2 rounded-md text-sm text-gray-600 hover:bg-gray-100">
                    <span className="material-symbols-outlined text-[18px] mr-1">calendar_month</span>
                    Weekly
                    <span className="material-symbols-outlined text-[18px] ml-1">keyboard_arrow_down</span>
                </button>
            </div>

            {/* Title + Scrollable List */}
            <div className="pr-3 sm:pr-4 md:pr-8">
                <h2 className="text-lg sm:text-xl md:text-2xl font-semibold mb-3">Events Overview</h2>

                {/* Scrollable content with hidden scrollbar */}
                <div className="overflow-y-auto max-h-[60vh] md:max-h-[70vh] pr-1 hide-scrollbar">
                    <EventList />
                </div>
            </div>
        </div>
    );
};

export default EventsOverview;

import React, { useState } from 'react';
import { NavLink,  } from 'react-router-dom';
import Tooltip from '@mui/material/Tooltip';
import HospitalNameCard from './HospitalNameCard.tsx';
import logo from '../../public/assets/logo.png';

const Sidebar: React.FC = () => {
    const [isHospitalCardOpen, setIsHospitalCardOpen] = useState(false);


    return (
        <div className="top-0 left-0 flex flex-col items-center h-screen bg-secondary text-white w-[40px] py-4 z-[1000] relative">
            {/* Logo with hover popup */}
            <div
                className="relative flex items-center justify-center h-7 mb-3  p-2 hover:bg-transparent focus:ring-primary transition-colors cursor-pointer"
                onMouseEnter={() => setIsHospitalCardOpen(true)}
                onMouseLeave={() => setIsHospitalCardOpen(false)}
            >

                <img src={logo} alt="Logo" className="w-6 h-6 cursor-pointer hover:opacity-80" />


                {isHospitalCardOpen && (
                    <div className="absolute top-0 left-full ml-2 z-[9999]">
                        <HospitalNameCard/>
                    </div>
                )}
            </div>

            {/* Navigation Icons */}
            <div className="flex flex-col space-y-6 text-lg mt-6">
                <Tooltip title="Dashboard" placement="right" arrow>
                    <NavLink
                        to="/process/frontdesk/dashboard"
                        className={({ isActive }) =>
                            isActive
                                ? "bg-gray-500 p-1 rounded-sm w-full h-full flex justify-center items-center"
                                : "p-1 w-full h-6 rounded-sm flex justify-center items-center transition-all duration-300"
                        }
                    >
                        <span className="material-symbols-outlined text-[20px]">dashboard</span>
                    </NavLink>
                </Tooltip>

                <Tooltip title="Settings" placement="right" arrow>
                    <NavLink
                        to="/process/frontdesk/settings"
                        className={({ isActive }) =>
                            isActive
                                ? "bg-gray-500 p-1 rounded-sm w-full h-full flex justify-center items-center"
                                : "p-1 w-full h-6 rounded-sm flex justify-center items-center transition-all duration-300"
                        }
                    >
                        <span className="material-symbols-outlined text-[20px]">manufacturing</span>
                    </NavLink>
                </Tooltip>
            </div>
        </div>
    );
};

export default Sidebar;

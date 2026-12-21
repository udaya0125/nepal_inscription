import React, { useState, useEffect } from "react";
import { Link, usePage } from "@inertiajs/react";
import {
    X,
    Menu,
    FileText,
    LayoutDashboard,
    BookOpen,
    ChevronDown,
    Users,
    UserCog,
    Activity,
    Tags,
    FolderTree,
    ScrollText,
    GitBranch,
} from "lucide-react";

const PAGE_PATHS = ["our-teams", "gallery", "events", "partners", "inscriptions"];
const USER_PATHS = ["users", "user-management", "activity-log", "activities"];

const AdminSideBar = ({
    isMobileOpen,
    onMobileToggle,
    isCollapsed,
    onToggleCollapse,
}) => {
    const { url } = usePage();
    const currentPath = url.split("?")[0].split("#")[0].split("/")[1] || "";

    const getActiveDropdown = () => {
        if (PAGE_PATHS.includes(currentPath)) return "page";
        if (USER_PATHS.includes(currentPath)) return "user";
        return null;
    };

    const [openDropdown, setOpenDropdown] = useState(getActiveDropdown);

    // Open the dropdown that contains the current page whenever the route changes
    useEffect(() => {
        const active = getActiveDropdown();
        if (active) setOpenDropdown(active);
    }, [currentPath]);

    const isActive = (href) => {
        const path = href.replace("/", "");
        return currentPath === path;
    };

    const isPageActive = () => PAGE_PATHS.includes(currentPath);

    const isUsersActive = () => USER_PATHS.includes(currentPath);

    const toggleDropdown = (dropdownName) => {
        setOpenDropdown(openDropdown === dropdownName ? null : dropdownName);
    };

    const handleLinkClick = () => {
        if (isMobileOpen) onMobileToggle();
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={onMobileToggle}
                />
            )}

            {/* Sidebar */}
            <div
                className={`
                    fixed left-0 top-0 h-screen border-r z-50 transition-all duration-300
                    bg-white border-gray-200
                    ${isCollapsed ? "w-16" : "w-64"}
                    ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
                `}
            >
                {/* Header */}
                <div
                    className={`flex items-center justify-between p-4 border-b h-16 ${isCollapsed ? "px-3" : ""}`}
                >
                    {!isCollapsed && (
                        <div className="text-xl font-bold text-gray-800 whitespace-nowrap">
                            Nepal Inscription
                        </div>
                    )}

                    <div className="flex items-center space-x-1">
                        {/* Desktop Collapse Toggle */}
                        <button
                            onClick={onToggleCollapse}
                            className="hidden lg:flex p-1.5 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title={
                                isCollapsed
                                    ? "Expand sidebar"
                                    : "Collapse sidebar"
                            }
                        >
                            <Menu className="w-4 h-4 text-gray-600" />
                        </button>

                        {/* Mobile Close Button */}
                        <button
                            onClick={onMobileToggle}
                            className="lg:hidden p-1.5 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        >
                            <X className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>
                </div>

                {/* Menu Items */}
                <div
                    className={`p-2 space-y-1 h-[calc(100vh-4rem)] ${isCollapsed ? "px-2 overflow-visible" : "px-3 overflow-y-auto"}`}
                >
                    {/* Dashboard Link */}
                    <Link
                        href="/"
                        onClick={handleLinkClick}
                        className={`
                            flex items-center rounded-lg transition-colors duration-200 group relative
                            ${isCollapsed ? "p-3 justify-center" : "p-3"}
                            ${isActive("/") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                        title={isCollapsed ? "Dashboard" : ""}
                    >
                        <LayoutDashboard
                            className={`w-5 h-5 ${isActive("/") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                        />

                        {!isCollapsed && (
                            <span className="ml-3 font-medium whitespace-nowrap">
                                Dashboard
                            </span>
                        )}

                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                Dashboard
                            </div>
                        )}
                    </Link>

                    {/* Page Dropdown */}
                    <div className="space-y-1 relative group">
                        <button
                            onClick={() =>
                                !isCollapsed && toggleDropdown("page")
                            }
                            className={`
                                w-full flex items-center rounded-lg transition-colors duration-200
                                ${isCollapsed ? "p-3 justify-center" : "p-3 justify-between"}
                                ${isPageActive() ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                            `}
                        >
                            <div className="flex items-center">
                                <FileText
                                    className={`w-5 h-5 ${isPageActive() ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                                />
                                {!isCollapsed && (
                                    <span className="ml-3 font-medium whitespace-nowrap">
                                        Page
                                    </span>
                                )}
                            </div>

                            {!isCollapsed && (
                                <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-200 ${openDropdown === "page" ? "rotate-180" : ""} ${isPageActive() ? "text-blue-600" : "text-gray-400"}`}
                                />
                            )}
                        </button>

                        {/* Expanded Dropdown Content */}
                        {!isCollapsed && openDropdown === "page" && (
                            <div className="ml-4 space-y-1 pl-4 border-l border-gray-200">
                                <Link
                                    href="/inscriptions"
                                    onClick={handleLinkClick}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200
                                        ${isActive("/inscriptions") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                    `}
                                >
                                    <BookOpen className="w-4 h-4 mr-2" />
                                    <span className="text-sm whitespace-nowrap">
                                        Inscriptions
                                    </span>
                                </Link>

                                {/* <Link
                                    href="/our-teams"
                                    onClick={handleLinkClick}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200
                                        ${isActive("/our-teams") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                    `}
                                >
                                    <Users className="w-4 h-4 mr-2" />
                                    <span className="text-sm whitespace-nowrap">
                                        Our Teams
                                    </span>
                                </Link> */}

                                {/* <Link
                                    href="/gallery"
                                    onClick={handleLinkClick}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200
                                        ${isActive("/gallery") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                    `}
                                >
                                    <Images className="w-4 h-4 mr-2" />
                                    <span className="text-sm whitespace-nowrap">
                                        Gallery
                                    </span>
                                </Link> */}

                                {/* <Link
                                    href="/events"
                                    onClick={handleLinkClick}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200
                                        ${isActive("/events") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                    `}
                                >
                                    <Calendar className="w-4 h-4 mr-2" />
                                    <span className="text-sm whitespace-nowrap">
                                        Events
                                    </span>
                                </Link> */}

                                {/* <Link
                                    href="/partners"
                                    onClick={handleLinkClick}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200
                                        ${isActive("/partners") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                    `}
                                >
                                    <Handshake className="w-4 h-4 mr-2" />
                                    <span className="text-sm whitespace-nowrap">
                                        Partners
                                    </span>
                                </Link> */}
                            </div>
                        )}

                        {/* Collapsed Hover Menu */}
                        {isCollapsed && (
                            <div className="absolute left-full top-0 pl-2 invisible group-hover:visible z-50">
                                <div className="py-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg">
                                    <div className="px-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Page
                                    </div>
                                    <Link
                                        href="/inscriptions"
                                        onClick={handleLinkClick}
                                        className={`
                                            flex items-center px-3 py-2 text-sm transition-colors duration-200
                                            ${isActive("/inscriptions") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                        `}
                                    >
                                        <BookOpen className="w-4 h-4 mr-2" />
                                        Inscriptions
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* User Dropdown */}
                    <div className="space-y-1 relative group">
                        <button
                            onClick={() =>
                                !isCollapsed && toggleDropdown("user")
                            }
                            className={`
                                w-full flex items-center rounded-lg transition-colors duration-200
                                ${isCollapsed ? "p-3 justify-center" : "p-3 justify-between"}
                                ${isUsersActive() ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                            `}
                        >
                            <div className="flex items-center">
                                <Users
                                    className={`w-5 h-5 ${isUsersActive() ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                                />
                                {!isCollapsed && (
                                    <span className="ml-3 font-medium whitespace-nowrap">
                                        User
                                    </span>
                                )}
                            </div>

                            {!isCollapsed && (
                                <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-200 ${openDropdown === "user" ? "rotate-180" : ""} ${isUsersActive() ? "text-blue-600" : "text-gray-400"}`}
                                />
                            )}
                        </button>

                        {/* Expanded Dropdown Content */}
                        {!isCollapsed && openDropdown === "user" && (
                            <div className="ml-4 space-y-1 pl-4 border-l border-gray-200">
                                <Link
                                    href="/user-management"
                                    onClick={handleLinkClick}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200
                                        ${isActive("/user-management") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                    `}
                                >
                                    <UserCog className="w-4 h-4 mr-2" />
                                    <span className="text-sm whitespace-nowrap">
                                        User Management
                                    </span>
                                </Link>

                                <Link
                                    href="/activity-log"
                                    onClick={handleLinkClick}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200
                                        ${isActive("/activity-log") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                    `}
                                >
                                    <Activity className="w-4 h-4 mr-2" />
                                    <span className="text-sm whitespace-nowrap">
                                        Activity Log
                                    </span>
                                </Link>
                            </div>
                        )}

                        {/* Collapsed Hover Menu */}
                        {isCollapsed && (
                            <div className="absolute left-full top-0 pl-2 invisible group-hover:visible z-50">
                                <div className="py-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg">
                                    <div className="px-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        User
                                    </div>
                                    <Link
                                        href="/user-management"
                                        onClick={handleLinkClick}
                                        className={`
                                            flex items-center px-3 py-2 text-sm transition-colors duration-200
                                            ${isActive("/user-management") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                        `}
                                    >
                                        <UserCog className="w-4 h-4 mr-2" />
                                        User Management
                                    </Link>

                                    <Link
                                        href="/activity-log"
                                        onClick={handleLinkClick}
                                        className={`
                                            flex items-center px-3 py-2 text-sm transition-colors duration-200
                                            ${isActive("/activity-log") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                                        `}
                                    >
                                        <Activity className="w-4 h-4 mr-2" />
                                        Activity Log
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Categories Link */}
                    <Link
                        href="/categories"
                        onClick={handleLinkClick}
                        className={`
                            flex items-center rounded-lg transition-colors duration-200 group relative
                            ${isCollapsed ? "p-3 justify-center" : "p-3"}
                            ${isActive("/categories") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                        title={isCollapsed ? "Categories" : ""}
                    >
                        <Tags
                            className={`w-5 h-5 ${isActive("/categories") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                        />

                        {!isCollapsed && (
                            <span className="ml-3 font-medium whitespace-nowrap">
                                Categories
                            </span>
                        )}

                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                Categories
                            </div>
                        )}
                    </Link>

                    {/* Sub category Link */}
                    <Link
                        href="/sub-categories"
                        onClick={handleLinkClick}
                        className={`
                            flex items-center rounded-lg transition-colors duration-200 group relative
                            ${isCollapsed ? "p-3 justify-center" : "p-3"}
                            ${isActive("/sub-categories") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                        title={isCollapsed ? "Sub-categories" : ""}
                    >
                        <FolderTree
                            className={`w-5 h-5 ${isActive("/sub-categories") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                        />

                        {!isCollapsed && (
                            <span className="ml-3 font-medium whitespace-nowrap">
                                Sub Categories
                            </span>
                        )}

                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                Sub Categories
                            </div>
                        )}
                    </Link>

                    {/* Child Category Link */}
                    <Link
                        href="/child-categories"
                        onClick={handleLinkClick}
                        className={`
                            flex items-center rounded-lg transition-colors duration-200 group relative
                            ${isCollapsed ? "p-3 justify-center" : "p-3"}
                            ${isActive("/child-categories") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                        title={isCollapsed ? "Child-categories" : ""}
                    >
                        <GitBranch
                            className={`w-5 h-5 ${isActive("/child-categories") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                        />

                        {!isCollapsed && (
                            <span className="ml-3 font-medium whitespace-nowrap">
                                Child Categories
                            </span>
                        )}

                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                Child Categories
                            </div>
                        )}
                    </Link>

                    {/* PALAEOGRAPHICAL Link */}
                    <Link
                        href="/palaeographical-database"
                        onClick={handleLinkClick}
                        className={`
                            flex items-center rounded-lg transition-colors duration-200 group relative
                            ${isCollapsed ? "p-3 justify-center" : "p-3"}
                            ${isActive("/palaeographical-database") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                        title={isCollapsed ? "Palaeographical" : ""}
                    >
                        <ScrollText
                            className={`w-5 h-5 ${isActive("/palaeographical-database") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                        />

                        {!isCollapsed && (
                            <span className="ml-3 font-medium whitespace-nowrap">
                                Palaeographical
                            </span>
                        )}

                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                Palaeographical
                            </div>
                        )}
                    </Link>

                    {/* Separator with "Written Cultural Heritage" label */}
                    {!isCollapsed && (
                        <div className="flex items-center gap-2 px-3 pt-3 pb-1">
                            <div className="h-px flex-1 bg-gray-200" />
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                                Written Cultural Heritage
                            </span>
                            <div className="h-px flex-1 bg-gray-200" />
                        </div>
                    )}
                    {isCollapsed && (
                        <div className="px-3 py-2">
                            <div className="h-px bg-gray-200" />
                        </div>
                    )}

                    {/* Mallalekha Link */}
                    <Link
                        href="/mallalekha"
                        onClick={handleLinkClick}
                        className={`
                            flex items-center rounded-lg transition-colors duration-200 group relative
                            ${isCollapsed ? "p-3 justify-center" : "p-3"}
                            ${isActive("/mallalekha") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                        title={isCollapsed ? "Mallalekha" : ""}
                    >
                        <ScrollText
                            className={`w-5 h-5 ${isActive("/mallalekha") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                        />

                        {!isCollapsed && (
                            <span className="ml-3 font-medium whitespace-nowrap">
                                Mallalekha
                            </span>
                        )}

                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                Mallalekha
                            </div>
                        )}
                    </Link>

                    {/* Manuscripts and Artefacts Link */}
                    <Link
                        href="/manuscripts-artefacts"
                        onClick={handleLinkClick}
                        className={`
                            flex items-center rounded-lg transition-colors duration-200 group relative
                            ${isCollapsed ? "p-3 justify-center" : "p-3"}
                            ${isActive("/manuscripts-artefacts") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                        title={isCollapsed ? "Manuscripts and Artefacts" : ""}
                    >
                        <ScrollText
                            className={`w-5 h-5 ${isActive("/manuscripts-artefacts") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
                        />

                        {!isCollapsed && (
                            <span className="ml-3 font-medium whitespace-nowrap">
                                Manuscripts 
                            </span>
                        )}

                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                Manuscripts
                            </div>
                        )}
                    </Link>
                </div>
            </div>
        </>
    );
};

export default AdminSideBar;

// import React, { useState } from "react";
// import { Link, usePage } from "@inertiajs/react";
// import {
//     X,
//     Menu,
//     FileText,
//     LayoutDashboard,
//     BookOpen,
//     ChevronDown,
//     Users,
//     Images,
//     Calendar,
//     Handshake,
//     UserCog,
//     Activity,
//     Tags,
//     FolderTree,
//     ScrollText,
//     GitBranch,
// } from "lucide-react";

// const AdminSideBar = ({
//     isMobileOpen,
//     onMobileToggle,
//     isCollapsed,
//     onToggleCollapse,
// }) => {
//     const { url } = usePage();
//     const currentPath = url.split("/")[1];
//     const [openDropdown, setOpenDropdown] = useState(null);

//     const isActive = (href) => {
//         const path = href.replace("/", "");
//         return currentPath === path;
//     };

//     const isPageActive = () => {
//         return [
//             "our-teams",
//             "gallery",
//             "events",
//             "partners",
//             "inscriptions",
//         ].includes(currentPath);
//     };

//     const isUsersActive = () => {
//         return [
//             "users",
//             "user-management",
//             "activity-log",
//             "activities",
//         ].includes(currentPath);
//     };

//     const toggleDropdown = (dropdownName) => {
//         if (openDropdown === dropdownName) {
//             setOpenDropdown(null);
//         } else {
//             setOpenDropdown(dropdownName);
//         }
//     };

//     return (
//         <>
//             {/* Mobile Overlay */}
//             {isMobileOpen && (
//                 <div
//                     className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
//                     onClick={onMobileToggle}
//                 />
//             )}

//             {/* Sidebar */}
//             <div
//                 className={`
//                     fixed left-0 top-0 h-screen border-r z-50 transition-all duration-300
//                     bg-white border-gray-200
//                     ${isCollapsed ? "w-16" : "w-64"}
//                     ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
//                 `}
//             >
//                 {/* Header */}
//                 <div
//                     className={`flex items-center justify-between p-4 border-b h-16 ${isCollapsed ? "px-3" : ""}`}
//                 >
//                     {!isCollapsed && (
//                         <div className="text-xl font-bold text-gray-800 whitespace-nowrap">
//                             Nepal Inscription
//                         </div>
//                     )}

//                     <div className="flex items-center space-x-1">
//                         {/* Desktop Collapse Toggle */}
//                         <button
//                             onClick={onToggleCollapse}
//                             className="hidden lg:flex p-1.5 hover:bg-blue-50 rounded-lg transition-colors duration-200"
//                             title={
//                                 isCollapsed
//                                     ? "Expand sidebar"
//                                     : "Collapse sidebar"
//                             }
//                         >
//                             <Menu className="w-4 h-4 text-gray-600" />
//                         </button>

//                         {/* Mobile Close Button */}
//                         <button
//                             onClick={onMobileToggle}
//                             className="lg:hidden p-1.5 hover:bg-blue-50 rounded-lg transition-colors duration-200"
//                         >
//                             <X className="w-4 h-4 text-gray-600" />
//                         </button>
//                     </div>
//                 </div>

//                 {/* Menu Items */}
//                 <div
//                     className={`p-2 space-y-1 overflow-y-auto h-[calc(100vh-4rem)] ${isCollapsed ? "px-2" : "px-3"}`}
//                 >
//                     {/* Dashboard Link */}
//                     <Link
//                         href="/"
//                         className={`
//                             flex items-center rounded-lg transition-colors duration-200 group relative
//                             ${isCollapsed ? "p-3 justify-center" : "p-3"}
//                             ${isActive("/") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                         `}
//                         title={isCollapsed ? "Dashboard" : ""}
//                     >
//                         <LayoutDashboard
//                             className={`w-5 h-5 ${isActive("/") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                         />

//                         {!isCollapsed && (
//                             <span className="ml-3 font-medium whitespace-nowrap">
//                                 Dashboard
//                             </span>
//                         )}

//                         {isCollapsed && (
//                             <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                 Dashboard
//                             </div>
//                         )}
//                     </Link>

//                     {/* Page Dropdown */}
//                     <div className="space-y-1">
//                         <button
//                             onClick={() =>
//                                 !isCollapsed && toggleDropdown("page")
//                             }
//                             className={`
//                                 w-full flex items-center rounded-lg transition-colors duration-200 group relative
//                                 ${isCollapsed ? "p-3 justify-center" : "p-3 justify-between"}
//                                 ${isPageActive() ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                             `}
//                             title={isCollapsed ? "Page" : ""}
//                         >
//                             <div className="flex items-center">
//                                 <FileText
//                                     className={`w-5 h-5 ${isPageActive() ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                                 />
//                                 {!isCollapsed && (
//                                     <span className="ml-3 font-medium whitespace-nowrap">
//                                         Page
//                                     </span>
//                                 )}
//                             </div>

//                             {!isCollapsed && (
//                                 <ChevronDown
//                                     className={`w-4 h-4 transition-transform duration-200 ${openDropdown === "page" ? "rotate-180" : ""} ${isPageActive() ? "text-blue-600" : "text-gray-400"}`}
//                                 />
//                             )}

//                             {isCollapsed && (
//                                 <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                     Page
//                                 </div>
//                             )}
//                         </button>

//                         {/* Expanded Dropdown Content */}
//                         {!isCollapsed && openDropdown === "page" && (
//                             <div className="ml-4 space-y-1 pl-4 border-l border-gray-200">
//                                 <Link
//                                     href="/inscriptions"
//                                     className={`
//                                         flex items-center p-2 rounded-lg transition-colors duration-200
//                                         ${isActive("/inscriptions") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                     `}
//                                 >
//                                     <BookOpen className="w-4 h-4 mr-2" />
//                                     <span className="text-sm whitespace-nowrap">
//                                         Inscriptions
//                                     </span>
//                                 </Link>

//                                 {/* <Link
//                                     href="/our-teams"
//                                     className={`
//                                         flex items-center p-2 rounded-lg transition-colors duration-200
//                                         ${isActive("/our-teams") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                     `}
//                                 >
//                                     <Users className="w-4 h-4 mr-2" />
//                                     <span className="text-sm whitespace-nowrap">
//                                         Our Teams
//                                     </span>
//                                 </Link> */}

//                                 {/* <Link
//                                     href="/gallery"
//                                     className={`
//                                         flex items-center p-2 rounded-lg transition-colors duration-200
//                                         ${isActive("/gallery") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                     `}
//                                 >
//                                     <Images className="w-4 h-4 mr-2" />
//                                     <span className="text-sm whitespace-nowrap">
//                                         Gallery
//                                     </span>
//                                 </Link> */}

//                                 {/* <Link
//                                     href="/events"
//                                     className={`
//                                         flex items-center p-2 rounded-lg transition-colors duration-200
//                                         ${isActive("/events") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                     `}
//                                 >
//                                     <Calendar className="w-4 h-4 mr-2" />
//                                     <span className="text-sm whitespace-nowrap">
//                                         Events
//                                     </span>
//                                 </Link> */}

//                                 {/* <Link
//                                     href="/partners"
//                                     className={`
//                                         flex items-center p-2 rounded-lg transition-colors duration-200
//                                         ${isActive("/partners") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                     `}
//                                 >
//                                     <Handshake className="w-4 h-4 mr-2" />
//                                     <span className="text-sm whitespace-nowrap">
//                                         Partners
//                                     </span>
//                                 </Link> */}
//                             </div>
//                         )}

//                         {/* Collapsed Hover Menu */}
//                         {isCollapsed && (
//                             <div className="relative">
//                                 <div className="absolute left-full top-0 ml-2 py-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto z-50">
//                                     <Link
//                                         href="/inscriptions"
//                                         className={`
//                                             flex items-center px-3 py-2 text-sm transition-colors duration-200
//                                             ${isActive("/inscriptions") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                         `}
//                                     >
//                                         <BookOpen className="w-4 h-4 mr-2" />
//                                         Inscriptions
//                                     </Link>

//                                     <Link
//                                         href="/our-teams"
//                                         className={`
//                                             flex items-center px-3 py-2 text-sm transition-colors duration-200
//                                             ${isActive("/our-teams") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                         `}
//                                     >
//                                         <Users className="w-4 h-4 mr-2" />
//                                         Our Teams
//                                     </Link>

//                                     <Link
//                                         href="/gallery"
//                                         className={`
//                                             flex items-center px-3 py-2 text-sm transition-colors duration-200
//                                             ${isActive("/gallery") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                         `}
//                                     >
//                                         <Images className="w-4 h-4 mr-2" />
//                                         Gallery
//                                     </Link>

//                                     <Link
//                                         href="/events"
//                                         className={`
//                                             flex items-center px-3 py-2 text-sm transition-colors duration-200
//                                             ${isActive("/events") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                         `}
//                                     >
//                                         <Calendar className="w-4 h-4 mr-2" />
//                                         Events
//                                     </Link>

//                                     <Link
//                                         href="/partners"
//                                         className={`
//                                             flex items-center px-3 py-2 text-sm transition-colors duration-200
//                                             ${isActive("/partners") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                         `}
//                                     >
//                                         <Handshake className="w-4 h-4 mr-2" />
//                                         Partners
//                                     </Link>
//                                 </div>
//                             </div>
//                         )}
//                     </div>

//                     {/* User Dropdown */}
//                     <div className="space-y-1">
//                         <button
//                             onClick={() =>
//                                 !isCollapsed && toggleDropdown("user")
//                             }
//                             className={`
//                                 w-full flex items-center rounded-lg transition-colors duration-200 group relative
//                                 ${isCollapsed ? "p-3 justify-center" : "p-3 justify-between"}
//                                 ${isUsersActive() ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                             `}
//                             title={isCollapsed ? "User" : ""}
//                         >
//                             <div className="flex items-center">
//                                 <Users
//                                     className={`w-5 h-5 ${isUsersActive() ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                                 />
//                                 {!isCollapsed && (
//                                     <span className="ml-3 font-medium whitespace-nowrap">
//                                         User
//                                     </span>
//                                 )}
//                             </div>

//                             {!isCollapsed && (
//                                 <ChevronDown
//                                     className={`w-4 h-4 transition-transform duration-200 ${openDropdown === "user" ? "rotate-180" : ""} ${isUsersActive() ? "text-blue-600" : "text-gray-400"}`}
//                                 />
//                             )}

//                             {isCollapsed && (
//                                 <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                     User
//                                 </div>
//                             )}
//                         </button>

//                         {/* Expanded Dropdown Content */}
//                         {!isCollapsed && openDropdown === "user" && (
//                             <div className="ml-4 space-y-1 pl-4 border-l border-gray-200">
//                                 <Link
//                                     href="/user-management"
//                                     className={`
//                                         flex items-center p-2 rounded-lg transition-colors duration-200
//                                         ${isActive("/user-management") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                     `}
//                                 >
//                                     <UserCog className="w-4 h-4 mr-2" />
//                                     <span className="text-sm whitespace-nowrap">
//                                         User Management
//                                     </span>
//                                 </Link>

//                                 <Link
//                                     href="/activity-log"
//                                     className={`
//                                         flex items-center p-2 rounded-lg transition-colors duration-200
//                                         ${isActive("/activity-log") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                     `}
//                                 >
//                                     <Activity className="w-4 h-4 mr-2" />
//                                     <span className="text-sm whitespace-nowrap">
//                                         Activity Log
//                                     </span>
//                                 </Link>
//                             </div>
//                         )}

//                         {/* Collapsed Hover Menu */}
//                         {isCollapsed && (
//                             <div className="relative">
//                                 <div className="absolute left-full top-0 ml-2 py-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto z-50">
//                                     <Link
//                                         href="/user-management"
//                                         className={`
//                                             flex items-center px-3 py-2 text-sm transition-colors duration-200
//                                             ${isActive("/user-management") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                         `}
//                                     >
//                                         <UserCog className="w-4 h-4 mr-2" />
//                                         User Management
//                                     </Link>

//                                     <Link
//                                         href="/activity-log"
//                                         className={`
//                                             flex items-center px-3 py-2 text-sm transition-colors duration-200
//                                             ${isActive("/activity-log") ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                                         `}
//                                     >
//                                         <Activity className="w-4 h-4 mr-2" />
//                                         Activity Log
//                                     </Link>
//                                 </div>
//                             </div>
//                         )}
//                     </div>

//                     {/* Categories Link */}
//                     <Link
//                         href="/categories"
//                         className={`
//                             flex items-center rounded-lg transition-colors duration-200 group relative
//                             ${isCollapsed ? "p-3 justify-center" : "p-3"}
//                             ${isActive("/categories") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                         `}
//                         title={isCollapsed ? "Categories" : ""}
//                     >
//                         <Tags
//                             className={`w-5 h-5 ${isActive("/categories") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                         />

//                         {!isCollapsed && (
//                             <span className="ml-3 font-medium whitespace-nowrap">
//                                 Categories
//                             </span>
//                         )}

//                         {isCollapsed && (
//                             <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                 Categories
//                             </div>
//                         )}
//                     </Link>

//                     {/* Sub category Link */}
//                     <Link
//                         href="/sub-categories"
//                         className={`
//                             flex items-center rounded-lg transition-colors duration-200 group relative
//                             ${isCollapsed ? "p-3 justify-center" : "p-3"}
//                             ${isActive("/sub-categories") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                         `}
//                         title={isCollapsed ? "Sub-categories" : ""}
//                     >
//                         <FolderTree
//                             className={`w-5 h-5 ${isActive("/sub-categories") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                         />

//                         {!isCollapsed && (
//                             <span className="ml-3 font-medium whitespace-nowrap">
//                                 Sub Categories
//                             </span>
//                         )}

//                         {isCollapsed && (
//                             <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                 Sub Categories
//                             </div>
//                         )}
//                     </Link>

//                     {/* Child Category Link */}
//                     <Link
//                         href="/child-categories"
//                         className={`
//                             flex items-center rounded-lg transition-colors duration-200 group relative
//                             ${isCollapsed ? "p-3 justify-center" : "p-3"}
//                             ${isActive("/child-categories") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                         `}
//                         title={isCollapsed ? "Child-categories" : ""}
//                     >
//                         <GitBranch
//                             className={`w-5 h-5 ${isActive("/child-categories") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                         />

//                         {!isCollapsed && (
//                             <span className="ml-3 font-medium whitespace-nowrap">
//                                 Child Categories
//                             </span>
//                         )}

//                         {isCollapsed && (
//                             <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                 Child Categories
//                             </div>
//                         )}
//                     </Link>

//                     {/* PALAEOGRAPHICAL Link */}
//                     <Link
//                         href="/palaeographical-database"
//                         className={`
//                             flex items-center rounded-lg transition-colors duration-200 group relative
//                             ${isCollapsed ? "p-3 justify-center" : "p-3"}
//                             ${isActive("/palaeographical-database") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                         `}
//                         title={isCollapsed ? "Palaeographical" : ""}
//                     >
//                         <ScrollText
//                             className={`w-5 h-5 ${isActive("/palaeographical-database") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                         />

//                         {!isCollapsed && (
//                             <span className="ml-3 font-medium whitespace-nowrap">
//                                 Palaeographical
//                             </span>
//                         )}

//                         {isCollapsed && (
//                             <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                 Palaeographical
//                             </div>
//                         )}
//                     </Link>

//                     {/* Separator with "Text Written" label */}
//                     {!isCollapsed && (
//                         <div className="flex items-center gap-2 px-3 pt-3 pb-1">
//                             <div className="h-px flex-1 bg-gray-200" />
//                             <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
//                                 Written Cultural Heritage
//                             </span>
//                             <div className="h-px flex-1 bg-gray-200" />
//                         </div>
//                     )}
//                     {isCollapsed && (
//                         <div className="px-3 py-2">
//                             <div className="h-px bg-gray-200" />
//                         </div>
//                     )}

//                     {/* Mallalekha Link */}
//                     <Link
//                         href="/mallalekha"
//                         className={`
//                             flex items-center rounded-lg transition-colors duration-200 group relative
//                             ${isCollapsed ? "p-3 justify-center" : "p-3"}
//                             ${isActive("/mallalekha") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                         `}
//                         title={isCollapsed ? "Mallalekha" : ""}
//                     >
//                         <ScrollText
//                             className={`w-5 h-5 ${isActive("/mallalekha") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                         />

//                         {!isCollapsed && (
//                             <span className="ml-3 font-medium whitespace-nowrap">
//                                 Mallalekha
//                             </span>
//                         )}

//                         {isCollapsed && (
//                             <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                                 Mallalekha
//                             </div>
//                         )}
//                     </Link>


//                       {/* Manuscripts and Artefacts Link */}
//                     <Link
//                         href="/manuscripts-artefacts"
//                         className={`
//                             flex items-center rounded-lg transition-colors duration-200 group relative
//                             ${isCollapsed ? "p-3 justify-center" : "p-3"}
//                             ${isActive("/manuscripts-artefacts") ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"}
//                         `}
//                         title={isCollapsed ? "Manuscripts and Artefacts" : ""}
//                     >
//                         <ScrollText
//                             className={`w-5 h-5 ${isActive("/manuscripts-artefacts") ? "text-blue-600" : "text-gray-500 group-hover:text-blue-600"}`}
//                         />

//                         {!isCollapsed && (
//                             <span className="ml-3 font-medium whitespace-nowrap">
//                                 Manuscripts and Artefacts
//                             </span>
//                         )}

//                         {isCollapsed && (
//                             <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-white border border-gray-200 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                             Manuscripts and Artefacts
//                             </div>
//                         )}
//                     </Link>
//                 </div>
//             </div>
//         </>
//     );
// };

// export default AdminSideBar;

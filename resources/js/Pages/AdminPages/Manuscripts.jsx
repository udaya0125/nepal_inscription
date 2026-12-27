import AddManuscriptsForm from '@/AddFormComponents/AddManuscriptsForm';
import AdminWrapper from '@/AdminWrapper/AdminWrapper';
import EditManuscriptForm from '@/EditFormComponents/EditManuscriptForm';
import MyTable from '@/MyTable/MyTable';
import axios from 'axios';
import parse from 'html-react-parser';
import { Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

// Small helper for the details popup
const DetailRow = ({ label, children }) => (
    <div className="py-3 border-b border-gray-100 last:border-b-0">
        <div className="text-xs font-bold uppercase tracking-wide text-black mb-1">
            {label}
        </div>
        <div className="text-gray-800 break-words">
            {children || <span className="text-gray-400">—</span>}
        </div>
    </div>
);

// Renders rich text (HTML from the editor) safely via html-react-parser
const RichText = ({ html }) => {
    if (!html || !String(html).replace(/<[^>]*>/g, "").trim()) return null;
    return (
        <div className="prose prose-sm max-w-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-indigo-600 [&_a]:underline [&_p]:mb-2">
            {parse(String(html))}
        </div>
    );
};

// Strip HTML tags for plain-text previews (table cells)
const stripHtml = (html) => {
    if (!html) return "";
    return String(html)
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\s+/g, " ")
        .trim();
};

const formatDate = (value) => {
    if (!value) return "—";
    const d = new Date(value);
    return isNaN(d.getTime()) ? value : d.toLocaleString();
};

const Manuscripts = () => {
    const [allManuscripts, setAllManuscripts] = useState([]);
    const [reloadTrigger, setReloadTrigger] = useState(false);
    const [editingManuscript, setEditingManuscript] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);

    const [viewingManuscript, setViewingManuscript] = useState(null);

    // Server pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [pageCount, setPageCount] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    const imgurl = import.meta.env.VITE_IMAGE_PATH;

    // Fetch manuscripts (one server page at a time)
    useEffect(() => {
        const fetchManuscripts = async () => {
            try {
                setLoading(true);
                const response = await axios.get(route("ourmanuscripts.index"), {
                    params: { page: currentPage, per_page: pageSize },
                });

                const payload = response.data.manuscripts;

                if (Array.isArray(payload)) {
                    // Fallback: backend not paginated yet — slice locally
                    const total = payload.length;
                    const lastPage = Math.max(1, Math.ceil(total / pageSize));
                    const start = (currentPage - 1) * pageSize;
                    setAllManuscripts(payload.slice(start, start + pageSize));
                    setTotalCount(total);
                    setPageCount(lastPage);
                } else {
                    // Laravel paginator shape
                    setAllManuscripts(payload?.data || []);
                    setTotalCount(payload?.total ?? 0);
                    setPageCount(payload?.last_page ?? 1);
                }
            } catch (error) {
                console.error("fetching error ", error);
            } finally {
                setLoading(false);
            }
        };

        fetchManuscripts();
    }, [reloadTrigger, currentPage, pageSize]);

    // Close details popup with Escape key
    useEffect(() => {
        if (!viewingManuscript) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setViewingManuscript(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [viewingManuscript]);

    // Lock background page scroll while the details popup is open
    useEffect(() => {
        if (!viewingManuscript) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        }; 
    }, [viewingManuscript]);

    // Delete manuscript
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this manuscript?")) return;
        try {
            await axios.delete(route("ourmanuscripts.destroy", { id }));
            // If we deleted the last row on a page > 1, step back one page
            if (allManuscripts.length === 1 && currentPage > 1) {
                setCurrentPage((p) => p - 1);
            } else {
                setReloadTrigger((prev) => !prev);
            }
        } catch (error) {
            console.log("Error deleting manuscript", error);
        }
    };

    // Open details popup
    const handleView = (manuscript) => {
        setViewingManuscript(manuscript);
    };

    // Start editing
    const handleEdit = (manuscript) => {
        setEditingManuscript(manuscript);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1);
    };

    // Table columns
    const columns = useMemo(
        () => [
            {
                Header: "ID",
                accessor: "id",
                Cell: ({ value }) => (
                    <span className="font-mono text-gray-600">{value}</span>
                ),
            },
            {
                Header: "Image",
                accessor: "image",
                disableSortBy: true,
                Cell: ({ row }) => {
                    const m = row.original;
                    return m.image ? (
                        <img
                            src={`${imgurl}/${m.image}`}
                            alt={m.title}
                            className="w-14 h-14 object-cover rounded"
                        />
                    ) : (
                        <div className="w-14 h-14 bg-gray-100 rounded flex items-center justify-center text-[10px] text-gray-400 text-center leading-tight">
                            No image
                        </div>
                    );
                },
            },
            {
                Header: "Title",
                accessor: "title",
                Cell: ({ value }) => (
                    <span className="font-medium text-gray-800">{value}</span>
                ),
            },

            {
                Header: "WHCN ID",
                accessor: "wchn_id",
                Cell: ({ value }) => (
                    <span className="font-medium text-gray-800">{value || "—"}</span>
                ),
            },
            {
                Header: "Subject",
                accessor: "subject",
                Cell: ({ value }) => (
                    <span className="block max-w-[160px] truncate text-gray-600">
                        {value || "—"}
                    </span>
                ),
            },
            {
                Header: "Collection",
                accessor: "collection",
                Cell: ({ value }) => (
                    <span className="block max-w-[160px] truncate text-gray-600">
                        {value || "—"}
                    </span>
                ),
            },
            {
                Header: "Script",
                accessor: "script",
                Cell: ({ value }) => (
                    <span className="block max-w-[160px] truncate text-gray-600">
                        {value || "—"}
                    </span>
                ),
            },
            // {
            //     Header: "Beginning",
            //     accessor: "beginning",
            //     Cell: ({ value }) => (
            //         <span className="block max-w-[200px] truncate text-gray-600">
            //             {stripHtml(value)}
            //         </span>
            //     ),
            // },
            // {
            //     Header: "Ending",
            //     accessor: "ending",
            //     Cell: ({ value }) => (
            //         <span className="block max-w-[200px] truncate text-gray-600">
            //             {stripHtml(value)}
            //         </span>
            //     ),
            // },
            {
                Header: "Status",
                accessor: "status",
                Cell: ({ value }) => (
                    <span
                        className={`px-2 py-1 rounded-full text-xs ${
                            value === "published"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                        }`}
                    >
                        {value || "draft"}
                    </span>
                ),
            },
            {
                Header: "Actions",
                id: "actions",
                disableSortBy: true,
                Cell: ({ row }) => (
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={() => handleView(row.original)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full"
                            title="View details"
                        >
                            <Eye size={16} />
                        </button>
                        <button
                            onClick={() => handleEdit(row.original)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full"
                            title="Edit"
                        >
                            <Pencil size={16} />
                        </button>
                        <button
                            onClick={() => handleDelete(row.original.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                            title="Delete"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ),
            },
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [imgurl, allManuscripts, currentPage],
    );

    return (
        <AdminWrapper>
            <div className="mb-8 flex justify-between items-center">
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">
                    Manuscript Management
                </h1>
                <button
                    onClick={() => {
                        setEditingManuscript(null);
                        setShowForm(true);
                    }}
                    className="px-4 py-2 flex items-center gap-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
                >
                    <Plus size={18} />
                    <span>Create</span>
                </button>
            </div>

            <div className={loading ? "opacity-60 pointer-events-none transition-opacity" : "transition-opacity"}>
                <MyTable
                    columns={columns}
                    data={allManuscripts}
                    currentPage={currentPage}
                    pageCount={pageCount}
                    pageSize={pageSize}
                    totalCount={totalCount}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                />
            </div>

            {/* Add form */}
            <AddManuscriptsForm
                showForm={showForm}
                setShowForm={setShowForm}
                setReloadTrigger={setReloadTrigger}
            />

            {/* Edit form */}
            <EditManuscriptForm
                editingManuscript={editingManuscript}
                setEditingManuscript={setEditingManuscript}
                setReloadTrigger={setReloadTrigger}
            />

            {/* Manuscript details popup (closes only via X, Close button, or Escape) */}
            {viewingManuscript && (
                <div className="fixed inset-0 z-50 flex items-center backdrop-blur-sm justify-center bg-black/50 p-4">
                    <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-xl shadow-xl">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-800">
                                {viewingManuscript.title} Popup
                            </h2>
                            <button
                                onClick={() => setViewingManuscript(null)}
                                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                                title="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-6 py-4 overflow-y-auto">
                            {viewingManuscript.image && (
                                <img
                                    src={`${imgurl}/${viewingManuscript.image}`}
                                    alt={viewingManuscript.title}
                                    className="w-full max-h-72 object-contain rounded-lg bg-gray-50 mb-4"
                                />
                            )}

                            <DetailRow label="Title">{viewingManuscript.title}</DetailRow>

                            <DetailRow label="Subject">{viewingManuscript.subject}</DetailRow>

                            <DetailRow label="Collection">{viewingManuscript.collection}</DetailRow>

                            <DetailRow label="Script">{viewingManuscript.script}</DetailRow>

                            <DetailRow label="Writing Support">{viewingManuscript.writing_Support}</DetailRow>

                            <DetailRow label="Dimensions">{viewingManuscript.dimensions}</DetailRow>

                            <DetailRow label="Scribe">{viewingManuscript.scribe}</DetailRow>

                            <DetailRow label="Date">{viewingManuscript.date}</DetailRow>

                            <DetailRow label="Place of Creation">{viewingManuscript.place_of_creation}</DetailRow>

                            <DetailRow label="Donor">{viewingManuscript.donor}</DetailRow>

                            <DetailRow label="Shelf Mark">{viewingManuscript.shelf_mark}</DetailRow>

                            <DetailRow label="WCHN ID">{viewingManuscript.wchn_id}</DetailRow>

                            <DetailRow label="Status">
                                <span
                                    className={`px-2 py-1 rounded-full text-xs ${
                                        viewingManuscript.status === "published"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-yellow-100 text-yellow-700"
                                    }`}
                                >
                                    {viewingManuscript.status || "draft"}
                                </span>
                            </DetailRow>

                            <DetailRow label="Description">
                                <RichText html={viewingManuscript.description} />
                            </DetailRow>

                            <DetailRow label="Beginning">
                                <RichText html={viewingManuscript.beginning} />
                            </DetailRow>

                            <DetailRow label="Ending">
                                <RichText html={viewingManuscript.ending} />
                            </DetailRow>

                            <DetailRow label="Colophon">
                                <RichText html={viewingManuscript.colophon} />
                            </DetailRow>

                            <DetailRow label="Note">
                                <RichText html={viewingManuscript.note} />
                            </DetailRow>
                        </div>

                        {/* Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-gray-200">
                            <div className="text-xs text-gray-500 space-y-1">
                                <div>
                                    <span className="font-semibold uppercase tracking-wide">
                                        Created At:
                                    </span>{" "}
                                    {formatDate(viewingManuscript.created_at)}
                                </div>
                                <div>
                                    <span className="font-semibold uppercase tracking-wide">
                                        Updated At:
                                    </span>{" "}
                                    {formatDate(viewingManuscript.updated_at)}
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        const m = viewingManuscript;
                                        setViewingManuscript(null);
                                        handleEdit(m);
                                    }}
                                    className="px-4 py-2 flex items-center gap-2 text-indigo-600 border border-indigo-200 rounded-full hover:bg-indigo-50 transition"
                                >
                                    <Pencil size={16} />
                                    <span>Edit</span>
                                </button>
                                <button
                                    onClick={() => setViewingManuscript(null)}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminWrapper>
    );
};

export default Manuscripts;

// import AddManuscriptsForm from '@/AddFormComponents/AddManuscriptsForm';
// import AdminWrapper from '@/AdminWrapper/AdminWrapper';
// import EditManuscriptForm from '@/EditFormComponents/EditManuscriptForm';
// import MyTable from '@/MyTable/MyTable';
// import axios from 'axios';
// import parse from 'html-react-parser';
// import { Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
// import React, { useEffect, useMemo, useState } from 'react';

// // Small helper for the details popup
// const DetailRow = ({ label, children }) => (
//     <div className="py-3 border-b border-gray-100 last:border-b-0">
//         <div className="text-xs font-bold uppercase tracking-wide text-black mb-1">
//             {label}
//         </div>
//         <div className="text-gray-800 break-words">
//             {children || <span className="text-gray-400">—</span>}
//         </div>
//     </div>
// );

// // Renders rich text (HTML from the editor) safely via html-react-parser
// const RichText = ({ html }) => {
//     if (!html || !String(html).replace(/<[^>]*>/g, "").trim()) return null;
//     return (
//         <div className="prose prose-sm max-w-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-indigo-600 [&_a]:underline [&_p]:mb-2">
//             {parse(String(html))}
//         </div>
//     );
// };

// // Strip HTML tags for plain-text previews (table cells)
// const stripHtml = (html) => {
//     if (!html) return "";
//     return String(html)
//         .replace(/<[^>]*>/g, " ")
//         .replace(/&nbsp;/g, " ")
//         .replace(/&amp;/g, "&")
//         .replace(/&lt;/g, "<")
//         .replace(/&gt;/g, ">")
//         .replace(/\s+/g, " ")
//         .trim();
// };

// const formatDate = (value) => {
//     if (!value) return "—";
//     const d = new Date(value);
//     return isNaN(d.getTime()) ? value : d.toLocaleString();
// };

// const Manuscripts = () => {
//     const [allManuscripts, setAllManuscripts] = useState([]);
//     const [reloadTrigger, setReloadTrigger] = useState(false);
//     const [editingManuscript, setEditingManuscript] = useState(null);
//     const [showForm, setShowForm] = useState(false);
//     const [loading, setLoading] = useState(true);

//     // View details popup state
//     const [viewingManuscript, setViewingManuscript] = useState(null);

//     // Server pagination state
//     const [currentPage, setCurrentPage] = useState(1);
//     const [pageSize, setPageSize] = useState(10);
//     const [pageCount, setPageCount] = useState(1);
//     const [totalCount, setTotalCount] = useState(0);

//     const imgurl = import.meta.env.VITE_IMAGE_PATH;

//     // Fetch manuscripts (one server page at a time)
//     useEffect(() => {
//         const fetchManuscripts = async () => {
//             try {
//                 setLoading(true);
//                 const response = await axios.get(route("ourmanuscripts.index"), {
//                     params: { page: currentPage, per_page: pageSize },
//                 });

//                 const payload = response.data.manuscripts;

//                 if (Array.isArray(payload)) {
//                     // Fallback: backend not paginated yet — slice locally
//                     const total = payload.length;
//                     const lastPage = Math.max(1, Math.ceil(total / pageSize));
//                     const start = (currentPage - 1) * pageSize;
//                     setAllManuscripts(payload.slice(start, start + pageSize));
//                     setTotalCount(total);
//                     setPageCount(lastPage);
//                 } else {
//                     // Laravel paginator shape
//                     setAllManuscripts(payload?.data || []);
//                     setTotalCount(payload?.total ?? 0);
//                     setPageCount(payload?.last_page ?? 1);
//                 }
//             } catch (error) {
//                 console.error("fetching error ", error);
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchManuscripts();
//     }, [reloadTrigger, currentPage, pageSize]);

//     // Close details popup with Escape key
//     useEffect(() => {
//         if (!viewingManuscript) return;
//         const onKeyDown = (e) => {
//             if (e.key === "Escape") setViewingManuscript(null);
//         };
//         window.addEventListener("keydown", onKeyDown);
//         return () => window.removeEventListener("keydown", onKeyDown);
//     }, [viewingManuscript]);

//     // Lock background page scroll while the details popup is open
//     useEffect(() => {
//         if (!viewingManuscript) return;
//         const previousOverflow = document.body.style.overflow;
//         document.body.style.overflow = "hidden";
//         return () => {
//             document.body.style.overflow = previousOverflow;
//         }; 
//     }, [viewingManuscript]);

//     // Delete manuscript
//     const handleDelete = async (id) => {
//         if (!window.confirm("Are you sure you want to delete this manuscript?")) return;
//         try {
//             await axios.delete(route("ourmanuscripts.destroy", { id }));
//             // If we deleted the last row on a page > 1, step back one page
//             if (allManuscripts.length === 1 && currentPage > 1) {
//                 setCurrentPage((p) => p - 1);
//             } else {
//                 setReloadTrigger((prev) => !prev);
//             }
//         } catch (error) {
//             console.log("Error deleting manuscript", error);
//         }
//     };

//     // Open details popup
//     const handleView = (manuscript) => {
//         setViewingManuscript(manuscript);
//     };

//     // Start editing
//     const handleEdit = (manuscript) => {
//         setEditingManuscript(manuscript);
//     };

//     const handlePageSizeChange = (newSize) => {
//         setPageSize(newSize);
//         setCurrentPage(1);
//     };

//     // Table columns
//     const columns = useMemo(
//         () => [
//             {
//                 Header: "ID",
//                 accessor: "id",
//                 Cell: ({ value }) => (
//                     <span className="font-mono text-gray-600">{value}</span>
//                 ),
//             },
//             {
//                 Header: "Image",
//                 accessor: "image",
//                 disableSortBy: true,
//                 Cell: ({ row }) => {
//                     const m = row.original;
//                     return m.image ? (
//                         <img
//                             src={`${imgurl}/${m.image}`}
//                             alt={m.title}
//                             className="w-14 h-14 object-cover rounded"
//                         />
//                     ) : (
//                         <div className="w-14 h-14 bg-gray-100 rounded flex items-center justify-center text-[10px] text-gray-400 text-center leading-tight">
//                             No image
//                         </div>
//                     );
//                 },
//             },
//             {
//                 Header: "Title",
//                 accessor: "title",
//                 Cell: ({ value }) => (
//                     <span className="font-medium text-gray-800">{value}</span>
//                 ),
//             },
//             {
//                 Header: "Subject",
//                 accessor: "subject",
//                 Cell: ({ value }) => (
//                     <span className="block max-w-[160px] truncate text-gray-600">
//                         {value || "—"}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Collection",
//                 accessor: "collection",
//                 Cell: ({ value }) => (
//                     <span className="block max-w-[160px] truncate text-gray-600">
//                         {value || "—"}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Script",
//                 accessor: "script",
//                 Cell: ({ value }) => (
//                     <span className="block max-w-[160px] truncate text-gray-600">
//                         {value || "—"}
//                     </span>
//                 ),
//             },
//             // {
//             //     Header: "Beginning",
//             //     accessor: "beginning",
//             //     Cell: ({ value }) => (
//             //         <span className="block max-w-[200px] truncate text-gray-600">
//             //             {stripHtml(value)}
//             //         </span>
//             //     ),
//             // },
//             // {
//             //     Header: "Ending",
//             //     accessor: "ending",
//             //     Cell: ({ value }) => (
//             //         <span className="block max-w-[200px] truncate text-gray-600">
//             //             {stripHtml(value)}
//             //         </span>
//             //     ),
//             // },
//             {
//                 Header: "Status",
//                 accessor: "status",
//                 Cell: ({ value }) => (
//                     <span
//                         className={`px-2 py-1 rounded-full text-xs ${
//                             value === "published"
//                                 ? "bg-green-100 text-green-700"
//                                 : "bg-yellow-100 text-yellow-700"
//                         }`}
//                     >
//                         {value || "draft"}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Actions",
//                 id: "actions",
//                 disableSortBy: true,
//                 Cell: ({ row }) => (
//                     <div className="flex justify-end gap-2">
//                         <button
//                             onClick={() => handleView(row.original)}
//                             className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full"
//                             title="View details"
//                         >
//                             <Eye size={16} />
//                         </button>
//                         <button
//                             onClick={() => handleEdit(row.original)}
//                             className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full"
//                             title="Edit"
//                         >
//                             <Pencil size={16} />
//                         </button>
//                         <button
//                             onClick={() => handleDelete(row.original.id)}
//                             className="p-2 text-red-600 hover:bg-red-50 rounded-full"
//                             title="Delete"
//                         >
//                             <Trash2 size={16} />
//                         </button>
//                     </div>
//                 ),
//             },
//         ],
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//         [imgurl, allManuscripts, currentPage],
//     );

//     return (
//         <AdminWrapper>
//             <div className="mb-8 flex justify-between items-center">
//                 <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">
//                     Manuscript Management
//                 </h1>
//                 <button
//                     onClick={() => {
//                         setEditingManuscript(null);
//                         setShowForm(true);
//                     }}
//                     className="px-4 py-2 flex items-center gap-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
//                 >
//                     <Plus size={18} />
//                     <span>Create</span>
//                 </button>
//             </div>

//             <div className={loading ? "opacity-60 pointer-events-none transition-opacity" : "transition-opacity"}>
//                 <MyTable
//                     columns={columns}
//                     data={allManuscripts}
//                     currentPage={currentPage}
//                     pageCount={pageCount}
//                     pageSize={pageSize}
//                     totalCount={totalCount}
//                     onPageChange={setCurrentPage}
//                     onPageSizeChange={handlePageSizeChange}
//                 />
//             </div>

//             {/* Add form */}
//             <AddManuscriptsForm
//                 showForm={showForm}
//                 setShowForm={setShowForm}
//                 setReloadTrigger={setReloadTrigger}
//             />

//             {/* Edit form */}
//             <EditManuscriptForm
//                 editingManuscript={editingManuscript}
//                 setEditingManuscript={setEditingManuscript}
//                 setReloadTrigger={setReloadTrigger}
//             />

//             {/* Manuscript details popup (closes only via X, Close button, or Escape) */}
//             {viewingManuscript && (
//                 <div className="fixed inset-0 z-50 flex items-center backdrop-blur-sm justify-center bg-black/50 p-4">
//                     <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-xl shadow-xl">
//                         {/* Header */}
//                         <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
//                             <h2 className="text-xl font-bold text-gray-800">
//                                 {viewingManuscript.title} Popup
//                             </h2>
//                             <button
//                                 onClick={() => setViewingManuscript(null)}
//                                 className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
//                                 title="Close"
//                             >
//                                 <X size={18} />
//                             </button>
//                         </div>

//                         {/* Body */}
//                         <div className="px-6 py-4 overflow-y-auto">
//                             {viewingManuscript.image && (
//                                 <img
//                                     src={`${imgurl}/${viewingManuscript.image}`}
//                                     alt={viewingManuscript.title}
//                                     className="w-full max-h-72 object-contain rounded-lg bg-gray-50 mb-4"
//                                 />
//                             )}

//                             <DetailRow label="Title">{viewingManuscript.title}</DetailRow>

//                             <DetailRow label="Subject">{viewingManuscript.subject}</DetailRow>

//                             <DetailRow label="Collection">{viewingManuscript.collection}</DetailRow>

//                             <DetailRow label="Script">{viewingManuscript.script}</DetailRow>

//                             <DetailRow label="Status">
//                                 <span
//                                     className={`px-2 py-1 rounded-full text-xs ${
//                                         viewingManuscript.status === "published"
//                                             ? "bg-green-100 text-green-700"
//                                             : "bg-yellow-100 text-yellow-700"
//                                     }`}
//                                 >
//                                     {viewingManuscript.status || "draft"}
//                                 </span>
//                             </DetailRow>

//                             <DetailRow label="Description">
//                                 <RichText html={viewingManuscript.description} />
//                             </DetailRow>

//                             <DetailRow label="Beginning">
//                                 <RichText html={viewingManuscript.beginning} />
//                             </DetailRow>

//                             <DetailRow label="Ending">
//                                 <RichText html={viewingManuscript.ending} />
//                             </DetailRow>

//                             <DetailRow label="Note">
//                                 <RichText html={viewingManuscript.note} />
//                             </DetailRow>
//                         </div>

//                         {/* Footer */}
//                         <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-gray-200">
//                             <div className="text-xs text-gray-500 space-y-1">
//                                 <div>
//                                     <span className="font-semibold uppercase tracking-wide">
//                                         Created At:
//                                     </span>{" "}
//                                     {formatDate(viewingManuscript.created_at)}
//                                 </div>
//                                 <div>
//                                     <span className="font-semibold uppercase tracking-wide">
//                                         Updated At:
//                                     </span>{" "}
//                                     {formatDate(viewingManuscript.updated_at)}
//                                 </div>
//                             </div>

//                             <div className="flex gap-2">
//                                 <button
//                                     onClick={() => {
//                                         const m = viewingManuscript;
//                                         setViewingManuscript(null);
//                                         handleEdit(m);
//                                     }}
//                                     className="px-4 py-2 flex items-center gap-2 text-indigo-600 border border-indigo-200 rounded-full hover:bg-indigo-50 transition"
//                                 >
//                                     <Pencil size={16} />
//                                     <span>Edit</span>
//                                 </button>
//                                 <button
//                                     onClick={() => setViewingManuscript(null)}
//                                     className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
//                                 >
//                                     Close
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </AdminWrapper>
//     );
// };

// export default Manuscripts;



// import AddManuscriptsForm from '@/AddFormComponents/AddManuscriptsForm';
// import AdminWrapper from '@/AdminWrapper/AdminWrapper';
// import EditManuscriptForm from '@/EditFormComponents/EditManuscriptForm';
// import MyTable from '@/MyTable/MyTable';
// import axios from 'axios';
// import parse from 'html-react-parser';
// import { Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
// import React, { useEffect, useMemo, useState } from 'react';

// // Small helper for the details popup
// const DetailRow = ({ label, children }) => (
//     <div className="py-3 border-b border-gray-100 last:border-b-0">
//         <div className="text-xs font-bold uppercase tracking-wide text-black mb-1">
//             {label}
//         </div>
//         <div className="text-gray-800 break-words">
//             {children || <span className="text-gray-400">—</span>}
//         </div>
//     </div>
// );

// // Renders rich text (HTML from the editor) safely via html-react-parser
// const RichText = ({ html }) => {
//     if (!html || !String(html).replace(/<[^>]*>/g, "").trim()) return null;
//     return (
//         <div className="prose prose-sm max-w-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-indigo-600 [&_a]:underline [&_p]:mb-2">
//             {parse(String(html))}
//         </div>
//     );
// };

// // Strip HTML tags for plain-text previews (table cells)
// const stripHtml = (html) => {
//     if (!html) return "";
//     return String(html)
//         .replace(/<[^>]*>/g, " ")
//         .replace(/&nbsp;/g, " ")
//         .replace(/&amp;/g, "&")
//         .replace(/&lt;/g, "<")
//         .replace(/&gt;/g, ">")
//         .replace(/\s+/g, " ")
//         .trim();
// };

// const formatDate = (value) => {
//     if (!value) return "—";
//     const d = new Date(value);
//     return isNaN(d.getTime()) ? value : d.toLocaleString();
// };

// const Manuscripts = () => {
//     const [allManuscripts, setAllManuscripts] = useState([]);
//     const [reloadTrigger, setReloadTrigger] = useState(false);
//     const [editingManuscript, setEditingManuscript] = useState(null);
//     const [showForm, setShowForm] = useState(false);
//     const [loading, setLoading] = useState(true);

//     // View details popup state
//     const [viewingManuscript, setViewingManuscript] = useState(null);

//     // Server pagination state
//     const [currentPage, setCurrentPage] = useState(1);
//     const [pageSize, setPageSize] = useState(10);
//     const [pageCount, setPageCount] = useState(1);
//     const [totalCount, setTotalCount] = useState(0);

//     const imgurl = import.meta.env.VITE_IMAGE_PATH;

//     // Fetch manuscripts (one server page at a time)
//     useEffect(() => {
//         const fetchManuscripts = async () => {
//             try {
//                 setLoading(true);
//                 const response = await axios.get(route("ourmanuscripts.index"), {
//                     params: { page: currentPage, per_page: pageSize },
//                 });

//                 const payload = response.data.manuscripts;

//                 if (Array.isArray(payload)) {
//                     // Fallback: backend not paginated yet — slice locally
//                     const total = payload.length;
//                     const lastPage = Math.max(1, Math.ceil(total / pageSize));
//                     const start = (currentPage - 1) * pageSize;
//                     setAllManuscripts(payload.slice(start, start + pageSize));
//                     setTotalCount(total);
//                     setPageCount(lastPage);
//                 } else {
//                     // Laravel paginator shape
//                     setAllManuscripts(payload?.data || []);
//                     setTotalCount(payload?.total ?? 0);
//                     setPageCount(payload?.last_page ?? 1);
//                 }
//             } catch (error) {
//                 console.error("fetching error ", error);
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchManuscripts();
//     }, [reloadTrigger, currentPage, pageSize]);

//     // Close details popup with Escape key
//     useEffect(() => {
//         if (!viewingManuscript) return;
//         const onKeyDown = (e) => {
//             if (e.key === "Escape") setViewingManuscript(null);
//         };
//         window.addEventListener("keydown", onKeyDown);
//         return () => window.removeEventListener("keydown", onKeyDown);
//     }, [viewingManuscript]);

//     // Lock background page scroll while the details popup is open
//     useEffect(() => {
//         if (!viewingManuscript) return;
//         const previousOverflow = document.body.style.overflow;
//         document.body.style.overflow = "hidden";
//         return () => {
//             document.body.style.overflow = previousOverflow;
//         };
//     }, [viewingManuscript]);

//     // Delete manuscript
//     const handleDelete = async (id) => {
//         if (!window.confirm("Are you sure you want to delete this manuscript?")) return;
//         try {
//             await axios.delete(route("ourmanuscripts.destroy", { id }));
//             // If we deleted the last row on a page > 1, step back one page
//             if (allManuscripts.length === 1 && currentPage > 1) {
//                 setCurrentPage((p) => p - 1);
//             } else {
//                 setReloadTrigger((prev) => !prev);
//             }
//         } catch (error) {
//             console.log("Error deleting manuscript", error);
//         }
//     };

//     // Open details popup
//     const handleView = (manuscript) => {
//         setViewingManuscript(manuscript);
//     };

//     // Start editing
//     const handleEdit = (manuscript) => {
//         setEditingManuscript(manuscript);
//     };

//     const handlePageSizeChange = (newSize) => {
//         setPageSize(newSize);
//         setCurrentPage(1);
//     };

//     // Table columns
//     const columns = useMemo(
//         () => [
//             {
//                 Header: "ID",
//                 accessor: "id",
//                 Cell: ({ value }) => (
//                     <span className="font-mono text-gray-600">{value}</span>
//                 ),
//             },
//             {
//                 Header: "Image",
//                 accessor: "image",
//                 disableSortBy: true,
//                 Cell: ({ row }) => {
//                     const m = row.original;
//                     return m.image ? (
//                         <img
//                             src={`${imgurl}/${m.image}`}
//                             alt={m.title}
//                             className="w-14 h-14 object-cover rounded"
//                         />
//                     ) : (
//                         <div className="w-14 h-14 bg-gray-100 rounded flex items-center justify-center text-[10px] text-gray-400 text-center leading-tight">
//                             No image
//                         </div>
//                     );
//                 },
//             },
//             {
//                 Header: "Title",
//                 accessor: "title",
//                 Cell: ({ value }) => (
//                     <span className="font-medium text-gray-800">{value}</span>
//                 ),
//             },
//             {
//                 Header: "Beginning",
//                 accessor: "beginning",
//                 Cell: ({ value }) => (
//                     <span className="block max-w-[200px] truncate text-gray-600">
//                         {stripHtml(value)}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Ending",
//                 accessor: "ending",
//                 Cell: ({ value }) => (
//                     <span className="block max-w-[200px] truncate text-gray-600">
//                         {stripHtml(value)}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Status",
//                 accessor: "status",
//                 Cell: ({ value }) => (
//                     <span
//                         className={`px-2 py-1 rounded-full text-xs ${
//                             value === "published"
//                                 ? "bg-green-100 text-green-700"
//                                 : "bg-yellow-100 text-yellow-700"
//                         }`}
//                     >
//                         {value || "draft"}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Actions",
//                 id: "actions",
//                 disableSortBy: true,
//                 Cell: ({ row }) => (
//                     <div className="flex justify-end gap-2">
//                         <button
//                             onClick={() => handleView(row.original)}
//                             className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full"
//                             title="View details"
//                         >
//                             <Eye size={16} />
//                         </button>
//                         <button
//                             onClick={() => handleEdit(row.original)}
//                             className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full"
//                             title="Edit"
//                         >
//                             <Pencil size={16} />
//                         </button>
//                         <button
//                             onClick={() => handleDelete(row.original.id)}
//                             className="p-2 text-red-600 hover:bg-red-50 rounded-full"
//                             title="Delete"
//                         >
//                             <Trash2 size={16} />
//                         </button>
//                     </div>
//                 ),
//             },
//         ],
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//         [imgurl, allManuscripts, currentPage],
//     );

//     return (
//         <AdminWrapper>
//             <div className="mb-8 flex justify-between items-center">
//                 <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">
//                     Manuscript Management
//                 </h1>
//                 <button
//                     onClick={() => {
//                         setEditingManuscript(null);
//                         setShowForm(true);
//                     }}
//                     className="px-4 py-2 flex items-center gap-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
//                 >
//                     <Plus size={18} />
//                     <span>Create</span>
//                 </button>
//             </div>

//             <div className={loading ? "opacity-60 pointer-events-none transition-opacity" : "transition-opacity"}>
//                 <MyTable
//                     columns={columns}
//                     data={allManuscripts}
//                     currentPage={currentPage}
//                     pageCount={pageCount}
//                     pageSize={pageSize}
//                     totalCount={totalCount}
//                     onPageChange={setCurrentPage}
//                     onPageSizeChange={handlePageSizeChange}
//                 />
//             </div>

//             {/* Add form */}
//             <AddManuscriptsForm
//                 showForm={showForm}
//                 setShowForm={setShowForm}
//                 setReloadTrigger={setReloadTrigger}
//             />

//             {/* Edit form */}
//             <EditManuscriptForm
//                 editingManuscript={editingManuscript}
//                 setEditingManuscript={setEditingManuscript}
//                 setReloadTrigger={setReloadTrigger}
//             />

//             {/* Manuscript details popup (closes only via X, Close button, or Escape) */}
//             {viewingManuscript && (
//                 <div className="fixed inset-0 z-50 flex items-center backdrop-blur-sm justify-center bg-black/50 p-4">
//                     <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-xl shadow-xl">
//                         {/* Header */}
//                         <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
//                             <h2 className="text-xl font-bold text-gray-800">
//                                 {viewingManuscript.title} Popup
//                             </h2>
//                             <button
//                                 onClick={() => setViewingManuscript(null)}
//                                 className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
//                                 title="Close"
//                             >
//                                 <X size={18} />
//                             </button>
//                         </div>

//                         {/* Body */}
//                         <div className="px-6 py-4 overflow-y-auto">
//                             {viewingManuscript.image && (
//                                 <img
//                                     src={`${imgurl}/${viewingManuscript.image}`}
//                                     alt={viewingManuscript.title}
//                                     className="w-full max-h-72 object-contain rounded-lg bg-gray-50 mb-4"
//                                 />
//                             )}

//                             <DetailRow label="Title">{viewingManuscript.title}</DetailRow>

//                             <DetailRow label="Status">
//                                 <span
//                                     className={`px-2 py-1 rounded-full text-xs ${
//                                         viewingManuscript.status === "published"
//                                             ? "bg-green-100 text-green-700"
//                                             : "bg-yellow-100 text-yellow-700"
//                                     }`}
//                                 >
//                                     {viewingManuscript.status || "draft"}
//                                 </span>
//                             </DetailRow>

//                             <DetailRow label="Description">
//                                 <RichText html={viewingManuscript.description} />
//                             </DetailRow>

//                             <DetailRow label="Beginning">
//                                 <RichText html={viewingManuscript.beginning} />
//                             </DetailRow>

//                             <DetailRow label="Ending">
//                                 <RichText html={viewingManuscript.ending} />
//                             </DetailRow>

//                             <DetailRow label="Note">
//                                 <RichText html={viewingManuscript.note} />
//                             </DetailRow>
//                         </div>

//                         {/* Footer */}
//                         <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-gray-200">
//                             <div className="text-xs text-gray-500 space-y-1">
//                                 <div>
//                                     <span className="font-semibold uppercase tracking-wide">
//                                         Created At:
//                                     </span>{" "}
//                                     {formatDate(viewingManuscript.created_at)}
//                                 </div>
//                                 <div>
//                                     <span className="font-semibold uppercase tracking-wide">
//                                         Updated At:
//                                     </span>{" "}
//                                     {formatDate(viewingManuscript.updated_at)}
//                                 </div>
//                             </div>

//                             <div className="flex gap-2">
//                                 <button
//                                     onClick={() => {
//                                         const m = viewingManuscript;
//                                         setViewingManuscript(null);
//                                         handleEdit(m);
//                                     }}
//                                     className="px-4 py-2 flex items-center gap-2 text-indigo-600 border border-indigo-200 rounded-full hover:bg-indigo-50 transition"
//                                 >
//                                     <Pencil size={16} />
//                                     <span>Edit</span>
//                                 </button>
//                                 <button
//                                     onClick={() => setViewingManuscript(null)}
//                                     className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
//                                 >
//                                     Close
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </AdminWrapper>
//     );
// };

// export default Manuscripts;


// import AddManuscriptsForm from '@/AddFormComponents/AddManuscriptsForm';
// import AdminWrapper from '@/AdminWrapper/AdminWrapper';
// import EditManuscriptForm from '@/EditFormComponents/EditManuscriptForm';
// import MyTable from '@/MyTable/MyTable';
// import axios from 'axios';
// import parse from 'html-react-parser';
// import { Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
// import React, { useEffect, useMemo, useState } from 'react';

// // Small helper for the details popup
// const DetailRow = ({ label, children }) => (
//     <div className="py-3 border-b border-gray-100 last:border-b-0">
//         <div className="text-xs font-bold uppercase tracking-wide text-black mb-1">
//             {label}
//         </div>
//         <div className="text-gray-800 break-words">
//             {children || <span className="text-gray-400">—</span>}
//         </div>
//     </div>
// );

// // Renders rich text (HTML from the editor) safely via html-react-parser
// const RichText = ({ html }) => {
//     if (!html || !String(html).replace(/<[^>]*>/g, "").trim()) return null;
//     return (
//         <div className="prose prose-sm max-w-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-indigo-600 [&_a]:underline [&_p]:mb-2">
//             {parse(String(html))}
//         </div>
//     );
// };

// // Strip HTML tags for plain-text previews (table cells)
// const stripHtml = (html) => {
//     if (!html) return "";
//     return String(html)
//         .replace(/<[^>]*>/g, " ")
//         .replace(/&nbsp;/g, " ")
//         .replace(/&amp;/g, "&")
//         .replace(/&lt;/g, "<")
//         .replace(/&gt;/g, ">")
//         .replace(/\s+/g, " ")
//         .trim();
// };

// const formatDate = (value) => {
//     if (!value) return "—";
//     const d = new Date(value);
//     return isNaN(d.getTime()) ? value : d.toLocaleString();
// };

// const Manuscripts = () => {
//     const [allManuscripts, setAllManuscripts] = useState([]);
//     const [reloadTrigger, setReloadTrigger] = useState(false);
//     const [editingManuscript, setEditingManuscript] = useState(null);
//     const [showForm, setShowForm] = useState(false);
//     const [loading, setLoading] = useState(true);

//     // View details popup state
//     const [viewingManuscript, setViewingManuscript] = useState(null);

//     // Server pagination state
//     const [currentPage, setCurrentPage] = useState(1);
//     const [pageSize, setPageSize] = useState(10);
//     const [pageCount, setPageCount] = useState(1);
//     const [totalCount, setTotalCount] = useState(0);

//     const imgurl = import.meta.env.VITE_IMAGE_PATH;

//     // Fetch manuscripts (one server page at a time)
//     useEffect(() => {
//         const fetchManuscripts = async () => {
//             try {
//                 setLoading(true);
//                 const response = await axios.get(route("ourmanuscripts.index"), {
//                     params: { page: currentPage, per_page: pageSize },
//                 });

//                 const payload = response.data.manuscripts;

//                 if (Array.isArray(payload)) {
//                     // Fallback: backend not paginated yet — slice locally
//                     const total = payload.length;
//                     const lastPage = Math.max(1, Math.ceil(total / pageSize));
//                     const start = (currentPage - 1) * pageSize;
//                     setAllManuscripts(payload.slice(start, start + pageSize));
//                     setTotalCount(total);
//                     setPageCount(lastPage);
//                 } else {
//                     // Laravel paginator shape
//                     setAllManuscripts(payload?.data || []);
//                     setTotalCount(payload?.total ?? 0);
//                     setPageCount(payload?.last_page ?? 1);
//                 }
//             } catch (error) {
//                 console.error("fetching error ", error);
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchManuscripts();
//     }, [reloadTrigger, currentPage, pageSize]);

//     // Close details popup with Escape key
//     useEffect(() => {
//         if (!viewingManuscript) return;
//         const onKeyDown = (e) => {
//             if (e.key === "Escape") setViewingManuscript(null);
//         };
//         window.addEventListener("keydown", onKeyDown);
//         return () => window.removeEventListener("keydown", onKeyDown);
//     }, [viewingManuscript]);

//     // Delete manuscript
//     const handleDelete = async (id) => {
//         if (!window.confirm("Are you sure you want to delete this manuscript?")) return;
//         try {
//             await axios.delete(route("ourmanuscripts.destroy", { id }));
//             // If we deleted the last row on a page > 1, step back one page
//             if (allManuscripts.length === 1 && currentPage > 1) {
//                 setCurrentPage((p) => p - 1);
//             } else {
//                 setReloadTrigger((prev) => !prev);
//             }
//         } catch (error) {
//             console.log("Error deleting manuscript", error);
//         }
//     };

//     // Open details popup
//     const handleView = (manuscript) => {
//         setViewingManuscript(manuscript);
//     };

//     // Start editing
//     const handleEdit = (manuscript) => {
//         setEditingManuscript(manuscript);
//     };

//     const handlePageSizeChange = (newSize) => {
//         setPageSize(newSize);
//         setCurrentPage(1);
//     };

//     // Table columns
//     const columns = useMemo(
//         () => [
//             {
//                 Header: "ID",
//                 accessor: "id",
//                 Cell: ({ value }) => (
//                     <span className="font-mono text-gray-600">{value}</span>
//                 ),
//             },
//             {
//     Header: "Image",
//     accessor: "image",
//     disableSortBy: true,
//     Cell: ({ row }) => {
//         const m = row.original;
//         return m.image ? (
//             <img
//                 src={`${imgurl}/${m.image}`}
//                 alt={m.title}
//                 className="w-14 h-14 object-cover rounded"
//             />
//         ) : (
//             <div className="w-14 h-14 bg-gray-100 rounded flex items-center justify-center text-[10px] text-gray-400 text-center leading-tight">
//                 No image
//             </div>
//         );
//     },
// },
//             {
//                 Header: "Title",
//                 accessor: "title",
//                 Cell: ({ value }) => (
//                     <span className="font-medium text-gray-800">{value}</span>
//                 ),
//             },
//             {
//                 Header: "Beginning",
//                 accessor: "beginning",
//                 Cell: ({ value }) => (
//                     <span className="block max-w-[200px] truncate text-gray-600">
//                         {stripHtml(value)}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Ending",
//                 accessor: "ending",
//                 Cell: ({ value }) => (
//                     <span className="block max-w-[200px] truncate text-gray-600">
//                         {stripHtml(value)}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Status",
//                 accessor: "status",
//                 Cell: ({ value }) => (
//                     <span
//                         className={`px-2 py-1 rounded-full text-xs ${
//                             value === "published"
//                                 ? "bg-green-100 text-green-700"
//                                 : "bg-yellow-100 text-yellow-700"
//                         }`}
//                     >
//                         {value || "draft"}
//                     </span>
//                 ),
//             },
//             {
//                 Header: "Actions",
//                 id: "actions",
//                 disableSortBy: true,
//                 Cell: ({ row }) => (
//                     <div className="flex justify-end gap-2">
//                         <button
//                             onClick={() => handleView(row.original)}
//                             className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full"
//                             title="View details"
//                         >
//                             <Eye size={16} />
//                         </button>
//                         <button
//                             onClick={() => handleEdit(row.original)}
//                             className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full"
//                             title="Edit"
//                         >
//                             <Pencil size={16} />
//                         </button>
//                         <button
//                             onClick={() => handleDelete(row.original.id)}
//                             className="p-2 text-red-600 hover:bg-red-50 rounded-full"
//                             title="Delete"
//                         >
//                             <Trash2 size={16} />
//                         </button>
//                     </div>
//                 ),
//             },
//         ],
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//         [imgurl, allManuscripts, currentPage],
//     );

//     return (
//         <AdminWrapper>
//             <div className="mb-8 flex justify-between items-center">
//                 <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">
//                     Manuscript Management
//                 </h1>
//                 <button
//                     onClick={() => {
//                         setEditingManuscript(null);
//                         setShowForm(true);
//                     }}
//                     className="px-4 py-2 flex items-center gap-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
//                 >
//                     <Plus size={18} />
//                     <span>Create</span>
//                 </button>
//             </div>

//             <div className={loading ? "opacity-60 pointer-events-none transition-opacity" : "transition-opacity"}>
//                 <MyTable
//                     columns={columns}
//                     data={allManuscripts}
//                     currentPage={currentPage}
//                     pageCount={pageCount}
//                     pageSize={pageSize}
//                     totalCount={totalCount}
//                     onPageChange={setCurrentPage}
//                     onPageSizeChange={handlePageSizeChange}
//                 />
//             </div>

//             {/* Add form */}
//             <AddManuscriptsForm
//                 showForm={showForm}
//                 setShowForm={setShowForm}
//                 setReloadTrigger={setReloadTrigger}
//             />

//             {/* Edit form */}
//             <EditManuscriptForm
//                 editingManuscript={editingManuscript}
//                 setEditingManuscript={setEditingManuscript}
//                 setReloadTrigger={setReloadTrigger}
//             />

//             {/* Manuscript details popup */}
//             {viewingManuscript && (
//                 <div
//                     className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
//                     onClick={() => setViewingManuscript(null)}
//                 >
//                     <div
//                         className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-xl shadow-xl"
//                         onClick={(e) => e.stopPropagation()}
//                     >
//                         {/* Header */}
//                         <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
//                             <h2 className="text-xl font-bold text-gray-800">
//                                 {viewingManuscript.title} Popup
//                             </h2>
//                             <button
//                                 onClick={() => setViewingManuscript(null)}
//                                 className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
//                                 title="Close"
//                             >
//                                 <X size={18} />
//                             </button>
//                         </div>

//                         {/* Body */}
//                         <div className="px-6 py-4 overflow-y-auto">
//                             {viewingManuscript.image && (
//                                 <img
//                                     src={`${imgurl}/${viewingManuscript.image}`}
//                                     alt={viewingManuscript.title}
//                                     className="w-full max-h-72 object-contain rounded-lg bg-gray-50 mb-4"
//                                 />
//                             )}

//                             <DetailRow label="Title">{viewingManuscript.title}</DetailRow>

//                             <DetailRow label="Status">
//                                 <span
//                                     className={`px-2 py-1 rounded-full text-xs ${
//                                         viewingManuscript.status === "published"
//                                             ? "bg-green-100 text-green-700"
//                                             : "bg-yellow-100 text-yellow-700"
//                                     }`}
//                                 >
//                                     {viewingManuscript.status || "draft"}
//                                 </span>
//                             </DetailRow>

//                             <DetailRow label="Description">
//                                 <RichText html={viewingManuscript.description} />
//                             </DetailRow>

//                             <DetailRow label="Beginning">
//                                 <RichText html={viewingManuscript.beginning} />
//                             </DetailRow>

//                             <DetailRow label="Ending">
//                                 <RichText html={viewingManuscript.ending} />
//                             </DetailRow>

//                             <DetailRow label="Note">
//                                 <RichText html={viewingManuscript.note} />
//                             </DetailRow>
//                         </div>

//                         {/* Footer */}
//                         <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-gray-200">
//                             <div className="text-xs text-gray-500 space-y-1">
//                                 <div>
//                                     <span className="font-semibold uppercase tracking-wide">
//                                         Created At:
//                                     </span>{" "}
//                                     {formatDate(viewingManuscript.created_at)}
//                                 </div>
//                                 <div>
//                                     <span className="font-semibold uppercase tracking-wide">
//                                         Updated At:
//                                     </span>{" "}
//                                     {formatDate(viewingManuscript.updated_at)}
//                                 </div>
//                             </div>

//                             <div className="flex gap-2">
//                                 <button
//                                     onClick={() => {
//                                         const m = viewingManuscript;
//                                         setViewingManuscript(null);
//                                         handleEdit(m);
//                                     }}
//                                     className="px-4 py-2 flex items-center gap-2 text-indigo-600 border border-indigo-200 rounded-full hover:bg-indigo-50 transition"
//                                 >
//                                     <Pencil size={16} />
//                                     <span>Edit</span>
//                                 </button>
//                                 <button
//                                     onClick={() => setViewingManuscript(null)}
//                                     className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
//                                 >
//                                     Close
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </AdminWrapper>
//     );
// };

// export default Manuscripts;

import React, { useState } from 'react'
import { useDeleteBusCompanyMutation, useGetBusCompaniesQuery } from '../../../store/api/BusCompanyApi';
import toast from 'react-hot-toast';
import { Building2, ChevronLeft, ChevronRight, Eye, Filter, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from "react-router";


const BusCompanyList = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [is_active, setIsActive] = useState(true)

  const { data, isLoading, isError } = useGetBusCompaniesQuery({ page, search, is_active });
  const [deleteBusCompany] = useDeleteBusCompanyMutation();

  const BusCompanies = data?.items ?? []
  const total = data?.total ?? 0;
  const currentPage = data?.page ?? page;
  const pageSize = data?.size ?? 10;
  const totalPages = data?.total_pages ?? Math.max(Math.ceil(total / pageSize), 1);


  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };


  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteBusCompany(id).unwrap();
      toast.success("BusCompany deleted successfully");
    } catch (error) {
      toast.error(error?.data?.detail || "Failed to delete user");
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  const handleActiveFilterChange = () => {
    setIsActive((prev) => !prev)
    setPage(1)
  }


  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 text-4xl mb-4">⚠</div>
        <h2 className="text-lg font-semibold text-foreground">Failed to load users</h2>
        <p className="text-sm text-muted-foreground mt-1">
          There was an error fetching the bus company list.
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bus Companies</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage all registered bus company in the system
          </p>
        </div>
        <Link
          to="/bus-companies/new"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Bus Company
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search bus companies..."
            className="w-full bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
          />
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <button
            type="button"
            role="switch"
            aria-checked={is_active}
            onClick={handleActiveFilterChange}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${is_active ? "bg-primary" : "bg-border"
              }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${is_active ? "translate-x-6" : "translate-x-1"
                }`}
            />
          </button>
          <span className="text-sm font-medium text-foreground">Active Bus Companies Only</span>
        </label>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className='overflow-x-auto'>
          <table className='w-full min-w-175'>
            <thead>
              <tr className="bg-secondary/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Name
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Phone Number
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Email
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Address
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Logo
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className='divide-y divide-border'>
              {BusCompanies.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <Building2 className="w-12 h-12 text-muted-foreground/50 mb-3" />
                      <p className="text-sm text-muted-foreground">No users found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                BusCompanies.map((company) => (
                  <tr key={company.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-foreground">{company.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        {company.contact_phone}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        {company.email}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        {company.address}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <img
                        src={company.logo_url}
                        alt="Logo"
                        className="w-15 h-15 object-fit rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0"
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${company.is_active
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                          : "bg-red-500/10 text-red-500 border-red-500/20"
                          }`}
                      >
                        {company.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/bus-companies/${company.id}`}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/bus-companies/${company.id}/edit`}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(company.id)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-secondary transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {Math.min((currentPage - 1) * pageSize + 1, total)}-
                {Math.min(currentPage * pageSize, total)}
              </span>{" "}
              of <span className="font-medium text-foreground">{total}</span> companies
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(Math.max(0, currentPage - 3), currentPage + 2)
                .map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${p === currentPage
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary border border-border"
                      }`}
                  >
                    {p}
                  </button>
                ))}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>



    </div>
  )
}

export default BusCompanyList
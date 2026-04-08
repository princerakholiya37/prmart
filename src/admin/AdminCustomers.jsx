import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaSearch,
  FaUsers,
} from "react-icons/fa";
import { fetchCustomers } from "../services/customers";

export default function AdminCustomers() {
  const visibleCustomerCount = 6;
  const { adminUser } = useOutletContext();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [customerWindowStart, setCustomerWindowStart] = useState(0);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const customerList = await fetchCustomers();
        setCustomers(customerList);
        if (customerList.length) {
          setSelectedCustomerId(customerList[0].id);
        }
      } catch (error) {
        console.error("Failed to load customers", error);
        setErrorMessage(error.message || "Unable to load customers right now.");
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return customers.filter((customer) => {
      if (!normalizedSearch) {
        return true;
      }

      return (
        customer.name?.toLowerCase().includes(normalizedSearch) ||
        customer.email?.toLowerCase().includes(normalizedSearch) ||
        customer.mobile?.toLowerCase().includes(normalizedSearch) ||
        customer.city?.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [customers, search]);

  useEffect(() => {
    setCustomerWindowStart(0);
  }, [search]);

  useEffect(() => {
    const maxStartIndex = Math.max(
      filteredCustomers.length - visibleCustomerCount,
      0,
    );

    if (customerWindowStart > maxStartIndex) {
      setCustomerWindowStart(maxStartIndex);
    }
  }, [customerWindowStart, filteredCustomers.length, visibleCustomerCount]);

  useEffect(() => {
    if (!filteredCustomers.length) {
      setSelectedCustomerId(null);
      return;
    }

    if (!filteredCustomers.some((customer) => customer.id === selectedCustomerId)) {
      setSelectedCustomerId(filteredCustomers[0].id);
    }
  }, [filteredCustomers, selectedCustomerId]);

  const selectedCustomer =
    filteredCustomers.find((customer) => customer.id === selectedCustomerId) || null;

  const visibleCustomers = useMemo(
    () =>
      filteredCustomers.slice(
        customerWindowStart,
        customerWindowStart + visibleCustomerCount,
      ),
    [customerWindowStart, filteredCustomers, visibleCustomerCount],
  );

  const canSlideCustomers = filteredCustomers.length > visibleCustomerCount;
  const maxCustomerStartIndex = Math.max(
    filteredCustomers.length - visibleCustomerCount,
    0,
  );

  if (!adminUser || loading) {
    return null;
  }

  return (
      <div className="space-y-6">
        <header className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                Customer Management
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
                View customer profiles, contact details, and order value
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.6rem] bg-[#fff5f8] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[#9d245a]">
                  Total customers
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {customers.length}
                </p>
              </div>
              <div className="rounded-[1.6rem] bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Active buyers
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {customers.filter((customer) => customer.orders_count > 0).length}
                </p>
              </div>
            </div>
          </div>
        </header>

        {errorMessage ? (
          <div className="rounded-[2rem] border border-[#f0c2d4] bg-white p-8 text-center shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {errorMessage}
          </div>
        ) : (
          <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
            <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff1f6] text-[#9d245a]">
                  <FaUsers />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                    Customer List
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                    Search and select
                  </h3>
                </div>
              </div>

              <div className="relative mt-6">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name, email, mobile, city"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#9d245a]"
                />
              </div>

              <div className="mt-6 space-y-4">
                {filteredCustomers.length ? (
                  visibleCustomers.map((customer) => (
                    <button
                      key={customer.id}
                      type="button"
                      onClick={() => setSelectedCustomerId(customer.id)}
                      className={`w-full rounded-[1.6rem] border p-4 text-left transition ${
                        customer.id === selectedCustomerId
                          ? "border-[#e8bfd0] bg-[#fff5f8]"
                          : "border-slate-100 bg-slate-50 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-lg font-semibold text-slate-900">
                            {customer.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {customer.email}
                          </p>
                        </div>
                        <div className="rounded-full bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9d245a]">
                          {customer.orders_count} orders
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="rounded-[1.6rem] border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                    No customers match this search.
                  </div>
                )}
              </div>

              {canSlideCustomers && (
                <div className="mt-4 rounded-[1.6rem] border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-medium text-slate-600">
                      Showing {customerWindowStart + 1}-
                      {Math.min(
                        customerWindowStart + visibleCustomerCount,
                        filteredCustomers.length,
                      )}{" "}
                      of {filteredCustomers.length} customers
                    </p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCustomerWindowStart((current) =>
                            Math.max(current - 1, 0),
                          )
                        }
                        disabled={customerWindowStart === 0}
                        className="rounded-[1rem] border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomerWindowStart((current) =>
                            Math.min(current + 1, maxCustomerStartIndex),
                          )
                        }
                        disabled={customerWindowStart >= maxCustomerStartIndex}
                        className="rounded-[1rem] bg-[#9d245a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#861d4c] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max={maxCustomerStartIndex}
                    step="1"
                    value={customerWindowStart}
                    onChange={(event) =>
                      setCustomerWindowStart(Number(event.target.value))
                    }
                    className="mt-4 w-full accent-[#9d245a]"
                  />
                </div>
              )}
            </article>

            <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              {selectedCustomer ? (
                <>
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                        Customer Overview
                      </p>
                      <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                        {selectedCustomer.name}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Real account and order summary for this customer.
                      </p>
                    </div>

                    <div className="rounded-[1.5rem] bg-[#fff5f8] px-5 py-4 text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#9d245a]">
                        Total spent
                      </p>
                      <p className="mt-1 text-2xl font-semibold text-slate-900">
                        Rs {selectedCustomer.total_spent}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[1.5rem] bg-slate-50 p-4">
                      <div className="flex items-center gap-3 text-[#9d245a]">
                        <FaEnvelope />
                        <p className="text-sm font-semibold">Email</p>
                      </div>
                      <p className="mt-3 break-all text-sm text-slate-700">
                        {selectedCustomer.email}
                      </p>
                    </div>
                    <div className="rounded-[1.5rem] bg-slate-50 p-4">
                      <div className="flex items-center gap-3 text-[#9d245a]">
                        <FaPhoneAlt />
                        <p className="text-sm font-semibold">Mobile</p>
                      </div>
                      <p className="mt-3 text-sm text-slate-700">
                        {selectedCustomer.mobile || "Not provided"}
                      </p>
                    </div>
                    <div className="rounded-[1.5rem] bg-[#fff5f8] p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#9d245a]">
                        Orders placed
                      </p>
                      <p className="mt-3 text-3xl font-semibold text-slate-900">
                        {selectedCustomer.orders_count}
                      </p>
                    </div>
                    <div className="rounded-[1.5rem] bg-[#fff5f8] p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#9d245a]">
                        Total items bought
                      </p>
                      <p className="mt-3 text-3xl font-semibold text-slate-900">
                        {selectedCustomer.total_items}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-[1.6rem] border border-slate-100 bg-slate-50 p-5">
                    <div className="flex items-center gap-3 text-[#9d245a]">
                      <FaMapMarkerAlt />
                      <p className="text-sm font-semibold">Saved Address</p>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-slate-600">
                      {selectedCustomer.address
                        ? `${selectedCustomer.address}, ${selectedCustomer.city}, ${selectedCustomer.state} - ${selectedCustomer.postalCode}`
                        : "No saved address available yet."}
                    </p>
                  </div>

                  <div className="mt-6 rounded-[1.6rem] border border-slate-100 bg-white p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                          Latest order activity
                        </p>
                        <h4 className="mt-2 text-xl font-semibold text-slate-900">
                          {selectedCustomer.latest_order_status}
                        </h4>
                      </div>
                      <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">
                        {selectedCustomer.latest_order_at
                          ? new Date(selectedCustomer.latest_order_at).toLocaleString()
                          : "No orders yet"}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-[1.6rem] border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-500">
                  Select a customer from the left side to view details.
                </div>
              )}
            </article>
          </section>
        )}
      </div>
  );
}

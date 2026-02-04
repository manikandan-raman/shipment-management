import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate } from "react-router";
import type { ShipmentListItem } from "./schema/shipment.schema";
import { useState } from "react";

export const ShipmentList: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [applySearch, setApplySearch] = useState("");

  const { isPending, error, data } = useQuery<ShipmentListItem[]>({
    queryKey: ["shipments", applySearch],
    queryFn: async () => {
      const response = await axios({
        method: "GET",
        url: `http://localhost:5002/shipments${applySearch ? `?search=${applySearch}` : ""}`,
      });
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await axios({
        method: "DELETE",
        url: `http://localhost:5002/shipments/${id}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
  });

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Shipment</h1>
        <button
          onClick={() => navigate("/shipment/new")}
          className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800"
        >
          + Add
        </button>
      </div>

      <input
        type="text"
        id="search"
        className="w-1/2 mb-2 px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
        placeholder="Search"
        onChange={(e) => setSearch(e.target.value)}
      />
      <button
        onClick={() => setApplySearch(search)}
        className="ml-2 h-11"
        type="button"
      >
        Search
      </button>

      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                ShipmentNumber
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Transportation
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Vehicle Type
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Weight
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Volume
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Quantity
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Source
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Destination
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {isPending ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-gray-500"
                >
                  Loading...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-red-500"
                >
                  Error loading data
                </td>
              </tr>
            ) : data && data.length > 0 ? (
              data.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-gray-200 last:border-b-0"
                >
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.shipmentNumber}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.transporation.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.vehicleType.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.weight}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.volume}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.quantity}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.source}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {item.destination}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/shipment/edit/${item.id}`)}
                        className="p-1.5  hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="Edit"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5  hover:text-red-600 hover:bg-red-50 rounded"
                        title="Delete"
                        disabled={deleteMutation.isPending}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr className="w-full">
                <td
                  colSpan={5}
                  className="w-full px-4 py-8 text-center text-sm text-gray-500"
                >
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

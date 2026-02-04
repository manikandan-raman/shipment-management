import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  transportationSchema,
  type TransportationFormValue,
} from "./schema/transportation.schema";
import { toast } from "react-toastify";

export const Transportation: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEditMode = Boolean(id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransportationFormValue>({
    resolver: zodResolver(transportationSchema),
    defaultValues: {
      name: "",
      gstNo: "",
      email: "",
      address: null,
    },
  });

  const { data: transportationData, isLoading: isLoadingTransportation } =
    useQuery({
      queryKey: ["transportation", id],
      queryFn: async () => {
        const response = await axios.get(
          `http://localhost:5002/transportations/${id}`,
        );
        return response.data;
      },
      enabled: isEditMode,
    });

  useEffect(() => {
    if (transportationData) {
      reset({
        name: transportationData.name,
        gstNo: transportationData.gstNo,
        email: transportationData.email,
        address: transportationData.address,
      });
    }
  }, [transportationData, reset]);

  const createMutation = useMutation({
    mutationFn: async (data: TransportationFormValue) => {
      const response = await axios.post(
        "http://localhost:5002/transportations",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Transportation added successfully");
      queryClient.invalidateQueries({ queryKey: ["transportations"] });
      navigate("/transportation");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: TransportationFormValue) => {
      const response = await axios.patch(
        `http://localhost:5002/transportations/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Transportation added successfully");
      queryClient.invalidateQueries({ queryKey: ["transportations"] });
      navigate("/transportation");
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });

  const onSubmit: SubmitHandler<TransportationFormValue> = (data) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  if (isEditMode && isLoadingTransportation) {
    return <div className="text-gray-600">Loading...</div>;
  }

  return (
    <div className="max-w-md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            {...register("name")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter name"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="gstNo"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            GST Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="gstNo"
            {...register("gstNo")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter GST number"
          />
          {errors.gstNo && (
            <p className="mt-1 text-sm text-red-600">{errors.gstNo.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="gstNo"
            {...register("email")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter Email"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="address"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Address
            <span className="text-gray-400 font-normal ml-1">(optional)</span>
          </label>
          <textarea
            id="address"
            {...register("address")}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 resize-none"
            placeholder="Enter address"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/transportation")}
            className="flex-1 py-2 px-4 border text-white text-sm font-medium rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-2 px-4 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving..." : isEditMode ? "Update" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};
